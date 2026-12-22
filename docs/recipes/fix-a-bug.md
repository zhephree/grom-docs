---
title: Fix a bug end to end
description: From "what needs attention" to a merged PR, one command at a time.
---

# Fix a bug end to end

This is the loop Grom exists to shorten.

## 1. Find the next thing

```sh
grom next
```

Or list what's open:

```sh
grom bug list --repo owner/repo
grom bug list --repo all --json
```

## 2. Read the bug

```sh
grom bug show gh-42
```

Use a qualified (`owner/repo#gh-42`) or keyed (`MYAP-GH-42`) reference when the bare ID is ambiguous. See [Issue keys](/config/issue-keys). Other sources work the same way (`gl-42`, `forgejo-42`, `monday-42`, `grom-7`, `bug_abc123`).

## 3. Get a worktree

```sh
grom worktree gh-42
```

Prints a path under the repo's worktree directory, or resumes an existing worktree/branch for that bug. Your main checkout stays untouched.

```sh
cd "$(grom worktree gh-42 --json | jq -r .path)"
```

## 4. Fix it

Either by hand in that worktree, or hand it to your agent:

```sh
grom autofix gh-42                              # runs defaults.agent in a fresh worktree
grom autofix gh-42 --autonomy observe           # per-issue autonomy override
grom autofix gh-42 --dry-run                    # see the exact command first
```

Autofix runs as a task; watch it in the dashboard or with:

```sh
grom jobs
grom logs <id> --tail
```

Kill a runaway fix with `grom autofix kill gh-42`. To drain several bugs at once:

```sh
grom autofix --next 3 --repo owner/repo --concurrency 2
```

Autofix uses ephemeral agent sessions, so runs don't clutter your agent's session list. See [Agents and autofix](/config/agents), [Autonomy](/config/autonomy), and [PR chaperone](/config/chaperone) for automatic follow-up on PR blockers.

## 5. Commit and push

```sh
git add -A
git commit -m "fix: ..."
git push -u origin HEAD
```

If you want the PR body to close the bug, include the right keyword: `Closes #123` for GitHub, or the detail marker for Detail. Grom reads closing keywords from all four SCM providers and strips them when they appear inside code spans.

## 6. Open the PR

From the CLI:

```sh
grom pr create owner/repo --title "Fix the thing" --body "Closes #42" [--base main] [--draft] [--push] [--json]
```

`<repo>` defaults to the current checkout, head defaults to the current branch, base defaults to the repo's default branch. A local-only head is rejected unless you pass `--push` (which pushes it first). Or use the dashboard:

1. `grom serve`
2. Repo view or PRs view → **New PR** (or the create-PR banner on an ahead branch)
3. Pick head and base. A local-only head offers a push button first.
4. Optionally **Generate** the title and body — uses your configured model, templates, extra instructions, and repo conventions (AGENTS.md / CLAUDE.md / `.grom/ship.md`). See [Templates and instructions](/config/templates).
5. Create.

## 7. Watch the checks

```sh
grom watch owner/repo <pr>            # background, prints on completion
grom watch owner/repo <pr> --foreground
grom watch owner/repo <pr> --timeout 30m
```

If checks fail, the dashboard's PR rail can start a checks autofix; the [PR chaperone](/config/chaperone) can do conflicts/checks/review feedback automatically.

## 8. Close the loop

```sh
grom ship owner/repo <pr>
```

`ship` gates on green (plus approvals/stale-base guards), merges with your configured strategy, closes the bug and linked issues, prints the deploy hint, and cleans up the worktree. Add `--deploy` to run the deploy (`--env staging` to limit it) rather than be suggested.

## Next

- [Ship a PR](/recipes/ship-a-pr)
- [PR safety](/config/pr-safety)
- [Approvals](/config/approvals)
- [Agents and autofix](/config/agents)
