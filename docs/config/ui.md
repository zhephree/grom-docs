---
title: UI and sounds
description: Theme, priority palette, queue stats, and optional sound effects — edited in Config → Appearance.
---

# UI and sounds

Everything visual lives under `ui`. Edit it in **Config → Appearance** (two card columns: Theme + Queue stats on the left, Priority palette + Sounds on the right). It's stored in config so it survives browsers, with per-browser `localStorage` taking precedence for theme and sounds.

## Theme

```json
{ "ui": { "theme": "system" } }
```

| Value | Behavior |
|---|---|
| `light` | Force light |
| `dark` | Force dark |
| `system` | Follow `prefers-color-scheme` (default) |

Trying a theme applies it everywhere immediately (preview); saving makes it the shared default. The checked option is your preference, not the resolved OS theme; the caption reports what's currently rendered. The nav toggle writes `localStorage grom:theme`, which wins over config for that browser.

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

Priority pills (P1/P2/P3) and the `SEC` badge are recolored consistently across the queue, badges, and detail views. Previews show both light and dark surfaces; colors always pair with text (P1/P2/P3/SEC), never color alone.

## Queue stats

```json
{ "ui": { "showNavStats": true } }
```

`true` (default) keeps the queue summary strip visible on every desktop page. `false` restores queue-only display. On phones the strip stays visible; the toggle is disabled with a note below 640px. Desktop changes apply when you save.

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
| `enabled` | boolean | Master switch (body hidden while off, header stays visible) |
| `volume` | `0`–`1` | Playback volume, with Mute/Unmute |
| `pack` | `subtle` / `playful` | Tone set |
| `success` / `error` / `arrival` / `task` | boolean | Per-event switches, each with a Preview button |

Per-repo override:

```json
{
  "repos": {
    "myco/noisy": { "sounds": { "enabled": false } }
  }
}
```

Precedence is `localStorage grom:sounds` → `repos[repo].sounds` → `ui.sounds`. A single shared `AudioContext` is reused (a replaced context is closed; Safari caps concurrent contexts) and only created on user gesture. Unsaved sound/theme previews revert on Discard.

## Next

- [The dashboard](/guide/dashboard)
- [Repos](/config/repos)
