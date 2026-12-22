---
title: SCM hosts
description: Map git hosts to GitHub, GitLab, Bitbucket, or Forgejo, and configure merge and PR behavior.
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

| Value | CLI / API | Capabilities |
|---|---|---|
| `github` | `gh` | list/get/merge/close/reopen/review, auto-merge when checks pass, comment, diff, files, branches |
| `gitlab` | `glab` | list/get/merge/close/review, auto-merge when pipeline passes, comment, diff, files, branches |
| `bitbucket` | `bkt` | list/get/merge, close (shown as decline), review, comment, diff, files, branches; **no per-PR auto-merge** |
| `forgejo` | REST + `FORGEJO_TOKEN` | list/get/merge/close/reopen/review, merge-when-checks-succeed, comment, diff, files, branches |

Bitbucket is `bkt`-only: install [`bkt`](https://github.com/avivsinai/bitbucket-cli) (`brew install bitbucket-cli`), run `bkt auth login` / `bkt context create` once. There is no `bb` CLI and no REST fallback. Bitbucket has no per-PR auto-merge flag — it's a branch setting there — so Grom reports auto-merge as unsupported rather than silently merging immediately.

Capabilities are normalized across providers, with documented gaps (e.g. reviews on GitLab/Bitbucket return approved entries only; Forgejo maps request-changes). `scm` provider methods cover list, get, create, merge, close, reopen, review, comment, diff, changed files, branches.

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

`gitea` is accepted as an alias and normalized to `forgejo`. Config → Discovery edits host overrides in a row table.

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
| `autoMergeRisk` | `off` / `low` / `medium` / `high`, default `off` | Auto-merge scan/autofix PRs at or below this risk threshold |

`autoMergeRisk` applies to PRs produced by the scanner (and the autonomy chain; see [Autonomy](/config/autonomy)). `low` means low risk only, `medium` adds medium, `high` covers everything. A merge queued for CI waits for green and cancels if checks fail. Conflicts always skip auto-merge. Per-repo `merge` applies key by key over `defaults.merge`; a plain string sets only the strategy. Config → Repos gives each repo a tri-state inherit/on/off merge gate.

Separate from the merge strategy, a merge can also be refused by:

- the green gate (checks not passing),
- an approval policy (`.grom/approvals.json` — see [Approvals](/config/approvals)),
- the stale-base guard (branch reverts target work — see [PR safety](/config/pr-safety)),
- deleting a parent branch of open stacked PRs (see [PR safety](/config/pr-safety)).

## Merge-when-green

On GitHub, GitLab, and Forgejo the merge modal and PR rail offer **merge when checks pass** when checks are pending. The rail then shows a waiting state with **Cancel**, backed by the provider's native auto-merge cancel API. Bitbucket shows a note saying it's unsupported (immediate merge only when green). See [PR lifecycle commands](/reference/cli) for `grom merge` / `grom ship` flags.

## PR creation

PR creation lives in both the dashboard and the CLI:

```sh
grom pr create [<repo>] [--head <branch>] [--base <branch>] --title "..." [--body "..."] [--draft] [--push] [--dry-run] [--yes] [--json]
```

- `<repo>` defaults to the current checkout's repo when omitted; `--head` defaults to the current branch; `--base` defaults to the repo's default branch.
- The head branch is validated against fresh branch data. A local-only head is rejected with a push hint; pass `--push` (or click the push button in the dashboard modal) to push first. A `NO_CHANGES` check prevents a PR when head isn't ahead of base.
- In the dashboard: repo/PR view banner or **New PR** → pick head/base → optionally **Generate** (drafts title/body using your configured model, templates, instructions, and repo conventions) → create. The modal optimistically marks the branch has-an-open-PR so a stale cache doesn't re-nudge.

Templates and extra instructions are described in [Templates and instructions](/config/templates).

## Commands

```sh
grom merge <repo> <pr[,pr2...]>     # merge now; --deploy runs deploy after, --delete-branch deletes the branch
grom ship <repo> <pr>               # green gate → merge → close linked bugs → clean worktree
grom pr create ...                  # create a PR from the CLI
grom pr close <repo> <pr>           # close/decline; --close-issue closes the linked bug
grom pr reopen <repo> <pr>
grom pr review <repo> <pr> --approve|--request-changes|--comment -m "..."
grom pr comment <repo> <pr> -m "..." [--agent <name>]
```

`ship --deploy` also runs the repo's deploy (all configured envs or `--env <env>`). Without it, `ship` only prints the deploy hint.

## Next

- [Deploy](/config/deploy) — what happens after merge
- [PR safety](/config/pr-safety)
- [Approvals](/config/approvals)
- [CLI reference](/reference/cli)
