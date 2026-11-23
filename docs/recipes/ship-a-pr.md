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
2. **Merge.** Uses the repo's strategy (`squash` by default).
3. **Close.** Closes the linked bug and any issues referenced by closing keywords.
4. **Deploy hint.** Prints what a deploy would run. Only runs it with `--deploy`.
5. **Clean.** Removes the worktree for that branch.

## Options

| Flag | Effect |
|---|---|
| `--strategy squash\|merge\|rebase` | Override the configured strategy |
| `--deploy` | Actually run the deploy, not just hint |
| `--delete-branch` | Delete the merged branch |
| `--force` | Override the green gate |
| `--dry-run` | Print the plan |
| `--yes` | Skip confirmation |

## When checks are still running

`ship` gates on green, so it won't queue. If you want it to land automatically when CI passes:

- Use the dashboard's merge modal or PR rail and tick **merge when checks pass**.
- Or let `autoMergeRisk` do it for scan PRs at or below a risk level. See [SCM hosts](/config/scm-hosts).

Bitbucket has no per-PR auto-merge, so that option is reported as unsupported there.

## Splitting the steps

If you want more control:

```sh
grom merge owner/repo 123 --strategy rebase --delete-branch
grom bug close gh-42 -m "shipped in #123"
grom deploy owner/repo
```

`grom merge` handles the merge and branch cleanup. Closing the bug separately keeps the comment and state explicit.

## Closing without merging

```sh
grom pr close owner/repo 123 -m "superseded by #130"
grom pr close owner/repo 123,124 --close-issue
```

`--close-issue` also closes the linked bug. `--close-state dismissed` records it as a won't-fix when the bug supports that state.

## If the merge fails

Grom distinguishes transient GitHub failures (504/unicorn) and retries once. Real failures come back with the host's message. From the dashboard, failed merges are flagged per PR with a Retry action and persist across reloads until the PR leaves `OPEN` or 24 hours pass.

From the CLI, re-run `grom merge` after fixing the cause — a failed merge never silently deletes anything.

## Next

- [Deploy](/config/deploy)
- [CLI reference](/reference/cli)
