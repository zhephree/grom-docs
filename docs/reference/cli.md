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
| `--repo <owner/repo>` | bug, scan, autofix, shell-log | Repo filter; defaults to the current directory's repo when omitted; `all` lists every repo (list only) |
| `--where <src>` | bug commands | `detail` / `github` / `gitlab` / `forgejo` / `grom` / `monday` / `scan` |
| `--delete-branch` | merge, ship, bug close, pr close | Delete the branch after the operation |
| `--deploy` | merge, ship | Run the deploy after a merge (`ship` actually deploys; without it `ship` prints the hint) |
| `--env <env>` | deploy, ship | Limit to an environment (repeatable or comma-separated); otherwise all configured environments deploy |
| `--pending` | deploy | Flush pending autopilot batch deploys |
| `--agent <name>` | bug/pr comment | Tag the comment as agent-posted (footer on hosted trackers, structured field on grom issues) |
| `--autonomy <p>` | autofix | Per-issue autonomy override: `observe` / `assist` / `autopilot` |
| `--max-rounds <n>` | chaperone | Round cap for this chaperone task |
| `--draft` | pr create | Create the PR as a draft |
| `--push` | pr create | Push the head branch before creating the PR |
| `--head <branch>` / `--base <branch>` | pr create | Head/base branch override |
| `--autonomy <p>` / `--next [N]` / `--concurrency 1-5` | autofix | Per-issue override / drain N candidates / batch concurrency |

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

Every tracked repo and its local path. Accepts `--repo` filtering like other repo-scoped commands. The fastest way to debug discovery.

### `grom doctor`

```sh
grom doctor [--json]
```

Config, paths, host CLIs, auth, notifications, approver policy, and port availability. See [Troubleshooting](/guide/troubleshooting).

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

Accepts bare, qualified (`owner/repo#gh-12`), or keyed (`MBED-GH-12`) IDs. See [Issue keys](/config/issue-keys).

### `grom bug create`

```sh
grom bug create [<repo>] --title "..." [--body "..."] [--label <l>] [--where <src>] [--also-create-on-tracker] [--json] [--dry-run]
```

The repo is optional when the current directory identifies it. `--also-create-on-tracker` creates a linked issue on the repo's real tracker when `--where grom`. `--label` is repeatable and comma-separated.

### `grom bug update`

```sh
grom bug update [<repo>] <id> [--title "..."] [--body "..."] [--label <l>] [--where <src>] [--json] [--dry-run]
```

Title/body/status editing is supported on the configured providers; a provider that can't do a field returns `NOT_IMPLEMENTED` rather than silently ignoring it. Use `grom bug` lifecycle actions for close/reopen/promote.

### `grom bug comment` / `grom bug comments`

```sh
grom bug comment <id> --body "msg" [--agent <name>] [--repo <owner/repo>] [--where <src>] [--json] [--dry-run]
grom bug comments <id> [--repo <owner/repo>] [--where <src>] [--json]
```

`comments` lists the timeline, capped at 100. `--agent` tags the comment as agent-posted.

### `grom bug close` / `reopen`

```sh
grom bug close <id> [--repo <owner/repo>] [--where <src>] [--state resolved|dismissed] [-m "reason"] [--delete-branch [<branch>]] [--json] [--dry-run] [--yes]
grom bug reopen <id> [--repo <owner/repo>] [--where <src>] [-m "reason"] [--json] [--dry-run] [--yes]
```

`--state dismissed` records a won't-fix. Closing posts the comment first, then closes, and follows linked closing keywords so related issues close too. `grom close <bug_id>` is an alias for `bug close`.

### `grom bug bulk-close` / `bulk-reopen`

```sh
grom bug bulk-close <id...> [--repo <owner/repo>] [--where <src>] [--state resolved|dismissed] [-m "reason"] [--delete-branch [<branch>]] [--json] [--dry-run] [--yes]
grom bug bulk-reopen <id...> [--repo <owner/repo>] [--where <src>] [-m "reason"] [--json] [--dry-run] [--yes]
```

Max 50 per call. Sequential, with per-item `{ok, alreadyClosed, warning, error, code}` results and a summary. Runs as a background task from the dashboard.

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

Creates (or resumes) a git worktree for a bug and prints its path. Existing branches are reused/resumed, never reset or deleted.

### `grom autofix`

```sh
grom autofix <bug_id> [--autonomy observe|assist|autopilot] [--dry-run] [--json]
grom autofix --next [N] [--repo <owner/repo>] [--autonomy <p>] [--concurrency 1-5] [--dry-run] [--json]
grom autofix kill <bug_id> [--json]
```

