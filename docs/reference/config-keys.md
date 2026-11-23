---
title: Config keys
description: Every key in ~/.config/grom/config.json, with types and defaults.
---

# Config keys

Canonical source: `config.example.json` in the repo. This page mirrors it, minus the prose comments.

Paths, merge precedence, and validation are covered in [Configuration overview](/config/overview).

::: tip
Keys beginning with `_comment_` are documentation only. Grom ignores them, and you can delete them.
:::

## Top level

| Key | Type | Default | Notes |
|---|---|---|---|
| `scanRoots` | string[] | `[]` | Directories to search for checkouts, four levels deep |
| `hosts` | object | `{}` | Map of git host → `github` / `gitlab` / `bitbucket` / `forgejo` |
| `serve` | object | see below | Dashboard bind and auth |
| `mcp` | object | `{ "enabled": false }` | MCP endpoint |
| `notify` | string \| object | `"auto"` | `auto`, `off`, or a webhook object |
| `defaults` | object | see below | Global defaults for every repo |
| `repos` | object | `{}` | Per-repo overrides keyed `owner/repo` |
| `scan` | object | see below | Scanner configuration |
| `ui` | object | see below | Dashboard appearance |

## `serve`

| Key | Type | Default | Notes |
|---|---|---|---|
| `serve.host` | string | `"127.0.0.1"` | Bind address |
| `serve.port` | int | `4747` | Port |
| `serve.token` | string \| null | `null` | Auth token, at least 16 chars; `GROM_TOKEN` wins |

## `defaults`

| Key | Type | Default | Notes |
|---|---|---|---|
| `defaults.bugs` | enum | `"github"` | `detail` / `github` / `gitlab` / `forgejo` / `grom` / `scan` |
| `defaults.scm` | enum | `"github"` | `github` / `gitlab` / `bitbucket` / `forgejo` |
| `defaults.agent` | string \| object | `"opencode"` | Preset, bare command, or `{command,args,cwd}` |
| `defaults.autoDiscover` | bool | `true` | Track discovered locals automatically |
| `defaults.maxAutoDiscovered` | int | `50` | Cap on auto-discovered repos |
| `defaults.autofixModel` | string | `"anthropic/claude-haiku-4.5"` | Model for autofix |
| `defaults.prGenerateModel` | string \| null | `null` | Falls back to `autofixModel` |
| `defaults.issueGenerateModel` | string \| null | `null` | Falls back to `autofixModel` |
| `defaults.autofixTimeout` | string | `"15m"` | Duration, e.g. `15m`, `1h` |
| `defaults.merge` | string \| object | see below | Merge strategy and gates |
| `defaults.includeScmIssues` | bool | `false` | Union SCM-host issues when `bugs` differs |
| `defaults.includeGromIssues` | bool | `true` | Union local grom issues |
| `defaults.issueSync` | object | `{mode:"local",repo:null,intervalMinutes:15}` | Reserved; v1 is local-only |

### `defaults.merge`

Either a strategy string:

```json
{ "merge": "squash" }
```

or an object:

| Key | Type | Default | Notes |
|---|---|---|---|
| `merge.strategy` | enum | `"squash"` | `squash` / `merge` / `rebase` |
| `merge.blockOnChangesRequested` | bool | `false` | Refuse merge while changes are requested |
| `merge.autoMergeRisk` | enum | `"off"` | `off` / `low` / `medium` / `high` for scan PRs |

## `repos["owner/repo"]`

Every key below is optional; omitted keys inherit from `defaults`.

| Key | Type | Notes |
|---|---|---|
| `path` | string | Checkout path; makes the repo tracked even outside `scanRoots` |
| `key` | string | 2–5 uppercase alnum, unique, not a source tag |
| `bugs` | enum | Overrides `defaults.bugs` |
| `scm` | enum | Overrides `defaults.scm` |
| `agent` | string \| object | Overrides `defaults.agent` |
| `merge` | string \| object | Overrides `defaults.merge` |
| `deploy` | object | Per-repo deploy, see below |
| `notify` | string \| object | Per-repo notifications |
| `sounds` | object | Per-repo sound overrides |
| `scan` | object | Per-repo scan overrides, including `categories` |
| `priorityLabels` | object | Replaces the built-in label → priority map |
| `enabled` | bool | Exclude the repo from the queue when `false` |
| `autofixModel` | string | Overrides `defaults.autofixModel` |
| `prGenerateModel` | string \| null | Overrides `defaults.prGenerateModel` |
| `issueGenerateModel` | string \| null | Overrides `defaults.issueGenerateModel` |
| `autofixTimeout` | string | Overrides `defaults.autofixTimeout` |
| `includeScmIssues` | bool | Overrides `defaults.includeScmIssues` |
| `includeGromIssues` | bool | Overrides `defaults.includeGromIssues` |

### `repos[].deploy`

| Key | Type | Applies to | Notes |
|---|---|---|---|
| `deploy.type` | enum | all | `ssh-pull` / `docker` / `script` / `none` |
| `deploy.host` | string | `ssh-pull`, `docker` | SSH target |
| `deploy.dir` | string | `ssh-pull`, `docker` | Remote checkout directory |
| `deploy.post` | string | `ssh-pull` | Command after the pull |
| `deploy.cmd` | string | `script` | Local command via `bash -c` |
| `deploy.statusProbe` | string | `script` | Local command that prints the deployed SHA |

## `scan`

| Key | Type | Default | Notes |
|---|---|---|---|
| `scan.enabled` | bool | `false` | Master switch |
| `scan.agent` | string \| object | `"opencode"` | Agent for scan runs |
| `scan.model` | string \| null | `null` | Model for analysis |
| `scan.verifierModel` | string \| null | `null` | e.g. `jev-latest`, `jev-1.13` |
| `scan.verifierBatch` | bool | `true` | Batch verifier questions |
| `scan.verifierEndpoint` | string \| null | `null` | Custom verifier gateway |
| `scan.verifierApiKeyEnv` | string \| null | `null` | Env var holding the gateway key |
| `scan.maxFindingsPerScan` | int | `5` | Cap per category run |
| `scan.ignorePatterns` | string[] | `[]` | Globs to skip |
| `scan.daemon.intervalMinutes` | int | `60` | Daemon interval |
| `scan.daemon.chunkSize` | int | `50` | Files per chunk |
| `scan.categories` | object | see below | Per-category config |

### `scan.categories[category]`

Categories: `doc-drift`, `dead-code`, `security`, `a11y`, `defects`.

| Key | Type | Default | Notes |
|---|---|---|---|
| `enabled` | bool | per category | `dead-code`, `doc-drift`, `security`, `a11y` on; `defects` off |
| `schedule` | enum | per category | `diff-only` / `full-only` / `diff-and-full` / `off` |
| `action` | enum | `"issue"` | Stage finding as an issue |
| `minConfidence` | enum \| null | `"high"` security, `"medium"` a11y | `critical` / `high` / `medium` / `low` |
| `minSeverity` | enum \| null | `null` | `critical` / `high` / `medium` / `low` / `info`; `null` = no floor |
| `verifierModel` | string \| null | inherits | Per-category override |
| `verifierBatch` | bool | inherits | Per-category override |
| `verifierEndpoint` | string \| null | inherits | Per-category override |
| `verifierApiKeyEnv` | string \| null | inherits | Per-category override |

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
| `enabled` | bool | `false` |
| `volume` | number `0`–`1` | `0.5` |
| `pack` | enum `subtle` / `playful` | `"subtle"` |
| `success` | bool | `true` |
| `error` | bool | `true` |
| `arrival` | bool | `true` |
| `task` | bool | `true` |
