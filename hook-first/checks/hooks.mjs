// Behaviour checks for the "run the pre-commit hook before the prompt" mod.
//
// Each scenario makes a fresh git repository in a temporary folder, with a
// small commitizen adapter that asks one question through the inquirer that
// git-cz hands it, and git hooks that append to a shared event log. git-cz
// (bin/git-cz of this copy) is driven non-interactively: the answer to the
// question is piped on stdin.
//
//   node hooks.mjs first      proof: with "runPreCommitHookFirst": true the
//                             pre-commit hook runs before the prompt; a failing
//                             hook stops git-cz before any prompt, shows the
//                             hook's output and commits nothing; a passing hook
//                             runs exactly once, the commit-msg hook still runs
//   node hooks.mjs unchanged  guard: without the option (and with it set to
//                             false) every scenario gives exactly the recorded
//                             stock transcript (checks/stock-baseline.json)
//   node hooks.mjs record     writes checks/stock-baseline.json (run on stock)

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = process.cwd();
const gitCz = path.join(appRoot, 'bin', 'git-cz');
const mode = process.argv[2];
const baselinePath = path.join(here, 'stock-baseline.json');

if (!fs.existsSync(gitCz)) fail(`git-cz not found at bin/git-cz (run from the app root)`);
if (!fs.existsSync(path.join(appRoot, 'dist', 'cli', 'git-cz.js'))) fail('dist/ is missing: the build did not run');

const scratch = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'cz-hook-first-')));
process.on('exit', () => fs.rmSync(scratch, { recursive: true, force: true }));

const ADAPTER = `
const fs = require('node:fs');
module.exports = {
  prompter(cz, commit) {
    fs.appendFileSync(process.env.CZ_CHECK_LOG, 'prompt\\n');
    cz.prompt([{ type: 'input', name: 'subject', message: 'Commit subject:' }]).then((answers) => {
      fs.appendFileSync(process.env.CZ_CHECK_LOG, 'answered ' + answers.subject + '\\n');
      commit('feat: ' + answers.subject);
    });
  }
};
`;

function hookScript (name, { fail: failing = false } = {}) {
  // Logs its name (and, for commit-msg, the message it was given), prints a
  // line like a linter would, and exits 1 when failing.
  const lines = ['#!/bin/sh'];
  if (name === 'commit-msg') {
    lines.push(`printf 'commit-msg %s\\n' "$(head -n 1 "$1")" >> "$CZ_CHECK_LOG"`);
  } else {
    lines.push(`echo ${name} >> "$CZ_CHECK_LOG"`);
  }
  if (failing) {
    lines.push(`echo "${name}: lint failed in src/greeting.js (demo)" >&2`, 'exit 1');
  } else {
    lines.push(`echo "${name}: ok"`);
  }
  return lines.join('\n') + '\n';
}

// name, option value (undefined = not set), hooks, where hooks live, git-cz args
const SCENARIOS = [
  { name: 'pre-commit fails', hooks: { 'pre-commit': { fail: true }, 'commit-msg': {} } },
  { name: 'pre-commit passes', hooks: { 'pre-commit': {}, 'commit-msg': {} } },
  { name: 'commit-msg fails', hooks: { 'pre-commit': {}, 'commit-msg': { fail: true } } },
  { name: 'core.hooksPath, pre-commit fails', hooksPath: '.githooks', hooks: { 'pre-commit': { fail: true }, 'commit-msg': {} } },
  { name: 'core.hooksPath, pre-commit passes', hooksPath: '.githooks', hooks: { 'pre-commit': {}, 'commit-msg': {} } },
  { name: 'no hooks', hooks: {} },
  { name: '--no-verify given', args: ['--no-verify'], hooks: { 'pre-commit': { fail: true }, 'commit-msg': { fail: true } } },
  { name: '-a with an unstaged change', stageAll: true, hooks: { 'pre-commit': {}, 'commit-msg': {} } },
];

// On macOS /usr/bin/git is a shim (xcrun) that warns on stderr when it cannot
// write its cache, as inside ModJolt's sandbox. Put git's own directory first
// on PATH so that git-cz, the hooks and this script all run git itself.
const gitExecPath = spawnSync('git', ['--exec-path'], { encoding: 'utf8' }).stdout.trim();
const PATH = [gitExecPath, process.env.PATH].filter(Boolean).join(path.delimiter);

function git (cwd, args, env) {
  const r = spawnSync('git', args, { cwd, env, encoding: 'utf8' });
  if (r.status !== 0) fail(`git ${args.join(' ')} failed: ${r.stderr}`);
  return r.stdout;
}

