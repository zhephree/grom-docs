---
title: The dashboard
description: A tour of the Grom dashboard views, keyboard shortcuts, and task bar.
---

# The dashboard

`grom serve` serves a single-page dashboard from the same process. It's vanilla JS over a small JSON API — no build step, no CDN, and it works offline on loopback.

Default address: [http://127.0.0.1:4747](http://127.0.0.1:4747).

## Views

| View | Route | What's there |
|---|---|---|
| Queue | `/queue` | The cross-repo list of bugs and PRs, filtered and sorted by priority |
| Repos | `/repos` | Every tracked repo with bug and PR counts |
| Repo | `/repo/...` | One repo: its queue, branches, deploy state, scan findings |
| PRs | `/prs` | Open PRs across repos, with check status and merge state |
| PR detail | `/pr/...` | Diff, checks, timeline, merge/close/review actions |
| Bug detail | `/bug/...` | Body, comments, status, linked PR, autofix and close actions |
| File | `/file/...` | Read-only source view for `path:line` links |
| Tasks | `/tasks` | Background jobs: merges, closes, autofixes, watches |
| Config | `/config` | Editable settings, per-repo overrides, diagnostics, shell log |

## Keyboard

| Shortcut | Action |
|---|---|
| `Cmd/Ctrl + K` | Command palette (jump to repos, views, actions) |
| `Ctrl + Shift + P` | Same palette — for Windows/Linux where `Ctrl+K` is claimed |
| `Esc` | Close the palette or the open modal |

## Task bar

Anything slow — a bulk merge, a close, an autofix, a PR watch — becomes a background task. The floating task bar shows progress and a Kill button for owned tasks. Tasks write logs to `~/.cache/grom/tasks/<uuid>/`, which is also what `grom jobs` and `grom logs <id>` read.

You can leave the dashboard; the server runs the task in a detached process.

## Diff viewer

PR and file views render diffs with locked gutter line numbers. Long lines wrap by default; the Diff header has a wrap toggle that persists per browser.

## Appearance

The Config page has an Appearance card: theme (`light` / `dark` / `system`), priority palette (`classic` / `violet` / `ocean` / `ember`), whether the queue strip shows on every page, and optional sounds. All of it is stored in config and per-browser `localStorage`. See [UI and sounds](/config/ui).

## Auth

On loopback with no proxy headers, the dashboard is open — that's the local case. Set `serve.token` or `GROM_TOKEN` before exposing it. See [Security](/config/security).

## Next

- [Troubleshooting](/guide/troubleshooting)
- [CLI reference](/reference/cli)
