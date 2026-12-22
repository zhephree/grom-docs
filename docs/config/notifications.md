---
title: Notifications
description: Desktop notifications, shell/webhook/script channels, per-repo overrides, and persistent action-required blockers.
---

# Notifications

`notify` controls what Grom does when something happens — a new arrival, task completion, failure, or merge. Edit it in **Config → Notifications**, globally or per repo.

## Channels

`notify` accepts a string or an object:

| Value | Behavior |
|---|---|
| `"auto"` (default) | Platform notifier: macOS `osascript` (with `terminal-notifier` when available for click-through URLs), Linux `notify-send`, otherwise silently no-op |
| `"off"` (or `null`) | No notifications |
| `{ "type": "command", "cmd": "..." }` | Runs `cmd` through `bash -c` with placeholders expanded — see the security warning below |
| `{ "type": "exec", "command": "...", "args": ["..."] }` | Runs one executable with an argv array — no shell |
| `{ "type": "webhook", "url": "...", "method": "POST", "headers": {...}, "body": "..." }` | HTTP request; `method` defaults to `POST`; without a custom `body`, sends JSON vars and sets `Content-Type: application/json`; 5s timeout |
| `{ "type": "script", "path": "~/bin/notify.sh" }` | Runs a local executable script (5s timeout) |

Placeholders expand in `cmd`, `command`/`args`, `url`/`headers`/`body`, and `path`:

`{title}`, `{message}`, `{subtitle}`, `{repo}`, `{pr}`, `{bugId}`, `{ci}`, `{outcome}`, `{url}`, `{icon}`.

::: danger Prefer `exec` or `script` over `command`
`type: "command"` runs `bash -c` with `{title}`/`{message}`/etc. expanded raw. Those fields come from untrusted input (bug/PR titles), so a crafted title can inject shell even when `config.json` itself is trusted. Use `type: "exec"` (argv array, no shell) or `type: "script"` instead. Treat `config.json` as trusted input regardless: anyone who can write it has code execution through `command`/`exec`/`script`.
:::

`grom doctor` prints the resolved behavior for the configured channel, and the Notifications card has a **Send test** button (`POST /api/notify/test`) that validates before sending. Failures are written to the notify log (`~/.cache/grom/notify.log`), not surfaced as modal errors.

## Per repo

`notify` also works under a repo, and the per-repo value wins. Config → Notifications has a per-repo override section (inherit / off / mirror / custom) with staged override notes and raw JSON links.

```json
{
  "repos": {
    "platform/apps/api": {
      "notify": { "type": "webhook", "url": "https://hooks.example.com/api" }
    }
  }
}
```

Use this to route a noisy repo somewhere quieter, or to turn notifications off for a repo you're already watching.

## Persistent action-required notifications

Background blockers only a human can fix — an unavailable model, rejected provider credentials/config — are persisted to `~/.cache/grom/notifications.json` and shown in the dashboard's **Action needed** stack. Recoverable failures (merge conflicts, tests, transient network) stay in the task bar/task flow instead.

- The store is lock+atomic, dedupes by `dedupeKey`, updates the count/task on repeated events without re-notifying, reopens a dismissed item on a new event id, and creates a fresh id after resolve. It records sanitized fixed-template fields only (never raw logs, prompts, or secrets).
- Autofix failure hooks and scan runner/verifier catches classify blockers; when a blocker is recorded, that alert owns the external notification instead of the generic autofix-failed notify.
- The stack polls every 5s via `GET /api/notifications`; resolve/dismiss are `POST /api/notifications/:id/resolve` and `POST /api/notifications/:id/dismiss` (auth-gated; `BAD_ID` 400, `NOT_FOUND` 404). Polling never notifies.
- Cards link to the task/settings and keep focus where you left it; the stack sits above the task bar and save bar.

## Verify

```sh
grom doctor
```

The `notify` check prints the resolved behavior — desktop command, webhook, exec, command, script, or noop — and warns if a configured channel probe fails.

## Next

- [Network](/config/network)
- [UI and sounds](/config/ui)
- [Security](/config/security)