function runScenario (sc, option, index) {
  const dir = path.join(scratch, `${option === undefined ? 'unset' : option}-${index}`);
  const repo = path.join(dir, 'repo');
  const home = path.join(dir, 'home');
  const log = path.join(dir, 'events.log');
  fs.mkdirSync(repo, { recursive: true });
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(path.join(dir, 'adapter'));
  fs.writeFileSync(path.join(dir, 'adapter', 'package.json'), JSON.stringify({ name: 'demo-adapter', version: '1.0.0', main: 'index.js' }));
  fs.writeFileSync(path.join(dir, 'adapter', 'index.js'), ADAPTER);
  fs.writeFileSync(log, '');

  const env = {
    PATH,
    HOME: home,
    TMPDIR: process.env.TMPDIR || os.tmpdir(),
    LANG: 'C',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: path.join(home, '.gitconfig'),
    GIT_AUTHOR_NAME: 'Demo Author', GIT_AUTHOR_EMAIL: 'demo@example.com', GIT_AUTHOR_DATE: '2026-01-01T12:00:00Z',
    GIT_COMMITTER_NAME: 'Demo Author', GIT_COMMITTER_EMAIL: 'demo@example.com', GIT_COMMITTER_DATE: '2026-01-01T12:00:00Z',
    CZ_CHECK_LOG: log,
    XDG_CACHE_HOME: path.join(home, '.cache'),
  };
  fs.writeFileSync(env.GIT_CONFIG_GLOBAL, '');

  git(repo, ['init', '-q', '-b', 'main'], env);
  const config = { path: path.join(dir, 'adapter') };
  if (option !== undefined) config.runPreCommitHookFirst = option;
  fs.writeFileSync(path.join(repo, 'package.json'), JSON.stringify({ name: 'demo-app', private: true, config: { commitizen: config } }, null, 2) + '\n');
  fs.mkdirSync(path.join(repo, 'src'));
  fs.writeFileSync(path.join(repo, 'src', 'greeting.js'), "export const greeting = 'hello';\n");
  if (sc.stageAll) {
    git(repo, ['add', '.'], env);
    git(repo, ['commit', '-q', '--no-verify', '-m', 'chore: start'], env);
    fs.writeFileSync(path.join(repo, 'src', 'greeting.js'), "export const greeting = 'hello, world';\n");
  } else {
    git(repo, ['add', '.'], env);
  }

  let hooksDir = path.join(repo, '.git', 'hooks');
  if (sc.hooksPath) {
    hooksDir = path.join(repo, sc.hooksPath);
    fs.mkdirSync(hooksDir, { recursive: true });
    git(repo, ['config', 'core.hooksPath', sc.hooksPath], env);
  }
  for (const f of fs.readdirSync(path.join(repo, '.git', 'hooks'))) fs.rmSync(path.join(repo, '.git', 'hooks', f));
  for (const [name, opts] of Object.entries(sc.hooks)) {
    fs.writeFileSync(path.join(hooksDir, name), hookScript(name, opts), { mode: 0o755 });
  }

  const before = git(repo, ['rev-list', '--all', '--count'], env).trim();
  const args = [...(sc.stageAll ? ['-a'] : []), ...(sc.args || [])];
  const r = spawnSync(process.execPath, [gitCz, ...args], {
    cwd: repo, env, input: 'add greeting\n', encoding: 'utf8', timeout: 60000,
  });
  if (r.error) fail(`${sc.name}: git-cz did not run: ${r.error.message}`);
  const after = git(repo, ['rev-list', '--all', '--count'], env).trim();
  const head = spawnSync('git', ['log', '-1', '--format=%s'], { cwd: repo, env, encoding: 'utf8' }).stdout.trim();
  const staged = git(repo, ['diff', '--cached', '--name-only'], env).trim().split('\n').filter(Boolean);

  // The temporary folder name (and so the commit id, since package.json
  // holds the adapter's path) differs from run to run.
  const scrub = (s) => s.split(dir).join('<tmp>').replace(/^\[main( \(root-commit\))? [0-9a-f]{7,40}\]/gm, '[main$1 <commit>]');
  return {
    exit: r.status,
    events: fs.readFileSync(log, 'utf8').trim().split('\n').filter(Boolean),
    newCommits: Number(after) - Number(before),
    head,
    staged,
    stdout: scrub(r.stdout),
    stderr: scrub(r.stderr),
  };
}

function fail (msg) {
  console.error(`FAIL: ${msg}`);
  process.exit(1);
}

function expectEq (label, actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) fail(`${label}: got ${a}, expected ${e}`);
}

