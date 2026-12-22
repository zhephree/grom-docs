---
title: Approvals
description: Path-scoped approval policy on the default branch, merge gates, and the separate approver agent.
---

# Approvals

Grom supports a path-scoped approval policy checked into the repo at `.grom/approvals.json` on the **default branch**. It is read from git (`git show <origin/HEAD|main|…>:.grom/approvals.json`), never from the PR branch; a missing file means "no policy". A malformed policy fails closed in both modes.

## Policy file

```json
{
  "mode": "shadow",
  "minSeats": 1,
  "rules": [
    {
      "name": "payments",
      "paths": ["src/payments/**", "migrations/"],
      "action": "approve",
      "seats": 2,
      "override": { "seats": 1, "when": "review-clean" }
    },
    {
      "name": "prod-config",
      "paths": ["deploy/production/**"],
      "action": "block"
    }
  ]
}
```

| Field | Values | Meaning |
|---|---|---|
| `mode` | `shadow` (default) \| `enforce` | Shadow records the decision; enforce gates merges |
| `minSeats` | integer 0–10, default `1` | Floor for required seats across rules; explicit `0` is a deliberate zero-seat bypass |
| `rules[].name` | string | Rule label shown in the certificate |
| `rules[].paths` | non-empty array of globs | Matches changed files; supports `**`, `*`, `?`, and trailing `/` as `/**` |
| `rules[].action` | `approve` \| `comment` \| `block` | Strictest matching rule wins (`block` > `comment` > `approve`, then more seats) |
| `rules[].seats` | integer, default `minSeats` | Required approvals; seats = distinct `APPROVED` reviewers plus the PR author (when known), floored by `minSeats` |
| `rules[].override` | `{seats, when: 'review-clean'}` | Optionally lowers a rule's seats when `review-clean` holds (a prior approver verdict `approve` on the same `prUpdatedAt`, or no `when`). Never raises above the rule |

Behavior:

- Every changed file must match a rule, otherwise the decision is `UNCOVERED` (fail-closed in enforce). An empty or unavailable file list is `NO_FILES`.
- `action: "block"` is a deliberate hard block: `ok` stays false even when seats are met, and `canApprove: false` keeps the approver agent from auto-approving. Only `force` overrides it.
- Missing policy → `NO_POLICY` (ok, no gate).
- Decisions are stored in state under `approvals[repo#pr]` and served on the PR view as `approvalDecision` (also copied onto overview open PRs). A stored decision is marked `stale` when the PR's `updatedAt` moved; stale decisions stop blocking the merge modal/rail title.
- The dashboard PR rail shows a card: mode, code, seats/signers, reason, approver verdict/summary/findings, `writeError`, warnings, and a **Run approval check** button (`POST /api/approvals/run`), patching the result into the overview immediately.
- `grom doctor` reports `.grom/approvals.json` state for explicit-path repos (mode, minSeats, rule count, parse errors, and a `minSeats 0` warning).

## Where the gate runs

`checkApprovals` is wired into the green gate and `attemptSingleMerge` (both `force` bypasses the gate) and into risk-based auto-merge (skips `approvals-required` / `approvals-blocked`). In shadow mode `checkApprovals` returns `{ok:true, shadow:true}` and records the decision; in enforce mode it returns `{ok:false, code:'APPROVALS_<CODE>', error}` (409) until the policy is satisfied. The stored PR rail title flips to `Blocked: approvals — <reason>` and the merge modal shows a note, while the Merge button stays clickable so an authoritative check can pass after a fresh approval.

## The approver agent

An optional separate agent reviews the PR and can submit an approval on your behalf. `lib/approver.mjs` runs a one-shot agent in a **fresh empty temp dir** (never the fixer's job/session or a checkout cwd) with its own ephemeral session.

Model resolution: `approverModel` → `prGenerateModel` → `autofixModel`. Accepts `apple-fm` (see [Agents and autofix](/config/agents)).

A deterministic pre-check skips when there's no policy, an invalid policy, a non-open PR, no checkout, blocked/comment-only rule, seats already met, or already approved; the agent only runs when `canApprove` is true and `seats + 1 >= requiredSeats`. It returns strict JSON `{verdict: approve|comment|block, summary, findings}`.

- **Shadow mode (default):** records the verdict and `wouldApprove`, never calls `reviewPR`.
- **Enforce mode:** calls `provider.reviewPR(repo, pr, {event:'APPROVE', body})` only when the verdict is `approve`. Other verdicts record only. A write failure records `APPROVER_WRITE_FAILED`.

Writes submit as the logged-in SCM user by default. Set `GROM_APPROVER_TOKEN` to a separate reviewer-account token to override (`GH_TOKEN` on GitHub, `GITLAB_TOKEN`/`GLAB_TOKEN` on GitLab, auth token on Forgejo; Bitbucket has no env-token mapping). GitHub rejects self-approval — when the token is unset and the write fails as your own PR, the stored error appends a hint.

```sh
grom approvals <repo> <pr> [--dry-run] [--json]   # --dry-run forces shadow and records nothing
```

Or `POST /api/approvals/run {repo, pr, shadow?}`. Stored decisions keep `approver`, `prUpdatedAt`, `warnings`, and feed `reviewClean` back into override evaluation when the prior verdict is `approve` on the same `view.updatedAt`.

## Next

- [PR safety](/config/pr-safety) — stale base, stacked PRs
- [SCM hosts](/config/scm-hosts) — merge configuration
- [Agents and autofix](/config/agents)
