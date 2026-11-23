---
title: UI and sounds
description: Theme, priority palette, nav stats, and optional sound effects.
---

# UI and sounds

Everything visual lives under `ui`. It's stored in config so it survives browsers, with per-browser `localStorage` taking precedence for theme and sounds.

## Theme

```json
{ "ui": { "theme": "system" } }
```

| Value | Behavior |
|---|---|
| `light` | Force light |
| `dark` | Force dark |
| `system` | Follow `prefers-color-scheme` (default) |

The dashboard also has a theme toggle in the nav. That writes `localStorage`, which wins over config for that browser.

## Priority palette

```json
{ "ui": { "priorityScheme": "classic" } }
```

| Value | Look |
|---|---|
| `classic` | Default blues and grays |
| `violet` | Violet accents |
| `ocean` | Teal/blue |
| `ember` | Warm red/orange |

Priority pills (P1/P2/P3) are recolored consistently across the queue, badges, and detail views.

## Queue strip on every page

```json
{ "ui": { "showNavStats": true } }
```

`true` (default) keeps the queue strip visible on every page on desktop. `false` restores queue-only display.

## Sounds

Sound is off by default. It's synthesized in the browser with WebAudio — no audio files, no network.

```json
{
  "ui": {
    "sounds": {
      "enabled": true,
      "volume": 0.5,
      "pack": "subtle",
      "success": true,
      "error": true,
      "arrival": true,
      "task": true
    }
  }
}
```

| Key | Values | Meaning |
|---|---|---|
| `enabled` | boolean | Master switch |
| `volume` | `0`–`1` | Playback volume |
| `pack` | `subtle` / `playful` | Tone set |
| `success` / `error` / `arrival` / `task` | boolean | Per-event switches |

Per-repo override:

```json
{
  "repos": {
    "myco/noisy": { "sounds": { "enabled": false } }
  }
}
```

Precedence is `localStorage` → `repos[repo].sounds` → `ui.sounds`.

## Next

- [The dashboard](/guide/dashboard)
