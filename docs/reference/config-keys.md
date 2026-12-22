---
title: Config keys
description: Every key in ~/.config/grom/config.json, with types and defaults.
---

# Config keys

Canonical source: `config.example.json` in the repo. This page mirrors it, minus the prose comments. Paths, merge precedence, and validation are covered in [Configuration overview](/config/overview).

::: tip
Keys beginning with `_comment_` are documentation only. Grom ignores them, and you can delete them.
:::

## Top level

| Key | Type | Default | Notes |
|---|---|---|---|
| `scanRoots` | string[] | `[]` | Directories to search for checkouts, four levels deep |
| `hosts` | object | `{}` | Map of git host → `github` / `gitlab` / `bitbucket` / `forgejo` |
| `serve` | object | see below | Dashboard bind and auth |
| `auth` | object | `{ "mode": "token" }` | Auth mode marker; only `token` is valid |
| `mcp` | object | `{ "enabled": false }` | MCP endpoint |
| `notify` | string \| object | `"auto"` | `auto`, `off`, `null`, or a channel object |
| `defaults` | object | see below | Global defaults for every repo |
| `repos` | object | `{}` | Per-repo overrides keyed `owner/repo` |
| `scan` | object | see below | Scanner configuration |
| `ui` | object | see below | Dashboard appearance |

## `serve`

| Key | Type | Default | Notes |
|---|---|---|---|
| `serve.host` | string | `"127.0.0.1"` | Bind address; `GROM_HOST` / `--host` override |
| `serve.port` | int | `4747` | Port 1–65535; `GROM_PORT` / `--port` override |
| `serve.token` | string \| null | `null` | Auth token, at least 16 chars; `GROM_TOKEN` wins |

## `auth` and `mcp`

| Key | Type | Default | Notes |
|---|---|---|---|
| `auth.mode` | enum | `"token"` | Only `token` is accepted |
| `mcp.enabled` | bool | `false` | Gates `POST /api/mcp` |

## `notify`

Either `"auto"`, `"off"`, `null`, or an object. Fields by type:

| Key | Type | Applies to | Notes |
|---|---|---|---|
| `notify.type` | enum | all objects | `command` / `exec` / `webhook` / `script` |
| `notify.cmd` | string | `command` | Shell command via `bash -c` with placeholders — untrusted input warning |
| `notify.command` | string | `exec` | Executable (no shell) |
| `notify.args` | string[] | `exec` | Argument array |
| `notify.url` | string | `webhook` | Target URL |
| `notify.method` | string | `webhook` | Default `POST` |
| `notify.headers` | object | `webhook` | Header name → string |
| `notify.body` | string | `webhook` | Optional custom body (expands placeholders) |
| `notify.path` | string | `script` | Executable script path |

## `defaults`

