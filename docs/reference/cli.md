---
title: CLI commands
description: Every Grom command, its flags, and an example.
---

# CLI commands

The full list from `grom --help`. Common flags are listed once at the top; each command then lists only what's unique to it.

```sh
grom --help
```

## Common flags

| Flag | Applies to | Meaning |
|---|---|---|
| `--json` | most commands | Machine-readable output |
| `--dry-run` | anything mutating | Print what would run, change nothing |
| `--yes` | close, merge, deploy, ship, clean | Skip the confirmation prompt |
| `--force` | merge, ship, clean | Override the green gate / prune errored jobs |
| `--repo <owner/repo>` | bug, scan, shell-log | Repo filter; omit to use the current directory's repo |
| `--where <src>` | bug commands | `detail` / `github` / `gitlab` / `forgejo` / `grom` / `scan` |
| `--delete-branch` | merge, ship, bug close | Delete the branch after the operation |

## Daily

### `grom status`

```sh
grom status [--json] [--no-deploy-probe]
```

Per-repo bugs, PRs, and deploy state. `--no-deploy-probe` skips the SSH probes and reports cached state, which is much faster on a slow host.

### `grom next`

```sh
grom next [--json]
```

The next thing to do, based on the queue.

### `grom repos`

```sh
grom repos [--json]
```

Every tracked repo and its local path. The fastest way to debug discovery.

### `grom doctor`

```sh
grom doctor [--json]
```

Config, paths, host CLIs, auth, notifications, and port availability. See [Troubleshooting](/guide/troubleshooting).

## Bugs

### `grom bug list`

```sh
grom bug list [--repo <owner/repo>|all] [--where <src>] [--json]
```

`--repo all` lists across every repo. `grom bugs` is an alias.

### `grom bug show`

```sh
grom bug show <id> [--repo <owner/repo>] [--where <src>] [--json]
```

Accepts bare, qualified (`owner/repo#gh-12`), or keyed (`MBED-gh-12`) IDs. See [Issue keys](/config/issue-keys).

### `grom bug create`

```sh
grom bug create [<repo>] --title "..." [--body "..."] [--label <l>] [--where <src>] [--also-create-on-tracker] [--json] [--dry-run]
```

The repo is optional when the current directory identifies it. `--also-create-on-tracker` creates a linked issue on the repo's real tracker when `--where grom`.

### `grom bug update`

```sh
grom bug update [<repo>] <id> [--title "..."] [--body "..."] [--label <l>] [--where <src>] [--json] [--dry-run]
```

Title/body editing is supported on GitHub, GitLab, Forgejo, Detail, and grom. A provider that can't do it returns `NOT_IMPLEMENTED` rather than silently ignoring the change.

### `grom bug comment` / `grom bug comments`

```sh
grom bug comment <id> --body "msg" [--repo <owner/repo>] [--where <src>] [--json] [--dry-run]
grom bug comments <id> [--repo <owner/repo>] [--where <src>] [--json]
```

`comments` lists the timeline, capped at 100.

### `grom bug close` / `reopen`

```sh
grom bug close <id> [--repo <owner/repo>] [--where <src>] [--state resolved|dismissed] [-m "reason"] [--delete-branch [<branch>]] [--json] [--dry-run] [--yes]
grom bug reopen <id> [--repo <owner/repo>] [--where <src>] [-m "reason"] [--json] [--dry-run] [--yes]
```

`--state dismissed` records a won't-fix. Closing posts the comment first, then closes, and follows linked closed keywords so related issues close too. `grom close <id>` is an alias for `bug close`.

### `grom bug bulk-close` / `bulk-reopen`

```sh
grom bug bulk-close <id...> [--repo <owner/repo>] [--where <src>] [--state resolved|dismissed] [-m "reason"] [--delete-branch [<branch>]] [--json] [--dry-run] [--yes]
grom bug bulk-reopen <id...> [--repo <owner/repo>] [--where <src>] [-m "reason"] [--json] [--dry-run] [--yes]
```

Max 50 per call. Sequential, with per-item results and a summary. Runs as a background task from the dashboard.

