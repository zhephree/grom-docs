---
title: Bug sources
description: Pick where bugs come from per repo, configure Monday.com boards, and merge extra sources into the queue.
---

# Bug sources

`bugs` decides where a repo's issues come from. It's set in `defaults` and overridden per repo.

```json
{
  "defaults": { "bugs": "github" },
  "repos": {
    "myco/jira-repo": { "bugs": "detail" },
    "myco/local-repo": { "bugs": "grom" },
    "myco/monday-repo": { "bugs": "monday", "monday": { "boardId": "1234567890" } }
  }
}
```

## Values

| Value | Source | Requires |
|---|---|---|
| `github` | Issues via `gh issue list` | `gh`, authenticated |
| `gitlab` | Issues via `glab issue list` | `glab`, authenticated |
| `forgejo` | Issues via the Forgejo REST API | `FORGEJO_TOKEN` (or `GITEA_TOKEN`) |
| `detail` | Bugs via the `detail` CLI | `detail` on `PATH` |
| `grom` | Local issues stored in `~/.local/share/grom/issues/` | nothing |
| `monday` | Items on a Monday.com board via GraphQL API | `monday.boardId` per repo + `MONDAY_API_TOKEN` (or `MONDAY_TOKEN`) |

The `bugs` config value is one of `github`, `gitlab`, `forgejo`, `detail`, `grom`, or `monday`. Scan findings are a separate source surfaced in the queue and via `grom bug list --where scan`; they aren't a `bugs` value.

The default is `github`, because that's the one that works with nothing but `gh`. A new install with an authenticated `gh` produces a queue immediately. `defaults.bugs` cannot be `monday` — the board is per repo.

## Monday.com boards

Monday is API-only; there's no CLI to install. Set `repos["owner/repo"].bugs = "monday"`, point at a board, and put the token in the environment:

```json
{
  "repos": {
    "acme/web": {
      "bugs": "monday",
      "monday": {
        "boardId": "1234567890",
        "groupId": "topics",
        "statusColumnId": "status",
        "priorityColumnId": "priority",
        "statusLabels": {
          "in_progress": "Working on it",
          "blocked": "Blocked",
          "in_review": "In review",
          "resolved": "Done",
          "dismissed": "Cancelled"
        }
      }
    }
  }
}
```

| Field | Notes |
|---|---|
| `boardId` | required; string or number |
| `groupId` | optional; places items created by `grom bug create` in that group |
| `statusColumnId` | optional; defaults to `status` |
| `priorityColumnId` | optional; column read for priority labels |
| `statusLabels` | optional map of grom status → Monday status label. Defaults: `in_progress` → `Working on it`, `blocked` → `Blocked`, `in_review` → `In review`, `resolved` → `Done`, `dismissed` → `Cancelled`; `open` maps to no status change |

Behavior:

- Items are listed with cursor pagination (`items_page` / `next_items_page`); item descriptions are read from Monday's description blocks.
- Status mapping checks your configured `statusLabels` first, then common labels (Done, Stuck, Blocked) and Monday's `is_done` flag.
- IDs are `monday-<itemId>`, keyed-id tag `MO` (see [Issue keys](/config/issue-keys)).
- Close/reopen writes the mapped status label (creating missing labels when needed). It never archives items.
- Comments post as Monday updates; creating an issue runs `create_item` and sets the description.
- Agent claim markers use grom's local overlay; Monday's status column stays authoritative for status.
- Missing token → `MONDAY_TOKEN_MISSING`; missing board → `MONDAY_NOT_CONFIGURED` (or `MONDAY_BOARD_NOT_FOUND` from the API). `grom doctor` reports the board/token state.
- API requests pin `API-Version: 2026-10` against `https://api.monday.com/v2`.

## Mixing sources

Two booleans pull in issues the primary source wouldn't show:

| Key | Default | Effect |
|---|---|---|
| `includeScmIssues` | `false` | Also list issues from the SCM host when `bugs` is something else — e.g. `bugs: detail` plus GitHub issues users file directly |
| `includeGromIssues` | `true` | Always union local `grom` issues, unless `bugs` is already `grom` |

Both accept a per-repo override. Mirrors are suppressed: if a Detail bug is already linked to a GitHub issue, the GitHub copy doesn't show twice.

```json
{
  "repos": {
    "myco/jira-repo": {
      "bugs": "detail",
      "scm": "github",
      "includeScmIssues": true
    }
  }
}
```

## Priority

Priority comes from labels on GitHub/GitLab/Forgejo issues (and the configured priority column on Monday). The built-in mapping:

| Label matches | Priority |
|---|---|
| `p0`, `critical`, `high`, `priority:high` | P1 |
| `p1`, `medium`, `priority:medium` | P2 |
| `p2`, `low`, `priority:low` | P3 |

Override per repo with `priorityLabels`. The map replaces the built-in one entirely, so include everything you want:

```json
{
  "repos": {
    "myco/api": {
      "priorityLabels": { "p0": "P1", "p1": "P2", "p2": "P3" }
    }
  }
}
```

Anything unmatched sorts below P3. Detail bugs carry their own priority field. Local grom issues default to `priority: auto` and infer a tier from title/body wording (crash/security → P1, errors/regressions → P2, typo/docs → P3, P2 fallback) unless labels say otherwise.

## Issue IDs

Every bug gets an ID prefixed by its source:

| Source | Shape | Example |
|---|---|---|
| GitHub | `gh-<n>` | `gh-42` |
| GitLab | `gl-<n>` | `gl-42` |
| Forgejo | `forgejo-<n>` | `forgejo-42` |
| Monday | `monday-<itemId>` | `monday-123456789` |
| Detail | `bug_<id>` | `bug_abc123` |
| Local grom | `grom-<n>` | `grom-7` |
| Scan finding | `scan-<hash>` | `scan-dead-code-1a2b3c` |

Wherever a bare ID is accepted, you can use the repo-qualified form or a keyed form. See [Issue keys](/config/issue-keys).

## Statuses

Canonical states are `open`, `in_progress`, `blocked`, `in_review`, `resolved`, `dismissed`, with free transitions in both directions.

- GitHub/GitLab/Forgejo active states ride as `status:*` labels; terminal states close the issue natively.
- Monday maps status labels via the configured board column (close/reopen writes the mapped label).
- Detail and grom issues store status directly.
- Scan findings keep their own open/dismissed semantics.
- Label-write failures fall back to a local overlay under `~/.local/share/grom/overlays/`; labels win when present, and terminal overlays remember `dismissed` across hosts that only have a single closed bucket.
- Marking an issue `in_progress` as an agent sets a claim marker (hosted trackers ride the `agent` label; grom issues/overlay persist the flag). It clears on any exit from `in_progress`.

### Issue sync (reserved)

`issueSync` (`mode: local|sidecar|in-repo`, `repo`, `intervalMinutes`) is reserved for team sync. In this version only `local` is implemented; `sidecar` and `in-repo` require a sync repo that isn't wired yet.

## Local grom issues

`bugs: "grom"` (or `includeGromIssues`) uses a file-per-issue store:

```
~/.local/share/grom/issues/<owner__repo>/grom-*.json
```

This is for things that don't have a ticket yet. You can promote one to a real tracker later:

```sh
grom bug promote <repo> <id>              # to the repo's tracker
grom bug create <repo> --title "..." --also-create-on-tracker
```

## Next

- [SCM hosts](/config/scm-hosts) — where PRs come from
- [Issue keys](/config/issue-keys) — referencing bugs unambiguously
- [Scan](/config/scan) — the `scan` bug source
