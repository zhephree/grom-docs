---
title: Notifications
description: Desktop notifications and per-repo webhooks.
---

# Notifications

`notify` controls what Grom does when something arrives — a new bug, a failed task, a merge that landed.

## Default: auto

```json
{ "notify": "auto" }
```

`auto` picks the platform notifier:

- macOS → `osascript`
- Linux → `notify-send`
- neither → no-op, silently disabled

`grom doctor` tells you which path `auto` resolved to.

## Off

```json
{ "notify": "off" }
```

No notifications.

## Webhook

```json
{
  "notify": {
    "type": "webhook",
    "url": "https://hooks.example.com/grom",
    "method": "POST"
  }
}
```

Grom POSTs a JSON payload to the URL. `method` defaults to `POST`.

## Per repo

`notify` also works under a repo, and the per-repo value wins:

```json
{
  "repos": {
    "platform/apps/api": {
      "notify": { "type": "webhook", "url": "https://hooks.example.com/api" }
    }
  }
}
```

Use this to route a noisy repo somewhere quieter, or to disable notifications for a repo you watch constantly anyway.

## Verify

```sh
grom doctor
```

The `notify` check prints the resolved behavior — command, webhook, or noop — and warns if a configured webhook probe fails.
