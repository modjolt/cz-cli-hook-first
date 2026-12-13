# commitizen/cz-cli: Run the pre-commit hook before the commitizen prompt, so a failing hook never throws away your message

_In the author's words:_ Run the git pre-commit hook BEFORE the interactive commit prompt, so a failing hook doesn't throw away the message the user just typed (cz-cli issue #604 'Run pre-commit hook before the prompt'). Opt-in config option runPreCommitHookFirst: when true, git cz runs the pre-commit hook (core.hooksPath respected) before the adapter prompt and stops with the hook's output and no prompt if it fails; when it passes, the commit is made without running pre-commit a second time, and the commit-msg hook still runs. Without the option nothing changes.

## What it does

**Benefit:** with one opt-in setting, `git cz` runs your **pre-commit hook first**. If the hook fails (a linter, tests), you see its output right away, before any question, instead of after you have typed the whole commit message.

Turn it on next to `path` in your commitizen config (`config.commitizen` in `package.json`, `.czrc` or `.cz.json`):

```json
{
  "path": "cz-conventional-changelog",
  "runPreCommitHookFirst": true
}
```

- `git cz` runs the `pre-commit` hook with `git hook run`, so `core.hooksPath` and husky hooks work too.
- If the hook fails, `git cz` stops with the hook's output and exit code 1, before any question. Nothing is committed, and your staged files stay staged.
- If the hook passes, `git cz` asks its questions, runs your **`commit-msg` hook** on the message, and then commits with `--no-verify`, so `pre-commit` runs **only once**. `prepare-commit-msg`, `post-commit` and other hooks run as git runs them.
- If the staged files change while you answer the questions, git runs the pre-commit hook again when it commits. Hooks are never skipped without running.
- Without the option, or with it set to anything other than `true`, `git cz` works exactly as before.

Answers [commitizen/cz-cli#604 "Run pre-commit hook before the prompt"](https://github.com/commitizen/cz-cli/issues/604).

![With the option: the failing lint hook stops git cz before any question, nothing committed](images/hook-fails-before-prompt.png)

![With the option: the hook passes once, then the questions; commit-msg checks the message; commit created](images/hook-passes-then-commit.png)

![Stock order (option not set), for comparison: the whole message is typed, then the hook fails and nothing is committed](images/stock-message-lost.png)

- **Verified on:** commitizen **v6.1.0** (commit `5f4b3ad3902b`, the latest release), macOS (darwin-arm64), **Node 22.22.1**, git 2.54. The repository asks for Node 22.23.5+ / 24.22.3+ / 26.13.1+ and pnpm refuses other versions. The install here used `--config.runtime-on-fail=warn` so it could run on 22.22.1, and the build, tests and checks all work on it. This changes your own copy of commitizen (the `git cz` you run from it), not a `commitizen` you installed from npm.
- Also in the change: a section in commitizen's own README ("Running the pre-commit hook before the prompt") and 40 unit tests (`test/tests/hook-first.js`).

**Checks** (real `git cz` runs of this copy in temporary git repositories, with an adapter that asks one question through the inquirer that `git cz` gives it, hooks that log when they run, and the answer piped on stdin):

- `hook-runs-first` (proof, fails without the mod): with `"runPreCommitHookFirst": true`, a failing pre-commit hook (in `.git/hooks` or in `core.hooksPath`) runs before the prompt. `git cz` exits non-zero with the hook's output, asks nothing, commits nothing, and leaves the staged files staged. A passing hook runs exactly once, before the prompt, the commit-msg hook then sees the message, and the commit is created. A failing commit-msg hook still stops the commit. `--no-verify` still skips both hooks. With `-a`, `git cz` keeps the stock order and says why. Without the mod, the first assertion fails: the prompt runs before the hook.
- `stock-unchanged` (guard): with the option not set, and with it set to `false`, 8 scenarios each (failing/passing pre-commit, failing commit-msg, `core.hooksPath`, no hooks, `--no-verify`, `-a`) give exactly the stock v6.1.0 transcript: exit code, hook/prompt order, commits, staged files, stdout and stderr byte for byte. There are 16 scenarios in `checks/stock-baseline.json`, recorded from stock twice, identically.
- The app's own tests (`modjolt test`): the mocha suite without its network tests (`init`, `commit` and `adapter` run real npm/yarn installs). Untouched v6.1.0: 170 passing. With the mod: 210 passing (the 40 new tests). Also run outside the sandbox: the complete `pnpm test` suite with coverage. Untouched v6.1.0: 199 passing. With the mod: 239 passing, and coverage stays at 100% (`check-coverage` passes). In both runs the same 6 `init … with yarn` tests fail on this machine, with or without the mod.

**Limits**

- Needs git 2.36 or newer (for `git hook run`). With an older git, `git cz` says so and keeps the stock order.
- Not used with `-a`/`--all`, `--include`, `--only`, `--patch`, `--interactive` or paths. Those stage files when the commit is made, so a hook run earlier could not see them. Then the hook runs at commit time, as before, and `git cz` prints a note. Give options that take a value as `--option=value` (for example `--author=...`). A separate value counts as a path.
- The `commit-msg` hook runs before `prepare-commit-msg`, not after it. If a `prepare-commit-msg` hook changes the message, commit-msg checks the message from before that change.
- Hooks run by `git hook run` don't get the `GIT_INDEX_FILE` and `GIT_EDITOR` variables that `git commit` sets for them. Common hooks (husky, lint-staged, plain scripts) don't need them.
- `--retry` and `--hook` mode work as before (the hook runs at commit time there).

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export hook-first --url <its GitHub address, pinned to a commit>`)._

## What changes

- `src/git/hook.js` (new): runs a hook with `git hook run --ignore-missing`, and decides when the hook can run first (git version, staging options, `--no-verify`)
- `src/commitizen/commit.js`: runs the pre-commit hook before the prompter when the option is on, and remembers the staged tree it saw
- `src/git/commit.js`: after a hook that already ran, runs commit-msg on the message file, then `git commit --no-verify -F`
- `src/cli/strategies/git-cz.js`: passes `runPreCommitHookFirst: true` from the config (not in `--hook` mode)
- `README.md`: documents the option
- `test/tests/hook-first.js` (new) and `test/tests/index.js`: 40 unit tests

Flagged by the automatic screen (shown again before you approve):

- runs other programs or evaluates code (src/git/commit.js, src/git/hook.js). These run `git hook run`, `git version`, `git write-tree` and `git commit`, the same way commitizen already runs git.

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/commitizen/cz-cli.git |
| Base / mod version | v6.1.0 (`5f4b3ad3902b`) / mod `71d802eb4796` |
| Last tested | VERIFIED on v6.1.0 · darwin-arm64 · Node 22.22.1 (the repository asks for 22.23.5+; 22.22.1 works) · git 2.54 · 2026-12-13 |
| Behavioral checks | `hook-runs-first` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | `modjolt test` run by the author on 2026-12-13: the mocha suite without its network tests passes on untouched v6.1.0 (170 tests) and with the mod (210 tests). The full `pnpm test` with coverage was also run outside the sandbox: 239 passing, 100% coverage, and the same 6 yarn `init` failures as untouched v6.1.0 |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy from your current folder (the run command goes back to the folder you started it in, so `git cz` works on your repository) |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries). Dependencies' install scripts don't run, but commitizen's own `prepare` script (the Babel build; `HUSKY=0` keeps husky from changing git settings) does. The app then runs with your own rights |
| Dependencies | none |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep hook-first as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update commitizen/cz-cli or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- commitizen is made by the commitizen contributors (MIT). The request is #604 by dkimot (2019), with 36 thumbs-up and the "help / pr wanted" label.
- The design follows the issue thread: junpos proposed running the hook before the prompt and then committing with `--no-verify`. make-github-pseudonymous-again pointed out that `--no-verify` alone also skips commit-msg. CorentinDeBoisset described the `git hook run` sequence (pre-commit, prompt, commit-msg on the message file, `git commit --no-verify -F`) that this mod uses. ad1992 and LinusU agreed that the prompt shouldn't start when the hook fails. There is no upstream PR yet.
- Upstream: [commitizen/cz-cli](https://github.com/commitizen/cz-cli.git), MIT; its licence: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of commitizen/cz-cli and is shared under its licence; the modified files are listed under "What changes".
- This mod: ModJolt
- Independent mod, not endorsed by the commitizen/cz-cli project. Made with ModJolt (this line may be removed; licence notices stay).
