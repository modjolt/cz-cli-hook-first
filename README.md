# commitizen: run the pre-commit hook before the prompt

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official [ModJolt](https://github.com/modjolt/modjolt) mod.** ModJolt: you describe the feature you want in an app, Claude Code builds it, and ModJolt keeps it working when the app updates. Not endorsed by the commitizen project.

![Terminal: git cz stops with the pre-commit hook's lint error before asking any commit question](images/hook-fails-before-prompt.png)

In [commitizen](https://github.com/commitizen/cz-cli) **v6.1.0**, an opt-in `runPreCommitHookFirst` option, so a failing pre-commit hook stops `git cz` before you type your message.

**Asked for in** [cz-cli #604](https://github.com/commitizen/cz-cli/issues/604) ([our answer](https://github.com/commitizen/cz-cli/issues/604#issuecomment-7669333529)).

## Install

**Runs on macOS.** It also runs on Linux. Checked on Debian, in a virtual machine.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me commitizen/cz-cli with this exact mod: https://github.com/modjolt/cz-cli-hook-first/tree/2df21563772fe6d6ac61163466e44df562779b52/hook-first and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the cz-cli version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `2df21563772fe6d6ac61163466e44df562779b52`.

## What it does and does not do

With `"runPreCommitHookFirst": true` in the commitizen config, `git cz` runs the pre-commit hook first through `git hook run` (core.hooksPath and husky work). A failing hook stops it before any question, with the hook's output and no commit. A passing hook is followed by the prompt, the commit-msg hook on the message, and a commit with `--no-verify`, so pre-commit runs once and commit-msg still runs. With -a, --include, --only, --patch, --interactive, paths or git older than 2.36 it keeps the stock order and says so; commit-msg runs before prepare-commit-msg. Checked with real `git cz` runs in temporary repositories (failing and passing hooks, failing commit-msg, core.hooksPath, --no-verify, -a); a guard keeps 16 runs byte-identical to stock without the option. cz-cli's test suite gives the same results as stock (6 network-bound init tests fail on both), with 40 new tests. It answers [cz-cli#604](https://github.com/commitizen/cz-cli/issues/604).

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. | 2026-12-15, on a Mac, with ModJolt 0.4.0-rc.6. Code: commitizen v6.1.0, mod tree `2df21563772fe6d6ac61163466e44df562779b52`. Evidence: `images/hook-fails-before-prompt.png` in that tree. Checks: `hook-runs-first` and `stock-unchanged`. |
| Linux | The app runs on Linux. | 2026-12-13, Debian 13 virtual machine. Code: commitizen v6.1.0, mod tree `2df21563772fe6d6ac61163466e44df562779b52`. |

Checked with Node.js 24. Node.js 24.22.3 or newer (or 22.23.5+, 26.13.1+): cz-cli requires it. Install: pnpm install --frozen-lockfile (ModJolt sets HUSKY=0 itself). pnpm: on macOS use pnpm 10 or 11 (pnpm 12 cannot install isolated). Builds the app before its checks.

Older link: commit `3395cde` (v6.1.0) is no longer the install reference: recorded install `HUSKY=0 pnpm install --frozen-lockfile --config.runtime-on-fail=warn`, refused by 0.4.0-rc.2 for someone else's code (same mod content, hash 71d802eb); kept so old links resolve.

## Licence

Independent mod, not endorsed by the commitizen project; the code change follows commitizen's MIT licence ([UPSTREAM-LICENSE](hook-first/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
