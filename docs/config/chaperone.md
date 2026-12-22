---
title: PR chaperone
description: Opt-in PR watch loop that fixes conflicts, failing checks, and review feedback up to a round limit.
---

# PR chaperone

The PR chaperone watches an open PR and tries to clear blockers automatically. It's off by default — turn it on globally or per repo:

```json
{
  "defaults": {
    "chaperone": {
      "enabled": false,
      "maxRounds": 3,
      "flakyChecks": ["*flaky*"]
    }
  },
  "repos": {
    "myco/api": {
      "chaperone": { "enabled": true, "maxRounds": 5 }
    }
  }
}
```

| Key | Values | Default |
|---|---|---|
| `enabled` | boolean | `false` |
| `maxRounds` | integer 1–10 | `3` |
| `flakyChecks` | array of check-name patterns (`*` wildcard, case-insensitive substring) | `[]` |

Per-repo config merges key by key over `defaults.chaperone`. Config → Automation → Policy & defaults and the per-repo Automation tab expose the same controls; max rounds and flaky checks disable with a note when the chaperone resolves off.

## Starting and stopping

```sh
grom chaperone <repo> <pr> [--max-rounds N] [--json]
grom chaperone stop <repo> <pr>
```

Or from the API/dashboard: `POST /api/chaperone {repo, pr, maxRounds?}` (202, or 200 when one is already running for that PR), `POST /api/chaperone/stop {repo, pr|taskId}`. The PR rail shows **Start chaperone** / **Stop** and the current chaperone state (active, rounds, `needs-human` reason), read from the task cache.

A sweep (throttled, kicked from overview/tasks) starts chaperones for open overview PRs in `chaperone.enabled` repos when they have blockers, skipping PRs that already have an active or already-completed task with the same signature.

## What a round does

Each round polls the PR (`pollOnce` via the repo's SCM provider), lists reviews, and lists comments, then classifies the next blocker:

1. **Merge conflict** → starts the conflict autofix job and waits for it to settle.
2. **Failing checks** → starts the checks autofix job and waits for it to settle.
3. **Review feedback** — `reviewDecision` requesting changes, a review with `CHANGES_REQUESTED`, or human comments (comments written by Grom/agents, matched by the `Posted automatically by grom` footer, are filtered out; handled comment ids live in the task payload) → runs a one-shot chaperone agent.

The chaperone agent runs in an isolated detached worktree (`chaperone-<pr>`) at `origin/<headRef>` — never resetting a branch checked out in your main checkout — and pushes back to `HEAD:<headRef>`. It gets an ephemeral agent session and the repo's `.grom/ship.md` conventions are injected into the prompt.

Before spending a round or spawning an agent, `chaperone.flakyChecks` matches failing check names; each matched check is rerun once per task (`flakyRetried` in the payload) via the provider's recheck seam.

## Outcomes

Stored in the task record (`chaperone` task type in `TASK_TYPES`):

- **`done`** — PR is ready/merged/closed. Ready notifies.
- **`needs-human`** with a `reason` — round cap (`maxRounds`) reached, a review was addressed and re-review is pending, repeated poll failures, or timeout. The task bar renders needs-human rows with the reason; the rail shows the state.
- The blocking autofix jobs settle before the next poll; rounds count against `maxRounds`.

PRs with the chaperone paired with an autofix adapter for the same `repo#pr` are excluded from the floating task bar (they still appear in Config → Tasks, the rail active count, and status toasts).

## Next

- [Agents and autofix](/config/agents)
- [Autonomy](/config/autonomy)
- [Approvals](/config/approvals)
- [PR safety](/config/pr-safety)
