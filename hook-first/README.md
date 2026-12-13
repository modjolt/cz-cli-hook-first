# commitizen/cz-cli: Run the pre-commit hook before the commitizen prompt, so a failing hook never throws away your message

_In the author's words:_ Run the git pre-commit hook BEFORE the interactive commit prompt, so a failing hook doesn't throw away the message the user just typed (cz-cli issue #604 'Run pre-commit hook before the prompt'). Opt-in config option runPreCommitHookFirst: when true, git cz runs the pre-commit hook (core.hooksPath respected) before the adapter prompt and stops with the hook's output and no prompt if it fails; when it passes, the commit is made without running pre-commit a second time, and the commit-msg hook still runs. Without the option nothing changes.

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export hook-first --url <its GitHub address, pinned to a commit>`)._

## What changes

- `README.md`
- `src/cli/strategies/git-cz.js`
- `src/commitizen/commit.js`
- `src/git/commit.js`
- `src/git/hook.js`
- `test/tests/hook-first.js`
- `test/tests/index.js`

Flagged by the automatic screen (shown again before you approve):

- runs other programs or evaluates code (src/git/commit.js, src/git/hook.js)

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/commitizen/cz-cli.git |
| Base / mod version | v6.1.0 (`5f4b3ad3902b`) / mod `71d802eb4796` |
| Last tested | VERIFIED on v6.1.0 · linux-arm64 · Node 24.24.0 · 2026-12-13 |
| Behavioral checks | `hook-runs-first` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | not run by the author (your agent can run commitizen/cz-cli's own tests: `modjolt test`) |
| Runtime | `modjolt use --link` gives you a command that runs the last verified copy |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the operating system's sandbox (macOS: sandbox-exec; Linux: bubblewrap): your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, and runs no scripts; the dependencies' install scripts, the app's own lifecycle scripts such as `prepare`, and builds then run sandboxed without network and without the git repository). The app then runs with your own rights |
| Dependencies | none |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep hook-first as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update commitizen/cz-cli or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- Upstream: [commitizen/cz-cli](https://github.com/commitizen/cz-cli.git), MIT; its notice: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of commitizen/cz-cli and is shared under its licence.
- This mod: ModJolt
- Independent mod, not endorsed by the commitizen/cz-cli project. Made with ModJolt (this line may be removed; licence notices stay).
