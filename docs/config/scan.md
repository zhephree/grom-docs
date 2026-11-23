---
title: Scan
description: Automated code review categories, schedules, severity floors, and the verifier.
---

# Scan

Scan runs an AI agent over a repo looking for specific classes of problems, then stages findings as scan bugs you can promote, dismiss, or fix.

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

| Category | What it looks for | Default schedule | Default on |
|---|---|---|---|
| `doc-drift` | Docs that no longer match the code | `diff-and-full` | yes |
| `dead-code` | Unused functions, classes, selectors, stylesheets | `full-only` | yes |
| `security` | Injection, secrets, unsafe patterns | `diff-and-full` | yes |
| `a11y` | Accessibility problems | `full-only` | yes |
| `defects` | Logic bugs | `off` | no |

Schedules:

| Value | Runs when |
|---|---|
| `diff-only` | On changed files |
| `full-only` | On the full repo |
| `diff-and-full` | Both |
| `off` | Never |

`action` can stage the finding as an issue (`issue`) or leave it for review.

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
- `minConfidence` applies to categories that score confidence (`security`, `a11y`, `defects`).
- `null` means no floor. A per-repo `minSeverity: null` clears an inherited global floor.

Floors are enforced at staging, on auto-PR eligibility, on promotion, in dashboard rows, and in `grom bug list --where scan`.

## The verifier

Scan candidates go through a verifier that answers whether the finding holds up. Jev is a System One model, not a generative one. Pick one:

| Setup | Config | Env |
|---|---|---|
| Typesafe direct | `verifierModel: "jev-latest"` | `TYPESAFE_API_KEY` |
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

`verifierBatch` batches questions per run. A non-Jev model (`anthropic/claude-haiku-4.5`, say) is allowed; Grom falls back to `opencode run` with a JSON prompt.

If the verifier is unavailable, findings fall through to `scan.model` rather than disappearing.

## Daemon

```json
{
  "scan": {
    "daemon": { "intervalMinutes": 60, "chunkSize": 50 }
  }
}
```

The daemon runs on the `grom serve` process on an interval, in chunks. Active scans show up as tasks but can't be killed from the task bar — a daemon tick's process is the server itself.

## Limits and ignores

| Key | Default | Meaning |
|---|---|---|
| `maxFindingsPerScan` | `5` | Cap per category run |
| `ignorePatterns` | `[]` | Globs to skip |

## Where findings live

```
~/.cache/grom/scan/<owner__repo>/
├─ findings.json
├─ history.json
└─ daemon.json
```

Fingerprints are canonical (`category::file::normalized-summary`), so re-runs dedupe instead of piling up duplicates.

## Commands

```sh
grom scan                          # run enabled categories
grom scan --repo <owner/repo>      # one repo
grom scan --category security      # one category
grom scan --full                   # force a full run
grom scan --dry-run
grom scan promote <id>             # turn a finding into a real issue
grom scan dismiss <id> --reason "false positive"
grom scan history --repo <owner/repo>
```

Dashboard findings show under the repo's scan view, with the same promote/dismiss actions.

## Next

- [Agents and autofix](/config/agents)
- [Bug sources](/config/bug-sources)
