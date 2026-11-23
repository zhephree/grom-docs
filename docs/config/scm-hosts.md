---
title: SCM hosts
description: Map git hosts to GitHub, GitLab, Bitbucket, or Forgejo, and configure merge behavior.
---

# SCM hosts

`scm` decides where pull requests come from and where merges go. Like `bugs`, it's a default with per-repo overrides.

```json
{
  "defaults": { "scm": "github" },
  "repos": {
    "myco/forgejo-app": { "scm": "forgejo" }
  }
}
```

## Values

| Value | CLI / API | Merge support |
|---|---|---|
| `github` | `gh` | merge, close, review, auto-merge when checks pass |
| `gitlab` | `glab` | merge, close, review, auto-merge when pipeline passes |
| `bitbucket` | `bb` | merge, close (shown as decline), review; **no per-PR auto-merge** |
| `forgejo` | REST + `FORGEJO_TOKEN` | merge, close, review, merge-when-checks-succeed |

Capabilities are normalized across providers, with the documented gaps. Bitbucket has no per-PR auto-merge flag — that's a branch setting there — so Grom reports it as unsupported rather than silently merging immediately.

## The `hosts` map

Self-hosted and enterprise hosts need a kind. Grom can't infer `git.myco.com` is Forgejo.

```json
{
  "hosts": {
    "ghe.myco.com": "github",
    "gitlab.myco.com": "gitlab",
    "codeberg.org": "forgejo",
    "git.myco.com": "forgejo"
  }
}
```

`gitea` is accepted as an alias and normalized to `forgejo`.

This map is used during discovery: a checkout whose remote host appears here gets that `scm` kind unless the repo overrides it.

## Merge behavior

Merge is configured globally and per repo as either a strategy string or an object:

```json
{
  "defaults": {
    "merge": {
      "strategy": "squash",
      "blockOnChangesRequested": false,
      "autoMergeRisk": "off"
    }
  },
  "repos": {
    "myco/api": { "merge": "rebase" }
  }
}
```

| Field | Values | Meaning |
|---|---|---|
| `strategy` | `squash` / `merge` / `rebase` | How the PR lands |
| `blockOnChangesRequested` | boolean, default `false` | Refuse to merge while a review requests changes. `--force` overrides |
| `autoMergeRisk` | `off` / `low` / `medium` / `high`, default `off` | Auto-merge scan PRs at or below this risk level |

`autoMergeRisk` applies to PRs produced by the scanner. `low` means low-risk only, `medium` adds medium, `high` covers everything. A merge queued for CI waits for green and cancels if checks fail.

Per-repo values win over `defaults.merge`. A plain string sets only the strategy.

## Commands

```sh
grom merge <repo> <pr[,pr2...]>     # merge now; keeps the branch unless --delete-branch
grom ship <repo> <pr>               # green gate → merge → close linked bugs → clean worktree
grom pr close <repo> <pr>           # close instead of merging
grom pr review <repo> <pr> --approve|--request-changes|--comment -m "..."
```

`ship --deploy` also runs the repo's deploy. Without it, `ship` only prints the deploy hint.

## PR creation

PR creation lives in the dashboard, not the CLI, because it needs branch state and a title/body draft:

1. Open the repo or PRs view.
2. Choose head and base branches.
3. Optionally hit **Generate** to draft the title and body with your configured agent.
4. Create.

The branch picker flags local-only branches and offers to push them first. Unpushed heads are rejected server-side too, so you can't hand GitHub a ref it has never seen.

## Next

- [Deploy](/config/deploy) — what happens after merge
- [CLI reference](/reference/cli)
