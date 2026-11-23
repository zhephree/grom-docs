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

Use a qualified (`owner/repo#gh-42`) or keyed (`MYAP-gh-42`) reference when the bare ID is ambiguous. See [Issue keys](/config/issue-keys).

## 3. Get a worktree

```sh
grom worktree gh-42
```

Prints a path under the repo's worktree directory. Your main checkout stays untouched.

```sh
cd "$(grom worktree gh-42 --json | jq -r .path)"
```

## 4. Fix it

Either by hand in that worktree, or hand it to your agent:

```sh
grom autofix gh-42            # runs defaults.agent in a fresh worktree
grom autofix gh-42 --dry-run  # see the exact command first
```

Autofix streams to a task log; watch it in the dashboard or with:

```sh
grom jobs
grom logs <id> --tail
```

Kill a runaway file with `grom autofix kill gh-42`.

## 5. Commit and push

```sh
git add -A
git commit -m "fix: ..."
git push -u origin HEAD
```

If you want the PR body to close the bug, include the right keyword: `Closes #123` for GitHub, or the detail marker for Detail. Grom reads closing keywords from all four SCM providers and strips them when they appear inside code spans.

## 6. Open the PR

PR creation is dashboard-only, because it needs a live branch list and an optional generated draft:

1. `grom serve`
2. Repo view → **New PR**
3. Pick head and base. A local-only head offers a push button first.
4. Optionally **Generate** the title and body.
5. Create.

## 7. Watch the checks

```sh
grom watch owner/repo <pr>            # background, prints on completion
grom watch owner/repo <pr> --foreground
grom watch owner/repo <pr> --timeout 30m
```

## 8. Close the loop

```sh
grom ship owner/repo <pr>
```

`ship` gates on green, merges with your configured strategy, closes the bug and linked issues, prints the deploy hint, and cleans up the worktree. Add `--deploy` if you want the deploy to run rather than be suggested.

## Next

- [Ship a PR](/recipes/ship-a-pr)
- [Agents and autofix](/config/agents)
