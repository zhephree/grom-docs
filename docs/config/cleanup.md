---
title: Cleanup
description: Remove leftover worktrees and Grom-owned agent sessions — from Config → Cleanup or grom clean.
---

# Cleanup

Autofix, watches, and PR repairs create worktrees and agent sessions. Grom auto-cleans after a close and after an autofix; **Config → Cleanup** (and `grom clean`) is the manual override when something sticks around. Both surfaces use the same plan.

## Worktrees

Config → Cleanup lists worktrees with evidence tiers — a row is only deletable when its evidence is safe:

- **Never deletable:** worktrees with uncommitted changes, worktrees tied to an open PR, on-default checkouts, or repos with a live job or active scan daemon (the repo is frozen).
- **Clean with a merged/closed PR** → remove.
- **Clean with no PR** → remove when fully merged into the local default (`merged into <default>`, local `merge-base` only — squash merges don't satisfy it, so they stay kept) or when the run left no live job (`stale output (no job|job <status>, no PR)`).
- **Abandoned rows** keep their branch ref (`deleteBranch: false`) so nothing is irrecoverable.

Actions: **Refresh worktrees**, **Delete selected**, **Delete all safe worktrees** (also clears finished job folders). A failed deletion reports per-row failures without hiding the rest.

## Agent sessions

Grom tracks sessions it started and lists only Grom-attributed ids (tracked job session ids or Grom title patterns). Finished runs delete their own sessions; leftovers wait here with **Delete selected** / **Delete all grom sessions**. `GET /api/sessions` is singleflight-cached for 45s because some agent CLIs serialize and stall under concurrent load. Aider has no session list, so nothing appears for it.

## CLI and API

```sh
grom clean [--yes] [--dry-run] [--force]   # --force also prunes errored jobs
```

- `GET /api/clean` returns the worktree/job plan; `POST /api/clean` executes it (single `wpath` delete supported).
- Worktree PR lookups are batched to one `gh pr list` per repo so the panel stays responsive with many worktrees.
- `grom clean` removes pruneable cache and terminal task dirs regardless of age.

## Next

- [Shell log](/config/shell-log)
- [Troubleshooting](/guide/troubleshooting)
- [Agents and autofix](/config/agents)
