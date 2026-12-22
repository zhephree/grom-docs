---
title: Autonomy
description: "How far an autofixed change goes on its own: observe, assist, or autopilot."
---

# Autonomy

`defaults.autonomy` (or per-repo `repos[repo].autonomy`) is the chain ceiling — it caps what can happen automatically after an autofix. `merge.autoMergeRisk` stays the risk filter that decides which PRs qualify.

```json
{
  "defaults": { "autonomy": "assist" },
  "repos": {
    "myco/api": { "autonomy": "autopilot" }
  }
}
```

## Profiles

| Profile | Merge | Close + cleanup | Deploy |
|---|---|---|---|
| `observe` | never (explicit hold) | no | no |
| `assist` (default) | green PRs at/below `autoMergeRisk` | yes | no |
| `autopilot` | same as `assist` | yes | batch, when the repo is quiet |

Resolution order for an autofix job: per-issue `job.autonomy` → repo → defaults → `assist`. `observe` holds auto-merge even when risk allows (`skipped: 'autonomy-observe'`).

The post-merge chain for auto-merged PRs is: close the linked bug → clean the worktree (skipped while a job holds it) → for `autopilot`, mark the repo pending deploy. Direct manual merges (`POST /api/merge`, `grom merge`, bulk routes) also close and clean but ignore autonomy: manual actions never auto-deploy.

Config → Automation → Policy & defaults edits global autonomy and chaperone settings; Config → Repos → Automation overrides per repo. The queue row's **Fix ▾** menu shows fixed profiles: Fix only (`observe`), Fix & ship (`assist`), Fix & deploy (`autopilot`); the repo/issue profile is the first entry.

## Batch autofix

`grom autofix --next [N]` drains candidates one-shot. It applies the dashboard filter shape (`prios`, `sources`, `statuses`, `labels`, `repos`, `search`, `secOnly`, `excludeSec`, `sort`), skips blocked or already-running bugs, and caps concurrency at **2 per repo** by default (`--concurrency 1-5` overrides).

In the dashboard, selecting rows and clicking **Autofix selected** resolves the selection into a background `batch-autofix` task whose runner drains the whole selection in order. Each loop re-checks `listJobs()` and sleeps 3s while all remaining items are at the concurrency cap, so a slot freeing starts the next bug even if the tab closes. Duplicate posts while a batch is active return `alreadyRunning`; Kill cancels the drain (agents already started keep running). Queue rows show `queued`, current, and done states for batch close/reopen/autofix tasks.

## Autopilot batch deploy

Autopilot only deploys targets that opted in with `"auto": true`:

```json
{
  "repos": {
    "myco/api": {
      "autonomy": "autopilot",
      "environments": ["staging", "production"],
      "deployByEnv": {
        "staging": { "type": "ssh-pull", "host": "deploy@staging.example.com", "dir": "/srv/app", "auto": true }
      }
    }
  }
}
```

When a merge lands under autopilot, Grom marks the repo pending (coalescing merges and envs) in `state.json`. `sweepDeployPending` runs opted-in targets only when the repo is quiet — no running merge, autofix, or deploy task — and clears the marker on success. Failures keep the marker and start a 5-minute cooldown (`lastAttemptAt`).

The sweep is kicked by the server (throttled 30s from overview/tasks polls) and task settle. Flush by hand with:

```sh
grom deploy --pending
```

or `POST /api/deploy {repo?, pending:true}`, or the task bar's **Deploy pending → Deploy now** row. `GET /api/deploy/pending` lists pending repos. See [Deploy](/config/deploy) for environment resolution.

## Next

- [Agents and autofix](/config/agents)
- [PR chaperone](/config/chaperone)
- [Deploy](/config/deploy)