| Key | Type | Default | Notes |
|---|---|---|---|
| `defaults.bugs` | enum | `"github"` | `detail` / `github` / `gitlab` / `forgejo` / `grom` (never `monday`; scan findings aren't a `bugs` value) |
| `defaults.scm` | enum | `"github"` | `github` / `gitlab` / `bitbucket` / `forgejo` |
| `defaults.agent` | string \| object | `"opencode"` | Preset, bare command, or `{command, args, cwd}` |
| `defaults.autoDiscover` | bool | `true` | Track discovered locals automatically |
| `defaults.maxAutoDiscovered` | int | `50` | Cap on auto-discovered repos |
| `defaults.autofixModel` | string \| null | `null` | Model for autofix; config.example sets `anthropic/claude-haiku-4.5` |
| `defaults.prGenerateModel` | string \| null | `null` | Falls back to `autofixModel`; accepts `apple-fm` |
| `defaults.issueGenerateModel` | string \| null | `null` | Falls back to `autofixModel`; accepts `apple-fm` |
| `defaults.autofixTimeout` | string | `"15m"` | Duration (`15m`, `1h`, `300s`) or `0` to disable |
| `defaults.merge` | string \| object | see below | Merge strategy and gates |
| `defaults.autonomy` | enum | `"assist"` | `observe` / `assist` / `autopilot` |
| `defaults.chaperone` | object | see below | PR chaperone watch loop |
| `defaults.includeScmIssues` | bool | `false` | Union SCM-host issues when `bugs` differs |
| `defaults.includeGromIssues` | bool | `true` | Union local grom issues |
| `defaults.environments` | string[] \| null | `null` | Global deploy environment names |
| `defaults.deploy` | object | — | Optional default deploy target shape (same fields as `repos[].deploy`) |
| `defaults.deployByEnv` | object | — | Optional env map of deploy targets |
| `defaults.issueSync` | object | see below | Reserved team sync; v1 local-only |

### `defaults.merge`

Either a strategy string:

```json
{ "merge": "squash" }
```

or an object:

| Key | Type | Default | Notes |
|---|---|---|---|
| `defaults.merge.strategy` | enum | `"squash"` | `squash` / `merge` / `rebase` |
| `defaults.merge.blockOnChangesRequested` | bool | `false` | Refuse merge while changes are requested |
| `defaults.merge.autoMergeRisk` | enum | `"off"` | `off` / `low` / `medium` / `high` for scan/autofix PRs |

### `defaults.chaperone`

| Key | Type | Default | Notes |
|---|---|---|---|
| `defaults.chaperone.enabled` | bool | `false` | Opt-in PR watch loop |
| `defaults.chaperone.maxRounds` | int | `3` | 1–10 fix rounds before `needs-human` |
| `defaults.chaperone.flakyChecks` | string[] | `[]` | Check-name patterns (`*` wildcard) rerun once before spending a round |

### `defaults.issueSync`

| Key | Type | Default | Notes |
|---|---|---|---|
| `defaults.issueSync.mode` | enum | `"local"` | `local` / `sidecar` / `in-repo` (sidecar/in-repo reserved) |
| `defaults.issueSync.repo` | string \| null | `null` | Team sync repo for sidecar/in-repo |
| `defaults.issueSync.intervalMinutes` | int | `15` | Sync interval |

## `repos["owner/repo"]`

Every key below is optional; omitted keys inherit from `defaults`.

| Key | Type | Notes |
|---|---|---|
| `repos[].path` | string | Checkout path; makes the repo tracked even outside `scanRoots` |
| `repos[].key` | string | 2–5 uppercase alnum, unique, not a source tag |
| `repos[].bugs` | enum | Overrides `defaults.bugs`; `monday` allowed here (needs `repos[].monday.boardId`) |
| `repos[].scm` | enum | Overrides `defaults.scm` |
| `repos[].agent` | string \| object | Overrides `defaults.agent` |
| `repos[].merge` | string \| object | Overrides `defaults.merge` (`strategy`, `blockOnChangesRequested`, `autoMergeRisk`) |
| `repos[].autonomy` | enum | `observe` / `assist` / `autopilot` |
| `repos[].chaperone` | object | `{enabled, maxRounds, flakyChecks}` overrides |
| `repos[].deploy` | object | Default / fallback deploy target, see below |
| `repos[].deployByEnv` | object | Per-env deploy targets keyed by env name |
| `repos[].environments` | string[] | Per-repo env list; wins over `defaults.environments` |
| `repos[].monday` | object | Monday board config, see below |
| `repos[].notify` | string \| object | Per-repo notifications |
| `repos[].sounds` | object | Per-repo sound overrides |
| `repos[].scan` | object | Per-repo scan overrides, including `categories` (and `enabled`, `agent`, `model`, `verifierModel`, limits) |
| `repos[].priorityLabels` | object | Replaces the built-in label → priority map |
| `repos[].enabled` | bool | Exclude the repo from the queue when `false` |
| `repos[].autofixModel` | string \| null | Overrides `defaults.autofixModel` |
| `repos[].prGenerateModel` | string \| null | Overrides `defaults.prGenerateModel` |
| `repos[].issueGenerateModel` | string \| null | Overrides `defaults.issueGenerateModel` |
| `repos[].autofixTimeout` | string | Overrides `defaults.autofixTimeout` |
| `repos[].includeScmIssues` | bool | Overrides `defaults.includeScmIssues` |
| `repos[].includeGromIssues` | bool | Overrides `defaults.includeGromIssues` |
| `repos[].issueSync` | object | Per-repo issue sync override (`mode`, `repo`, `intervalMinutes`) |

### `repos[].monday`

| Key | Type | Notes |
|---|---|---|
| `repos[].monday.boardId` | string \| number | Required when `bugs: "monday"` |
| `repos[].monday.groupId` | string | Optional group for created items |
| `repos[].monday.statusColumnId` | string | Default `status` |
| `repos[].monday.priorityColumnId` | string | Optional priority column |
| `repos[].monday.statusLabels` | object | grom status → Monday status label map |

### `repos[].deploy`

| Key | Type | Applies to | Notes |
|---|---|---|---|
| `repos[].deploy.type` | enum | all | `ssh-pull` / `docker` / `script` / `none` |
| `repos[].deploy.host` | string | `ssh-pull`, `docker` | SSH target (required) |
| `repos[].deploy.dir` | string | `ssh-pull`, `docker` | Remote checkout directory (required) |
| `repos[].deploy.post` | string | `ssh-pull` | Command after the pull |
| `repos[].deploy.cmd` | string | `script` | Local command via `bash -c` (required) |
| `repos[].deploy.statusProbe` | string | `script` | Local command run in the checkout that prints the deployed SHA |
| `repos[].deploy.statusProbeGit` | bool | `script` | Probe with `git rev-parse --short HEAD` in the checkout |
| `repos[].deploy.auto` | bool | all | Opt into autopilot batch deploys (default `false`) |

`repos[].deployByEnv[env]` accepts the same fields as `deploy` (with `environments` entries as env names; each env can set its own `auto`).

## `scan`

| Key | Type | Default | Notes |
|---|---|---|---|
| `scan.enabled` | bool | `false` | Master switch |
| `scan.agent` | string \| object | `"opencode"` | Agent for scan runs (preset or custom) |
| `scan.model` | string \| null | `null` | Model for analysis; accepts `apple-fm` |
| `scan.verifierModel` | string \| null | `null` | e.g. `jev-latest`, `jev-1.13`, `apple-fm` |
| `scan.verifierBatch` | bool | `true` | Batch verifier questions (`true`: batch 5; `false`: per-candidate) |
| `scan.verifierEndpoint` | string \| null | `null` | Custom verifier gateway |
| `scan.verifierApiKeyEnv` | string \| null | `null` | Env var holding the gateway key |
| `scan.maxFindingsPerScan` | int | `5` | Cap per category run |
| `scan.limits` | object | see below | Auto-PR rate limits |
| `scan.daemon` | object | see below | Daemon interval/chunk |
| `scan.ignorePatterns` | string[] | `[]` | Globs to skip |
| `scan.keepPromoted` | bool | `false` | Keep promoted findings in the queue |
| `scan.categories` | object | see below | Per-category config |

### `scan.limits`

| Key | Type | Default | Notes |
|---|---|---|---|
| `scan.limits.maxPRsPerDay` | int | `3` | Auto-PR daily cap per repo (UTC counter in `scan/<repo>/pr-state.json`) |
| `scan.limits.maxPRsPerTick` | int | `2` | Auto-PR cap per daemon tick |

### `scan.daemon`

| Key | Type | Default | Notes |
|---|---|---|---|
| `scan.daemon.intervalMinutes` | int | `60` | Daemon interval (minimum 5) |
| `scan.daemon.chunkSize` | int | `50` | Files per chunk (minimum 1) |

### `scan.categories[category]`

Categories: `doc-drift`, `dead-code`, `security`, `a11y`, `defects`.

| Key | Type | Default | Notes |
|---|---|---|---|
| `scan.categories[].enabled` | bool | per category | `doc-drift`, `dead-code`, `security`, `a11y` on; `defects` off |
| `scan.categories[].schedule` | enum | per category | `diff-only` / `full-only` / `diff-and-full` / `off` |
| `scan.categories[].action` | enum | per category | `pr` (auto-PR eligible) for `doc-drift`/`dead-code`; `issue` for `security`/`a11y`/`defects` |
| `scan.categories[].minConfidence` | enum \| null | per category | `high` / `medium` / `low`; defaults: `medium` doc-drift/a11y, `high` dead-code/security/defects |
| `scan.categories[].minSeverity` | enum \| null | `null` | `critical` / `high` / `medium` / `low` / `info`; `null` = no floor |
| `scan.categories[].verifierModel` | string \| null | inherits | Per-category override |
| `scan.categories[].verifierBatch` | bool | inherits | Per-category override |
| `scan.categories[].verifierEndpoint` | string \| null | inherits | Per-category override |
| `scan.categories[].verifierApiKeyEnv` | string \| null | inherits | Per-category override |

## `ui`

| Key | Type | Default | Notes |
|---|---|---|---|
| `ui.theme` | enum | `"system"` | `light` / `dark` / `system` |
| `ui.priorityScheme` | enum | `"classic"` | `classic` / `violet` / `ocean` / `ember` |
| `ui.showNavStats` | bool | `true` | Keep the queue strip on every desktop page |
| `ui.sounds` | object | see below | Sound effects |

### `ui.sounds`

| Key | Type | Default |
|---|---|---|
| `ui.sounds.enabled` | bool | `false` |
| `ui.sounds.volume` | number `0`–`1` | `0.5` |
| `ui.sounds.pack` | enum `subtle` / `playful` | `"subtle"` |
| `ui.sounds.success` | bool | `true` |
| `ui.sounds.error` | bool | `true` |
| `ui.sounds.arrival` | bool | `true` |
| `ui.sounds.task` | bool | `true` |

## Per-repo nested key names

For clarity when hand-editing `repos["owner/repo"]`:

- `repos[].merge.strategy`, `repos[].merge.blockOnChangesRequested`, `repos[].merge.autoMergeRisk`
- `repos[].chaperone.enabled`, `repos[].chaperone.maxRounds`, `repos[].chaperone.flakyChecks`
- `repos[].scan.enabled`, `repos[].scan.categories`, `repos[].scan.model`, `repos[].scan.verifierModel`
- `repos[].deployByEnv[env]` entries use `type`, `host`, `dir`, `post`, `cmd`, `statusProbe`, `statusProbeGit`, `auto`
- `repos[].issueSync.mode`, `repos[].issueSync.repo`, `repos[].issueSync.intervalMinutes`
