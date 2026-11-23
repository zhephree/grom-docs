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

There is no build step, no TypeScript, no bundler. If Node can run `bin/grom`, you're done.

## Per host

Install only the CLI for the hosts you actually use. Grom shells out to these; it doesn't reimplement their auth.

| Tool | Needed when | Install |
|---|---|---|
| `gh` | `bugs=github` or `scm=github` (the defaults) | [cli.github.com](https://cli.github.com) |
| `glab` | `bugs=gitlab` or `scm=gitlab` | [gitlab.com/gitlab-org/cli](https://gitlab.com/gitlab-org/cli) |
| `bb` | `scm=bitbucket` | your Bitbucket CLI of choice |
| `detail` | `bugs=detail` | your Detail CLI |
| `ssh` | `deploy.type = "ssh-pull"` or `"docker"` | usually preinstalled |

Grom assumes these are already authenticated the way you'd use them by hand. `gh auth login`, `glab auth login`, and so on.

For Forgejo there is no CLI: set `FORGEJO_TOKEN` (or `GITEA_TOKEN`) in the environment.

## Platform notes

- macOS and Linux are the primary targets.
- Config and cache paths respect `XDG_CONFIG_HOME` and `XDG_CACHE_HOME`.
- On Windows they fall back to `%APPDATA%/grom` and `%LOCALAPPDATA%/grom`. The dashboard is a local web app, so the browser side works anywhere.

## Check it all at once

```sh
grom doctor
```

`doctor` checks the config file, `scanRoots`, `git`, `ssh`, each host CLI it thinks you need, notifications, auth, and whether the dashboard port is free. `grom doctor --json` gives the same checks machine-readable.

::: tip
`doctor` only *warns* about a missing `gh` when your config never asks for GitHub. If you see a warning you don't expect, look at `defaults.bugs` and `defaults.scm` first.
:::

## Next

- [Install](/guide/install)
- [First run](/guide/first-run)
