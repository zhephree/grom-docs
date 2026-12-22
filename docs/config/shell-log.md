---
title: Shell log
description: Every process Grom spawns, logged with secrets redacted and searchable from Config → Shell log.
---

# Shell log

Every process Grom spawns goes through one seam (`lib/exec.mjs`) and is appended to:

```
~/.cache/grom/shell-audit.log
```

JSONL, append-only, pruned to 10k lines / 5 MB / 20k cap. Long arguments are shortened to a length plus SHA-256, secret-looking flags are replaced with `[redacted]`, and environment variables and stdout are never logged.

## Config → Shell log

The read-only ledger under **Config → Shell log** is excluded from config dirty tracking.

- **Controls:** Legend popover, live/paused toggle (real button with loading and retry states), **Pin failures** (keeps failures at the top and folds repeated commands as `×N`), **Failed only** (counts against failed total), **Refresh**, **Copy failures** (disabled with a reason while loading/error), and a clear-filters button.
- **Filters:** folder path/name, command (`cmd`), and search across command, args, trigger, and folder.
- **Rows:** each entry is a `<details>` disclosure with the command summary, ISO time, pid, trigger, working folder, result, and repeat list. `/` focuses search, `j`/`k` move rows, `Esc` closes the legend/clears focus.
- **Paging:** default newest-first, live tail plus searchable archive; **Load 500 older** pages back through the log via offset.
- **Mobile:** filters and actions collapse behind a **Filters** toggle with a badge; the first row stays visible.

## CLI and API

```sh
grom shell-log [--repo <owner/repo>] [--cmd <cmd>] [--q <text>] [--limit 500] [--json]
```

`GET /api/shell-log` accepts `limit` (500 default, 1000 cap), `offset`, `repo`, `folder`, `cmd`, and `q` (case-insensitive), and returns matching `entries`, `total`, `failedTotal`, `logTotal`, `commands`, `offset`, and `hasMore`. Repo filtering matches the audit context (`repo`), not just the command text.

The log is also useful when debugging a failing task: entries carry the task id/trigger context from the async local storage seam.

## Next

- [Cleanup](/config/cleanup)
- [Security](/config/security)
- [Troubleshooting](/guide/troubleshooting)
