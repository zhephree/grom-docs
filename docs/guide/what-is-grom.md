---
title: What is Grom?
description: Grom is one queue for bugs, PRs, merges, and deploys across all your local repos.
---

# What is Grom?

I got tired of checking five places to answer one question: *what needs attention?*

Grom puts that in one queue. It joins a bug source, a code host, your local checkouts, and your deploy into a single view, then tells you what's next. The whole product is the pipeline:

```
bug → worktree → fix → PR → merge → deploy → close
```

`grom next` prints the next step. `grom serve` opens a dashboard with the same queue. Most days that's all you need.

## The join

Grom doesn't own your bugs or your code. It reads from systems you already use:

| Input | What Grom does with it |
|---|---|
| **Bug source** | `detail`, `github`, `gitlab`, `forgejo`, `monday` boards, the local `grom` store, or `scan` findings |
| **SCM host** | `github`, `gitlab`, `bitbucket`, `forgejo` — for PRs and merges |
| **Local checkouts** | Scans `scanRoots` for `.git` dirs and matches them to `owner/repo` |
| **Deploy** | Per-repo probes across one or more environments: `ssh-pull`, `docker`, `script`, or none |

It matches those repos to the checkouts on disk, builds an overview, and caches it in `~/.cache/grom/overview.json` so the dashboard paints fast.

## Supported combinations

Bug source and SCM host are set per repo, so you can mix them. Defaults are `bugs=github` and `scm=github`, which means a new install works with just `gh`.

| bug source | scm | how it finds bugs | PR/MR | link convention |
|---|---|---|---|---|
| `detail` | `github` | `detail bugs list` | `gh pr` | `bug_xxx` in PR body + `Closes #123` |
| `github` | `github` | `gh issue list` | `gh pr` | `gh-123` in branch or PR body |
| `gitlab` | `gitlab` | `glab issue list` | `glab mr` | `gl-123` |
| `github` | `gitlab` | `glab issue list` | `glab mr` | host inferred from the remote |
| `github` | `bitbucket` | `gh issue list` | `bkt pr` | same |
| `forgejo` | `forgejo` | Forgejo `/api/v1/.../issues` via `FORGEJO_TOKEN` | Forgejo merge API | `forgejo-123` |
| `monday` | any | Monday.com board via `MONDAY_API_TOKEN` | host's PR/MR | `monday-<itemId>` or keyed `MO` |

Set globally in `defaults`, override per repo under `repos["owner/repo"]`. Monday needs a per-repo `monday.boardId`, so it can't be the global default. See [Bug sources](/config/bug-sources) and [SCM hosts](/config/scm-hosts).

## What Grom is not

- **Not a tracker.** It reads your bugs; it doesn't replace the tracker of record. The local `grom` store exists for things that have no ticket yet.
- **Not CI.** It reads check status and merge gates from your host; it doesn't run your tests.
- **Not a deploy system.** Deploy is a thin per-repo probe plus an optional command. Your pipeline stays yours.

## Pre-release status

Grom is pre-release. No compatibility guarantees yet. Config keys, cache formats, and APIs can change. If something breaks after an upgrade, check [Troubleshooting](/guide/troubleshooting) and the `config.json.bak` file.

## Next

- [Requirements](/guide/requirements) — what has to be on the machine
- [Install](/guide/install) — install the CLI
- [First run](/guide/first-run) — config, discovery, first queue
