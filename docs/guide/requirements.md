---
title: Requirements
description: Node 20+, git, and the CLI for whichever code host you use.
---

# Requirements

## Always

| Requirement | Why | Check |
|---|---|---|
| **Node.js 20 or newer** | Grom is plain ESM with no build step; it uses `node --test` glob behavior and modern APIs | `node -v` |
| **git** | Worktrees, branch checks, and deploy probes | `git --version` |
| **npm** | Installing and `npm link` | `npm -v` |

There is no build step, no TypeScript, no bundler. Runtime code uses only Node built-ins; the dashboard's fonts and syntax highlighter are vendored, so nothing extra needs to be installed to run Grom.

## Per host

Install only the CLI for the hosts you actually use. Grom shells out to these; it doesn't reimplement their auth.

| Tool | Needed when | Install |
|---|---|---|
| `gh` | `bugs=github` or `scm=github` (the defaults) | [cli.github.com](https://cli.github.com) |
| `glab` | `bugs=gitlab` or `scm=gitlab` | [gitlab.com/gitlab-org/cli](https://gitlab.com/gitlab-org/cli) |
| `bkt` | `scm=bitbucket` | [bitbucket-cli](https://github.com/avivsinai/bitbucket-cli) (`brew install bitbucket-cli`) |
| `detail` | `bugs=detail` | your Detail CLI |
| `ssh` | `deploy.type = "ssh-pull"` or `"docker"` | usually preinstalled |

Grom assumes these are already authenticated the way you'd use them by hand. `gh auth login`, `glab auth login`, `bkt auth login`, and so on.

Two sources are API-only and need no CLI:

| Source | Token |
|---|---|
| Forgejo (`scm=forgejo` / `bugs=forgejo`) | `FORGEJO_TOKEN` or `GITEA_TOKEN` |
| Monday.com (`bugs=monday`) | `MONDAY_API_TOKEN` or `MONDAY_TOKEN` |

Keep tokens in the environment, never in `config.json`.

## Optional: agent CLIs

Only needed if you use **Fix / autofix**, the PR chaperone, or Scan:

| Preset | Command |
|---|---|
| `opencode` (default) | `opencode` |
| `claude` | `claude` |
| `codex` | `codex` |
| `aider` | `aider` |
| `gemini` | `gemini` |
| `cursor` | `cursor-agent` |

Set `defaults.agent` (or per-repo `agent`) to a preset, a bare command, or a custom `{command, args, cwd}` object. `grom doctor` probes the configured agent CLI(s) and warns when one is missing. On macOS 26+ with Apple Intelligence enabled, models such as `prGenerateModel`, `issueGenerateModel`, `approverModel`, `scan.model`, and `scan.verifierModel` accept `apple-fm` (on-device Foundation Model) instead of a CLI; autofix and the chaperone still need an agent because they edit files and run commands. See [Agents and autofix](/config/agents).

## Platform notes

- macOS and Linux are the primary targets.
- Config and cache paths respect `XDG_CONFIG_HOME` and `XDG_CACHE_HOME`.
- On Windows the paths fall back to `%APPDATA%/grom` and `%LOCALAPPDATA%/grom`, and the dashboard is a local web app, so the browser side works anywhere. CLI and dashboard features that use POSIX process groups, `bash -c` deploy scripts, SSH, or the systemd unit are not on par with macOS/Linux; Windows support is best-effort, not fully tested.
- `apple-fm` requires macOS 26+ with Apple Intelligence; everywhere else it reports unavailable and the configured agent path stays in use.

## Check it all at once

```sh
grom doctor
```

`doctor` checks the config file, `scanRoots`, `git`, `ssh`, each host CLI it thinks you need, the configured agent CLI(s) for Fix/autofix/chaperone/scan, notifications, auth, approval policies, and whether the dashboard port is free. `grom doctor --json` gives the same checks machine-readable.

::: tip
`doctor` only *warns* about a missing `gh` when your config never asks for GitHub. If you see a warning you don't expect, look at `defaults.bugs` and `defaults.scm` first.
:::

## Next

- [Install](/guide/install)
- [First run](/guide/first-run)
