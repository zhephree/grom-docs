---
title: Scan
description: Automated code review categories, schedules, severity floors, verifier, limits, and promotion.
---

# Scan

Scan runs an AI agent over a repo looking for specific classes of problems, then stages findings as scan bugs you can promote, dismiss, or fix. Find the global settings in **Config → Scanning** (categories, daemon, limits, keep-promoted) and the agent/model/verifier settings in **Config → Automation → Scan & verify**.

It's off by default. Turn it on globally or per repo:

```json
{
  "scan": { "enabled": true, "agent": "opencode" }
}
```

## Categories

```json
{
  "scan": {
    "categories": {
      "dead-code": { "enabled": true, "schedule": "full-only" },
      "security": { "enabled": true, "schedule": "diff-and-full", "action": "issue" }
    }
  }
}
```

| Category | What it looks for | Default schedule | Default action | Default on | Default min confidence |
|---|---|---|---|---|---|
| `doc-drift` | Docs that no longer match the code | `diff-and-full` | `pr` | yes | `medium` |
| `dead-code` | Unused functions, classes, selectors, stylesheets | `full-only` | `pr` | yes | `high` |
| `security` | Injection, secrets, unsafe patterns | `diff-and-full` | `issue` | yes | `high` |
| `a11y` | Accessibility problems | `full-only` | `issue` | yes | `medium` |
| `defects` | Logic bugs (LLM, opt-in) | `off` | `issue` | no | `high` |

Schedules:

| Value | Runs when |
|---|---|
| `diff-only` | On changed files |
| `full-only` | On the full repo |
| `diff-and-full` | Both |
| `off` | Never |

`action` controls what happens to findings:

- `pr` — finding is eligible for auto-PR (the daemon opens PRs directly, gated by risk/confidence/severity and the per-repo UTC daily/per-tick PR limits).
- `issue` — staged as a finding you review and promote to the tracker (or fix) in the queue.

Per-repo scan overrides live on Config → Repos → Scan.

## Severity and confidence floors

Findings can carry `critical` / `high` / `medium` / `low` / `info`. Each category accepts a floor:

```json
{
  "scan": {
    "categories": {
      "security": { "minSeverity": "high", "minConfidence": "high" }
    }
  }
}
```

- `minSeverity` drops findings below the floor before they're staged.
- `minConfidence` accepts `high` / `medium` / `low` for categories that score confidence.
- `null` means no floor. A per-repo `minSeverity: null` clears an inherited global floor.

Floors are enforced at staging, on auto-PR eligibility, on promotion, in dashboard rows, and in `grom bug list --where scan`.

## The verifier

Scan candidates go through a verifier that answers whether the finding holds up. Jev is a System One model, not a generative one. Pick one:

| Setup | Config | Env |
|---|---|---|
| Typesafe direct | `verifierModel: "jev-latest"` | `TYPESAFE_API_KEY` (or `JEV_API_KEY`) |
| OpenCode gateway | `verifierModel: "jev-1.13"` (or `jev-1.13-free`) | `OPENCODE_API_KEY` |
| Any gateway | `verifierModel: "typesafe/jev-1.13"` + `verifierEndpoint` + `verifierApiKeyEnv` | whatever `verifierApiKeyEnv` names |

Custom gateway example:

```json
{
  "scan": {
    "verifierEndpoint": "https://openrouter.ai/api/alpha/decisions",
    "verifierApiKeyEnv": "OPENROUTER_API_KEY",
    "verifierModel": "typesafe/jev-1.13"
  }
}
```

`verifierBatch` batches questions per run (`true`: batch 5; `false`: per-candidate). A non-Jev model (`anthropic/claude-haiku-4.5`, say) is allowed; Grom falls back to `opencode run` with a JSON prompt. `scan.model` and `scan.verifierModel` also accept `apple-fm` (local Apple Foundation Model on macOS 26+); see [Agents and autofix](/config/agents).

If the verifier is unavailable, findings fall through to `scan.model` rather than disappearing.

## Daemon

```json
{
  "scan": {
    "daemon": { "intervalMinutes": 60, "chunkSize": 50 }
  }
}
```

The daemon runs inside the `grom serve` process, checking every 30s and respecting `intervalMinutes`, in chunks of `chunkSize` files. Active scans show up in tasks but can't be killed from the task bar — a daemon tick's process is the server itself.

## Limits, ignores, promotion

| Key | Default | Meaning |
|---|---|---|
| `maxFindingsPerScan` | `5` | Cap per category run (max findings routed per tick) |
| `scan.limits.maxPRsPerDay` | `3` | Auto-PR daily cap per repo (UTC counter in `scan/<repo>/pr-state.json`) |
| `scan.limits.maxPRsPerTick` | `2` | Auto-PR cap per tick |
| `ignorePatterns` | `[]` | Globs to skip (per-repo scan overrides add to this list) |
| `keepPromoted` | `false` | Keep promoted findings in the queue after promotion |

Promoting turns a finding into an issue on the repo's configured tracker (GitHub/GitLab/Forgejo/grom; Detail repos target their SCM; Bitbucket falls back to the local grom store). Promoted issues carry a `scan:<category>` label plus a priority (`priority:high|medium|low` from severity/risk/confidence; security is P1 and gets `security` too). The queue row shows the source `status:*`/priority, and promoted rows show a green `→ #N` link to the created issue.

Promoted findings retire when a **merged** PR heads `fix/<promotedIssueId>` or closes-links the promoted issue. Closed-unmerged PRs don't count — the issue stays open. Turn `keepPromoted` on to keep promoted findings visible in the queue.

## Where findings live

```
~/.cache/grom/scan/<owner__repo>/
├─ findings.json
├─ history.json
└─ daemon.json
```

Fingerprints are canonical (`category::file::normalized-summary`), so re-runs dedupe instead of piling up duplicates. Evidence wording lives in a separate evidence hash.

## Commands

```sh
grom scan                          # run enabled categories
grom scan --repo <owner/repo>      # one repo
grom scan --category security      # one category
grom scan --full                   # force a full run
grom scan --dry-run
grom scan promote <id> [--to <provider>]   # turn a finding into a real issue
grom scan dismiss <id> --reason "false positive"
grom scan history --repo <owner/repo>
```

Dashboard findings show in the repo's queue anchored to the scan source, with promote/dismiss actions and `grom bug list --where scan`.

## Next

- [Agents and autofix](/config/agents)
- [Bug sources](/config/bug-sources)
- [Repos](/config/repos)
