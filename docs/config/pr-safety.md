---
title: PR safety
description: Guards that refuse unsafe merges — stale base, stacked-parent branch deletion, and merge failure tracking.
---

# PR safety

Grom merges through your host's API, but it refuses a few merges that would silently lose work or close other PRs. These guards are separate from the green gate and [approvals](/config/approvals).

## Stale-base guard

A conflict resolution that keeps whole old file versions instead of merging hunks lands a branch commit that reverts already-merged target work — and the PR still reads green because the tests came along with it.

`findStaleBaseReverts` checks `merge-base..head` (one `git diff --raw`): only files the branch itself changed (a file the branch left alone is kept from the target by the three-way merge). It flags any file whose head blob is byte-identical to a version the target already had and replaced (`git log --raw --no-merges -n 30` per file). `base..head` isn't used because that would flag every ordinary PR whose base moved. Each flagged file carries the target commits being dropped.

- The two refs are fetched first (5s timeout, throttled 30s per checkout); a lagging `origin/<head>` would read as a revert. If refs can't be trusted it returns `skipped: fetch-failed|missing-refs|no-checkout` rather than blocking.
- Result cached per `repoPath+baseSha+headSha` for 5 minutes.
- Enforced at both merge entry points: `attemptSingleMerge` (API/dashboard/background merges) and `greenGate` (`grom merge` / `grom ship`), plus once before the push in Grom-controlled conflict resolution — where a stale result marks the job failed with `STALE_BASE` instead of falling through to the agent.

What happens when it blocks:

- **API/dashboard:** `STALE_BASE` refusal with the file list and dropped commits. `force` alone is not enough on this path — the caller must pass a `staleBaseReason` of 10+ characters (recorded in the task payload for background merges), otherwise `STALE_BASE_REASON_REQUIRED`.
- **CLI:** `grom merge --force` gates through `greenGate` which returns early on force, so `--force` stays a blunt override there — a deliberate split.
- **Dashboard UI:** opens a structured report (files + dropped commits). The queue row pill reads `stale base`; the PR rail shows a "Merge blocked · stale base" card with three actions:
  - **Repair branch** — POSTs `/api/autofix-conflict {staleBase:true}`. The server recomputes the file list (never trusts the client), runs the normal autofix runner in a worktree with `buildStaleBasePrompt`: restore `origin/<base>` for the flagged files, verify `git diff origin/<base> -- <files>` is empty, commit, push with `--force-with-lease`.
  - **Merge anyway…** — requires a typed reason (kept in `localStorage grom:staleBaseOverrides` for 7 days), shown on the merged rail step.
  - **Dismiss.**

## Stacked PRs and delete-parent-branch guard

Open PRs whose `baseRefName` matches another open PR's `headRefName` in the same repo are treated as a stack (merged/closed PRs ignored):

- PR list rows show `child of #10` / `parent of #11` (or `parent of N PRs`) in the status pill and status popover.
- The PR detail header renders clickable stack chips (`child of #N`, `parent of #N`, up to 4 children + `+N more`) using only `S.overview` open PRs — no extra fetch.

Merging with delete-branch when the PR head is the base of another **open** PR would close those child PRs on the host. `attemptSingleMerge` lists open PRs via the provider and refuses with **409 `DELETE_PARENT_BRANCH`** and `{branch, children}` until the caller passes `allowDeleteParentBranch: true`. `force` does not bypass it; a failed lookup fails open. The flag threads through `/api/merge`, `/api/merge/bulk`, and background `merge`/`bulk-merge` task payloads.

Dashboard warnings appear before the click:

- PR rail checkbox `.pr-detail__merge-warn` (from overview's `openPRs`),
- single merge modal `#deleteBranchWarn`, re-shown with **Merge anyway** + `allowDeleteParentBranch` if the server alone finds children,
- bulk merge modal `#bulkDeleteWarn` (sets the retry flag on a `DELETE_PARENT_BRANCH` result),
- hold-to-merge sends the flag only when the rail already showed children.

## Merge failures and auto-merge states

- **Transient failures:** GitHub 504/Unicorn and GraphQL something-went-wrong responses retry once (`isTransientMergeError`); still failing returns 502.
- **Persistent failure flags:** the dashboard stores failures per repo:pr in `localStorage grom:prMergeFailures` (pruned when the PR leaves OPEN or after 24h). PR rows get an `is-mergefail` style with a `⚠ merge failed` pill; the PR rail shows a banner with Retry / Dismiss. Stale-base failures also persist `code`/`staleBase` fields so the rail renders the stale-base card instead.
- **Pending merges:** a hold-to-merge marks `grom:prMergePending` (10-min TTL) so the PR renders as "Merging…" with disabled merge/close controls until the background task settles. Bulk merges derive per-PR states from `S.tasksCache`: current item reads `Merging…`, unsettled `queued`, settled `done` items `merged` (unless auto-queued). See [SCM hosts](/config/scm-hosts) for merge-when-green.

## Next

- [Approvals](/config/approvals)
- [SCM hosts](/config/scm-hosts)
- [Troubleshooting](/guide/troubleshooting)