Creates the worktree and runs the configured agent; `--next` drains the queue one-shot (filters respected, 2 per repo at a time, `--concurrency` overrides). See [Agents and autofix](/config/agents) and [Autonomy](/config/autonomy).

## Pull requests

### `grom pr create`

```sh
grom pr create [<repo>] [--head <branch>] [--base <branch>] --title "..." [--body "..."] [--draft] [--push] [--dry-run] [--yes] [--json]
```

Repo defaults to the current checkout; head defaults to the current branch; base defaults to the repo's default branch. Validates the branches against fresh refs, rejects an unpushed head (`--push` pushes first), refuses `NO_CHANGES`, and creates the PR (draft with `--draft`).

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

### `grom pr comment`

```sh
grom pr comment <repo> <pr[,pr2...]> -m "message" [--agent <name>] [--dry-run] [--yes]
```

Posts a timeline comment through the repo's provider (`gh pr comment` / `glab mr note` / Forgejo comment API / `bkt pr comment`). `--agent` adds the agent footer.

## Automation

### `grom chaperone`

```sh
grom chaperone <repo> <pr> [--max-rounds N] [--json]
grom chaperone stop <repo> <pr>
```

Starts/stops the opt-in PR watch loop that fixes conflicts, failing checks, and review feedback up to the round cap. `--dry-run` prints the plan. See [PR chaperone](/config/chaperone).

### `grom approvals`

```sh
grom approvals <repo> <pr> [--dry-run] [--json]
```

Runs the separate approver agent against the repo's `.grom/approvals.json` policy. `--dry-run` forces shadow mode and records nothing. See [Approvals](/config/approvals).

## Merge, ship, deploy

### `grom merge`

```sh
grom merge <repo> <pr[,pr2...]> [--yes] [--dry-run] [--strategy squash|merge|rebase] [--force] [--delete-branch] [--deploy]
```

Greens-gate aware. With pending checks, the dashboard can queue a merge for when checks pass; from the CLI, `--force` overrides a red or blocked gate. `--deploy` runs one deploy per merged repo after the merge (all envs in order). Refuses stale-base and stacked-parent branch deletes; see [PR safety](/config/pr-safety).

### `grom ship`

```sh
grom ship <repo> <pr> [--yes] [--dry-run] [--force] [--deploy] [--env staging] [--strategy squash|merge|rebase] [--delete-branch]
```

The happy path: green gate → merge → close the bug and linked issues → deploy hint → clean the worktree. `--deploy` actually runs the deploy (`--env` limits the environment); without it you get the hint.

### `grom deploy`

```sh
grom deploy [<repo>] [--yes] [--dry-run] [--env staging] [--env production] [--pending]
```

Runs the repo's deploy targets (all environments unless `--env` limits them). `--pending` flushes repos marked pending by autopilot. See [Deploy](/config/deploy).

## Watch, jobs, logs, cleanup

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

The central audit log of every process Grom spawned. Default limit 500, cap 1000. See [Shell log](/config/shell-log).

### `grom clean`

```sh
grom clean [--yes] [--dry-run] [--force]
```

Prunes terminal tasks and stale cache / safe worktrees. `--force` also prunes errored jobs. See [Cleanup](/config/cleanup).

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

Starts the dashboard in the foreground (`Ctrl+C` stops it); pidfile and log live under `~/.cache/grom/`. Flags beat `GROM_HOST` / `GROM_PORT`, which beat `serve.host` / `serve.port`. `restart`, `stop`, and `status` manage the detached background server (`restart` starts or reboots it detached).

### `grom init`

```sh
grom init [--force] [--json] [--track machine|team] [--storage local|in-repo|sidecar] [--sync-repo owner/repo] [--repos all|none|1,2] [--bugs <src>] [--scm <host>] [--agent <cli>] [--dry-run] [--yes]
```

Writes `~/.config/grom/config.json`; on a TTY it runs the setup wizard instead. `--json`, or a non-interactive shell without `--yes --track`, keeps the plain behavior: writes the defaults and prints them. Refuses to overwrite an existing config without `--force`.

The wizard keeps existing settings and asks, in order: where to start (`--track machine|team`), which checkouts to track (`--repos all|none|1,2`), issue storage (`--storage local|in-repo|sidecar`, plus `--sync-repo owner/repo` for `sidecar`), and the defaults (`--bugs`, `--scm`, `--agent`). `--yes` takes the defaults without prompting; `--dry-run` prints the preview without saving.
