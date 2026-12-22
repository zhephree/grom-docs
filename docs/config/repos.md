---
title: Repos
description: The Config → Repos list and the four per-repo tabs (Overview, Deploy, Automation, Scan).
---

# Repos

**Config → Repos** manages your tracked repos and their per-repo overrides. The list unions repos from the overview with configured `repos[...]` entries, shows configured vs discovered counts, tags discovered rows, notes missing checkout paths, and includes a search filter with one-click clear. Selecting a row opens a repo detail view.

Repo detail is one draft split across four tabs. Switching tabs keeps your unsaved edits and doesn't re-prompt; leaving the repo or config still goes through the normal unsaved-changes guard.

## Tabs

| Tab | What's there |
|---|---|
| **Overview** | Repo identity and routing: checkout `path`, issue `key`, `bugs` source, `scm` host, per-repo merge gate, priority labels, issue-source toggles, and links to configure source-specific fields |
| **Deploy** | Environment list (`+ Add environment`, rename/delete), the `Default` fallback target, per-env target type/fields, `auto` opt-in, `statusProbeGit` checkbox |
| **Automation** | Per-repo `agent`, model overrides, timeout, autonomy profile, chaperone settings, and the per-repo merge gate |
| **Scan** | Per-repo scan override matrix (`enabled`, `schedule`, `action`, `minConfidence`, `minSeverity`, verifier overrides per category) with inherited values folded into the first option |

Inherited values show a `Default: X` note and a **Reset to inherit** control; overriding a field writes it to `repos["owner/repo"]`. Monospace field labels can show config keys on demand (`Show config keys`), and each control has an accessible label.

## Fields

Common per-repo keys (all optional; omitted keys inherit from `defaults`):

- `path` — checkout path, tracked even outside `scanRoots`
- `key` — 2–5 uppercase alnum reference key (unique, no source tags); see [Issue keys](/config/issue-keys)
- `bugs` — bug source including `monday` (requires `monday.boardId` when Monday)
- `scm` — code host override
- `monday` — `boardId`, `groupId`, `statusColumnId`, `priorityColumnId`, `statusLabels`
- `merge` — strategy string or object (`strategy`, `blockOnChangesRequested`, `autoMergeRisk`)
- `autonomy` — `observe` / `assist` / `autopilot`
- `chaperone` — `{enabled, maxRounds, flakyChecks}`
- `environments`, `deploy`, `deployByEnv` — deploy targets and env list
- `agent`, `autofixModel`, `prGenerateModel`, `issueGenerateModel`, `autofixTimeout`
- `includeScmIssues`, `includeGromIssues`, `issueSync`
- `scan` — repo-level scan overrides, including `categories`
- `notify`, `sounds`, `priorityLabels`, `enabled`

Full shapes and defaults are in [Config keys](/reference/config-keys).

## Scanning overrides

The Scan tab's category matrix marks overridden cells and summarizes each row (`N overrides: …` / `Inherits global settings`). Rows collapse on narrower screens with a toggle; the footer links to global scan settings. The Repos list filters to repos with non-empty `repos[repo].scan` overrides when arriving from the scanning summary's override link.

## Validation and saving

Repo detail validates inline (priority label JSON, model ids with spaces, timeout durations, scan limits) and blocks Save until invalid fields are fixed. Errors that live on a hidden tab reveal and focus that tab. A sticky save bar handles Discard/Save, and saving merges the draft into the existing `repos[repo]` without dropping untouched keys (including stored `environments` and the Default deploy target).

## Next

- [Configuration overview](/config/overview) — defaults → repo precedence
- [Bug sources](/config/bug-sources)
- [Deploy](/config/deploy)