function stockTranscript () {
  const out = {};
  for (const [option, label] of [[undefined, 'option not set'], [false, 'option false']]) {
    SCENARIOS.forEach((sc, i) => { out[`${label} / ${sc.name}`] = runScenario(sc, option, i); });
  }
  return out;
}

if (mode === 'record') {
  const t = stockTranscript();
  fs.writeFileSync(baselinePath, JSON.stringify(t, null, 2) + '\n');
  console.log(`recorded ${Object.keys(t).length} stock scenarios to ${path.basename(baselinePath)}`);
} else if (mode === 'unchanged') {
  const expected = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
  const actual = stockTranscript();
  expectEq('scenario list', Object.keys(actual), Object.keys(expected));
  for (const key of Object.keys(expected)) {
    for (const field of Object.keys(expected[key])) {
      expectEq(`${key}: ${field}`, actual[key][field], expected[key][field]);
    }
  }
  // Sanity: the baseline really shows stock's order (prompt first).
  expectEq('baseline: stock prompts before pre-commit', expected['option not set / pre-commit fails'].events, ['prompt', 'answered add greeting', 'pre-commit']);
  console.log(`ok: ${Object.keys(expected).length} scenarios identical to stock`);
} else if (mode === 'first') {
  const S = Object.fromEntries(SCENARIOS.map((sc, i) => [sc.name, runScenario(sc, true, i)]));
  const shows = (r, text, label) => { if (!(r.stdout + r.stderr).includes(text)) fail(`${label}: output does not show "${text}":\n${r.stdout}\n${r.stderr}`); };

  for (const name of ['pre-commit fails', 'core.hooksPath, pre-commit fails']) {
    const r = S[name];
    expectEq(`${name}: events (hook first, then no prompt)`, r.events, ['pre-commit']);
    if (r.exit === 0) fail(`${name}: git-cz exited 0 although the pre-commit hook failed`);
    expectEq(`${name}: new commits`, r.newCommits, 0);
    expectEq(`${name}: staged files kept`, r.staged, ['package.json', 'src/greeting.js']);
    shows(r, 'pre-commit: lint failed in src/greeting.js (demo)', name);
    if (r.stdout.includes('Commit subject:')) fail(`${name}: the prompt was shown`);
  }
  for (const name of ['pre-commit passes', 'core.hooksPath, pre-commit passes']) {
    const r = S[name];
    expectEq(`${name}: events (pre-commit once, before the prompt; commit-msg after)`, r.events, ['pre-commit', 'prompt', 'answered add greeting', 'commit-msg feat: add greeting']);
    expectEq(`${name}: exit`, r.exit, 0);
    expectEq(`${name}: new commits`, r.newCommits, 1);
    expectEq(`${name}: commit message`, r.head, 'feat: add greeting');
    expectEq(`${name}: nothing left staged`, r.staged, []);
  }
  {
    // -a stages files at commit time, so the hook cannot see them earlier:
    // git-cz says so and keeps git's own order (the hook still runs, once).
    const r = S['-a with an unstaged change'];
    expectEq('-a: events (stock order, hook runs once at commit time)', r.events, ['prompt', 'answered add greeting', 'pre-commit', 'commit-msg feat: add greeting']);
    expectEq('-a: exit', r.exit, 0);
    expectEq('-a: new commits', r.newCommits, 1);
    shows(r, 'runPreCommitHookFirst is not used with -a', '-a');
  }
  {
    const r = S['commit-msg fails'];
    expectEq('commit-msg fails: events', r.events, ['pre-commit', 'prompt', 'answered add greeting', 'commit-msg feat: add greeting']);
    if (r.exit === 0) fail('commit-msg fails: git-cz exited 0');
    expectEq('commit-msg fails: new commits', r.newCommits, 0);
    shows(r, 'commit-msg: lint failed in src/greeting.js (demo)', 'commit-msg fails');
  }
  {
    const r = S['no hooks'];
    expectEq('no hooks: events', r.events, ['prompt', 'answered add greeting']);
    expectEq('no hooks: exit', r.exit, 0);
    expectEq('no hooks: new commits', r.newCommits, 1);
  }
  {
    const r = S['--no-verify given'];
    expectEq('--no-verify given: events (hooks skipped as the user asked)', r.events, ['prompt', 'answered add greeting']);
    expectEq('--no-verify given: new commits', r.newCommits, 1);
  }
  console.log(`ok: ${SCENARIOS.length} scenarios with "runPreCommitHookFirst": true`);
} else {
  fail('usage: node hooks.mjs first|unchanged|record');
}
