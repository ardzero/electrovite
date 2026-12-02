# create-electrovite

Create an Electron + React + TypeScript + Tailwind + shadcn app with Electrovite by
[ardzero](https://ardastroid.com). MIT licensed. Built with Bun and bunpack-style tooling.

```sh
bunx create-electrovite my-app
bunx create-electrovite my-app --yes --no-install --no-git
bunx create-electrovite ./apps/my-app --cursor
```

| Option                      | Behavior                                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| `[directory]`               | Relative path, `.` for an empty current directory; defaults to `my-electrovite-app` unattended |
| `-y`, `--yes`               | Skip all prompts                                                                               |
| `--install`, `--no-install` | Install using Bun; defaults to true                                                            |
| `--git`, `--no-git`         | Initialize a new main branch; defaults to true; no auto-commit                                 |
| `--repo <url>`              | Add a GitHub/GitLab origin; implies git; never pushes                                          |
| `--cursor`, `--vscode`      | Open an editor; defaults to neither                                                            |
| `-h`, `--help`              | Show help                                                                                      |
| `-v`, `--version`           | Show package version                                                                           |

Explicit boolean flags override defaults even with `--yes`. For repeated opposing
flags, the last wins. Conflicting editor flags or `--repo --no-git` are errors.
Non-TTY input/output and CI automatically disable all prompts, including error paths.
Install/git failures return a nonzero exit with recovery instructions and preserve files.
Existing files, including hidden files, are never overwritten. Symlink destinations are rejected.

Node.js 22.12+ runs the bundled CLI. Bun is required for app installation and scripts.
Use `--no-install` to scaffold without Bun. Git and network access are always required.

The CLI shallow-clones the latest default branch of `https://github.com/ardzero/electrovite.git`.
No template is shipped in the npm package. Updating the repository updates future scaffolds
without a CLI release. The temporary clone and its Git history are discarded. Generated apps contain no CLI packages
or publishing workflows. Package name, product name, app ID, executable name, window title,
Windows app model ID, HTML title and project README are derived from the directory name.
App IDs use `com.<lowercase-name-without-hyphens>.app`; customize before distributing.
Electrovite attribution and its MIT copyright remain intact.

Development from the repository: `bun install`, `bun run check`, `bun run pack:check`.
The build uses Bun's Node target; all CLI runtime dependencies are bundled.