### `grom bug promote`

```sh
grom bug promote [<repo>] <id> [--close-local] [--json] [--dry-run]
```

Move a local grom issue onto the repo's configured tracker. `--close-local` closes the local copy after a successful promote.

### `grom issue`

```sh
grom issue list|create|show ... [--where grom]
```

Alias for bug commands scoped to the local grom store.

## Worktree and autofix

### `grom worktree`

```sh
grom worktree <bug_id> [--json] [--dry-run]
```

Creates a git worktree for a bug and prints its path.

### `grom autofix`

```sh
grom autofix <bug_id> [--dry-run] [--json]
grom autofix kill <bug_id> [--json]
```

Creates the worktree and runs the configured agent. See [Agents and autofix](/config/agents).

## Pull requests

### `grom pr close` / `reopen`

```sh
grom pr close <repo> <pr[,pr2...]> [--delete-branch] [--close-issue] [--close-state dismissed|resolved] [-m|--body "reason"] [--dry-run] [--yes]
grom pr reopen <repo> <pr[,pr2...]> [-m|--body "reason"] [--dry-run] [--yes]
```

Accepts comma-separated PR lists. `--close-issue` also closes the linked bug. On Bitbucket, "close" is shown as "decline".

### `grom pr review`

```sh
grom pr review <repo> <pr[,pr2...]> --request-changes|--approve|--comment -m "reason" [--dry-run] [--yes]
```

## Merge, ship, deploy

### `grom merge`

```sh
grom merge <repo> <pr[,pr2...]> [--yes] [--dry-run] [--strategy squash|merge|rebase] [--force] [--delete-branch]
```

Greens-gate aware. With pending checks, the dashboard can queue a merge for when checks pass; from the CLI, `--force` overrides a red or blocked gate.

### `grom ship`

```sh
grom ship <repo> <pr> [--yes] [--dry-run] [--force] [--deploy] [--strategy squash|merge|rebase] [--delete-branch]
```

The happy path: green gate → merge → close the bug and linked issues → deploy hint → clean the worktree. `--deploy` actually runs the deploy; without it you get the hint.

### `grom deploy`

```sh
grom deploy <repo> [--yes] [--dry-run]
```

Runs the repo's deploy. See [Deploy](/config/deploy).

## Watch, jobs, logs

### `grom watch`

```sh
grom watch <repo> <pr> [--foreground] [--timeout 60m]
```

Polls a PR's checks until they finish or the timeout hits. Background by default; `--foreground` streams.

### `grom jobs`

```sh
grom jobs [--json]
grom jobs kill <id> [--json]
```

Background tasks, including autofix and watch jobs. Scans show up too, but can't be killed here.

### `grom logs`

```sh
grom logs <id> [--tail] [--json]
```

Task log. `--tail` follows.

### `grom shell-log`

```sh
grom shell-log [--repo <owner/repo>] [--cmd <cmd>] [--q <text>] [--limit 500] [--json]
```

The central audit log of every process Grom spawned. Default limit 500, cap 1000.

### `grom clean`

```sh
grom clean [--yes] [--dry-run] [--force]
```

Prunes terminal tasks and stale cache. `--force` also prunes errored jobs.

## Scan

```sh
grom scan [--repo <owner/repo>] [--category <name>] [--dry-run] [--full] [--json]
grom scan promote <id> [--repo <owner/repo>] [--to <provider>]
grom scan dismiss <id> [--repo <owner/repo>] [--reason <r>]
grom scan history --repo <owner/repo> [--json]
```

See [Scan](/config/scan).

## Admin

### `grom serve`

```sh
grom serve [--port 4747] [--host 127.0.0.1] [restart|stop|status]
```

Starts the dashboard in the background (pidfile and log under `~/.cache/grom/`). Flags beat `GROM_HOST` / `GROM_PORT`, which beat `serve.host` / `serve.port`.

### `grom init`

```sh
grom init [--force] [--json]
```

Writes `~/.config/grom/config.json` from the example. Refuses to overwrite without `--force`.
