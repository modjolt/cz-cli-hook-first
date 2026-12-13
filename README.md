# commitizen: run the pre-commit hook before the prompt

> **Official ModJolt catalog mod.**

In [commitizen](https://github.com/commitizen/cz-cli) **v6.1.0**, an opt-in `runPreCommitHookFirst` option, so a failing pre-commit hook stops `git cz` before you type your message.

![Terminal: git cz stops with the pre-commit hook's lint error before asking any commit question](images/hook-fails-before-prompt.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.3, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Not yet verified | Cz-cli v6.1.0 requires Node.js ^22.23.5, ^24.22.3 or ^26.13.1 (its devEngines stop pnpm on older Node), and no such Node was on the maintainers' Mac; with 22.22.1 the install stops with ERR_PNPM_BAD_RUNTIME_VERSION. |
| Linux | Verified | In a Debian 13 virtual machine by the maintainers: not on real hardware, not in a desktop session. |

Build notes: Node.js 24.22.3 or newer (or 22.23.5+, 26.13.1+): cz-cli requires it. Install: pnpm install --frozen-lockfile (ModJolt sets HUSKY=0 itself). pnpm: on macOS use pnpm 10 or 11 (pnpm 12 cannot install isolated). Builds the app before its checks.

For Linux: paste this into Claude Code on a Linux machine (verified in the maintainers' Debian 13 virtual machine only). On a Mac it is not yet verified (see above).

```text
Give me commitizen/cz-cli with this exact mod: https://github.com/modjolt/cz-cli-hook-first/tree/2df21563772fe6d6ac61163466e44df562779b52/hook-first and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.3 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 0157dd5af28eb511f6777d3ef3fb35b0e6e86d9928a8ddb3c059999b18410053. Use a fresh copy of the commitizen version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `2df21563772fe6d6ac61163466e44df562779b52`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 24.22.3 or newer (cz-cli requires it; 22.23.5+ also works), git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap, and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** With `"runPreCommitHookFirst": true` in the commitizen config, `git cz` runs the pre-commit hook first through `git hook run` (core.hooksPath and husky work). A failing hook stops it before any question, with the hook's output and no commit. A passing hook is followed by the prompt, the commit-msg hook on the message, and a commit with `--no-verify`, so pre-commit runs once and commit-msg still runs. With -a, --include, --only, --patch, --interactive, paths or git older than 2.36 it keeps the stock order and says so; commit-msg runs before prepare-commit-msg. Checked with real `git cz` runs in temporary repositories (failing and passing hooks, failing commit-msg, core.hooksPath, --no-verify, -a); a guard keeps 16 runs byte-identical to stock without the option. cz-cli's test suite gives the same results as stock (6 network-bound init tests fail on both), with 40 new tests. It answers [cz-cli#604](https://github.com/commitizen/cz-cli/issues/604).

**[What it changes, its checks and evidence →](hook-first/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt%2Fcz-cli-hook-first%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the commitizen project; the code change follows commitizen's MIT licence ([UPSTREAM-LICENSE](hook-first/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of commitizen, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*
