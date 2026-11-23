---
title: Bug sources
description: Pick where bugs come from per repo, and how extra sources get merged into the queue.
---

# Bug sources

`bugs` decides where a repo's issues come from. It's set in `defaults` and overridden per repo.

```json
{
  "defaults": { "bugs": "github" },
  "repos": {
    "myco/jira-repo": { "bugs": "detail" },
    "myco/local-repo": { "bugs": "grom" }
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
| `scan` | Findings from the scanner | scan to have run |

The default is `github`, because that's the one that works with nothing but `gh`. A fresh clone with an authenticated `gh` produces a queue immediately.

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

Priority comes from labels on GitHub/GitLab/Forgejo issues. The built-in mapping:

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

Anything unmatched sorts below P3. Detail bugs and local grom issues carry their own priority field.

## Issue IDs

Every bug gets an ID prefixed by its source:

| Source | Shape | Example |
|---|---|---|
| GitHub | `gh-<n>` | `gh-42` |
| GitLab | `gl-<n>` | `gl-42` |
| Forgejo | `forgejo-<n>` | `forgejo-42` |
| Detail | `bug_<id>` | `bug_abc123` |
| Local grom | `grom-<n>` | `grom-7` |
| Scan finding | `scan-<hash>` | `scan-dead-code-1a2b3c` |

Wherever a bare ID is accepted, you can use the repo-qualified form or a keyed form. See [Issue keys](/config/issue-keys).

## Statuses

Canonical states are `open`, `in_progress`, `blocked`, `in_review`, `resolved`, `dismissed`, with free transitions in both directions.

- GitHub/GitLab/Forgejo active states ride as `status:*` labels; terminal states close the issue natively.
- Detail and grom issues store status directly.
- Scan findings keep their own open/dismissed semantics.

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
