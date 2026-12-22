---
title: The dashboard
description: A tour of the Grom dashboard views, keyboard shortcuts, task bar, and config pages.
---

# The dashboard

`grom serve` serves a single-page dashboard from the same process. It's vanilla JS over a small JSON API — no build step, no CDN, and it works offline on loopback.

Default address: [http://127.0.0.1:4747](http://127.0.0.1:4747).

![Grom dashboard queue view](/dashboard-queue.png)

## Views

| View | Route | What's there |
|---|---|---|
| Queue | `/` | The cross-repo list of bugs and PRs, filtered and sorted by priority |
| Repos | `/repos` | Every tracked repo with bug and PR counts |
| Repo | `/repos/<owner/repo>` | One repo: its queue, branches, deploy state, scan findings, create-PR banner |
| PRs | `/prs` | Open PRs across repos, with check status, merge state, and stacked-PR chips |
| PR detail | `/prs/<owner/repo>/<n>` | Diff, checks, timeline, merge/close/review actions, deployment rail, approvals/chaperone controls |
| Bug detail | `/bugs/<id>` | Body, comments, status, linked PR, autofix and close actions |
| File | `/repos/<owner/repo>/file?path=…&line=…` | Read-only source view for `path:line` links |
| Tasks | `/tasks` | Searchable background-job ledger: running, needs attention, finished |
| Config | `/config/<section>` | Discovery, Repos, Automation, Scanning, Notifications, Network, Appearance, Shell log, Cleanup, Raw JSON |

Filters, sort order, and the focused repo live in the URL, so views are deep-linkable and browser Back returns through config steps.

## Keyboard

| Shortcut | Action |
|---|---|
| `Cmd/Ctrl + K` | Command palette (jump to repos, views, actions) |
| `Ctrl + Shift + P` | Same palette — for Windows/Linux where `Ctrl+K` is claimed |
| `Esc` | Close the palette or the open modal |

## Rename, focus, and stacked PRs

The global repo selector narrows the queue to one repo (`?repo=…`). PR rows and the PR detail header show stacked relationships (`child of #N`, `parent of #N`) derived from open PR head/base branches, with clickable chips to jump between siblings. Merging a stacked parent with branch deletion asks for confirmation when child PRs are still open.

## Task bar and tasks ledger

Anything slow — a bulk merge, a close, an autofix, a PR watch, a scan — becomes a background task. Shows up in the floating task bar and in the `/tasks` ledger:

- **Running** rows show progress and a Kill button for owned tasks.
- **Needs attention** rows cover tasks that stopped for a human (for example `needs-human` from the chaperone).
- **Finished** rows show outcome chips, warnings/errors, and can be opened (log, PR/bug link). Dismissing supports Undo, and `Clear finished` removes settled rows after confirmation.

Task logs live in `~/.cache/grom/tasks/<uuid>/`; `grom jobs` and `grom logs <id>` read the same state. Scans run inside the server process and show up as tasks once active, but can't be killed from the task bar.

## Notifications and toasts

Two surfaces share one card style:

- **Toasts** (bottom) report transient results: merges, closes, arrivals/departures from auto-refresh, copy/action feedback. Action toasts hold on hover/focus; plain ones auto-dismiss.
- **Action needed** (also bottom) persists human-action blockers such as a missing model or rejected provider credentials. Each card links to the task/settings and offers Resolve / Dismiss. It survives reloads (`~/.cache/grom/notifications.json`).

The stack stays clear of the task bar and the sticky config save bar. Toasts never cover the save buttons.

## Auto-refresh

The open dashboard polls every 60s and patches rows in place instead of re-painting the screen. A detail view raises a stale banner only when live data changed underneath it; a failed auto tick paints a load-failure state until a successful tick repaints. Refresh in the topbar forces a fresh server build (`?fresh=1`).

## Create PR banner and modal

A repo/PR view shows an unpushed or ahead branch banner when it can become a PR. The modal has branch pickers (base/head), a push button for local-only heads, a **Generate** button that drafts the title/body with your configured model (and templates/instructions), and draft/PR creation. The same flow exists in the CLI as `grom pr create`.

## Diff viewer

PR and file views render diffs with locked gutter line numbers. Long lines wrap by default; the Diff header has a wrap toggle that persists per browser.

## Config

`Config` mirrors the config file sections: **Discovery** (scan roots, hosts, sourcing defaults), **Repos** (per-repo tabs: Overview, Deploy, Automation, Scan), **Automation** (tabs: Autofix, Policy & defaults, Templates, Scan & verify), **Scanning**, **Notifications**, **Network** (Connection, Authentication, MCP server, Server restart), **Appearance**, **Shell log**, **Cleanup**, and **Raw JSON**.

Every form page tracks unsaved changes with a sticky save bar, shows config keys on demand, validates inline, and links into an inline-diff confirmation for whole-config edits in Raw JSON. See the config pages under [Configuration](/config/overview).

## Auth

On loopback with no proxy headers, the dashboard is open — that's the local case. Set `serve.token` or `GROM_TOKEN` before exposing it. See [Security](/config/security).

## Next

- [Troubleshooting](/guide/troubleshooting)
- [CLI reference](/reference/cli)
