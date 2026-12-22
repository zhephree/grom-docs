---
title: Ship a PR
description: What grom ship does, what it refuses to do, and the fallbacks.
---

# Ship a PR

`ship` is the whole tail of the pipeline in one command:

```sh
grom ship owner/repo 123
```

What it does, in order:

1. **Green gate.** Refuses if checks aren't passing, unless `--force`.
2. **Safety guards.** Approvals policy (`.grom/approvals.json`), stale-base check, and stacked-parent branch-delete guard run before merging. See [Approvals](/config/approvals) and [PR safety](/config/pr-safety).
3. **Merge.** Uses the repo's strategy (`squash` by default).
4. **Close.** Closes the linked bug and any issues referenced by closing keywords.
5. **Deploy hint.** Prints what a deploy would run. Only runs it with `--deploy` (all envs, or `--env <env>`).
6. **Clean.** Removes the worktree for that branch.

## Options

| Flag | Effect |
|---|---|
| `--strategy squash\|merge\|rebase` | Override the configured strategy |
| `--deploy` | Actually run the deploy, not just hint |
| `--env <env>` | Limit the deploy to one environment (repeatable / comma-separated) |
| `--delete-branch` | Delete the merged branch (refused if open stacked children depend on it) |
| `--force` | Override the green gate (not approval enforce, not the stacked-parent delete guard, not the API-path stale-base reason requirement) |
| `--dry-run` | Print the plan |
| `--yes` | Skip confirmation |

## When checks are still running

`ship` gates on green, so it won't queue. If you want it to land automatically when CI passes:

- Use the dashboard's merge modal or PR rail and tick **merge when checks pass**. The rail shows a waiting state with **Cancel**.
- Or let `autoMergeRisk` / [autonomy](/config/autonomy) do it for scan/autofix PRs at or below a risk threshold.

Bitbucket has no per-PR auto-merge, so that option is reported as unsupported there.

## Splitting the steps

If you want more control:

```sh
grom merge owner/repo 123 --strategy rebase --delete-branch
grom bug close gh-42 -m "shipped in #123"
grom deploy owner/repo --env production
grom deploy owner/repo --pending          # flush autopilot batch deploys
```

`grom merge --deploy` runs one deploy per merged repo after the merge (all configured envs in order). Closing the bug separately keeps the comment and state explicit.

## Closing without merging

```sh
grom pr close owner/repo 123 -m "superseded by #130"
grom pr close owner/repo 123,124 --close-issue
```

`--close-issue` also closes the linked bug. `--close-state dismissed` records it as a won't-fix when the bug supports that state. `grom pr comment owner/repo 123 -m "..." [--agent <name>]` posts a timeline comment.

## If the merge fails

- **Transient:** Grom distinguishes transient GitHub failures (504/unicorn) and retries once.
- **Merge failures:** real failures come back with the host's message. From the dashboard, failed merges are flagged per PR with a Retry action and persist across reloads until the PR leaves `OPEN` or 24 hours pass. Stale-base failures get their own card (Repair branch / Merge anyway with a reason).
- **Stuck merges / queued merges:** a background merge shows `Merging…` on the current PR and `queued` / `merged` on the rest; claiming a parent branch with open child PRs returns `DELETE_PARENT_BRANCH` until confirmed.

From the CLI, re-run `grom merge` after fixing the cause — a failed merge never silently deletes anything.

## Next

- [Deploy](/config/deploy)
- [PR safety](/config/pr-safety)
- [Approvals](/config/approvals)
- [CLI reference](/reference/cli)
