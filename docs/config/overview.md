---
title: Configuration overview
description: Where the config lives, how defaults and per-repo keys merge, and how validation and backups work.
---

# Configuration overview

Grom reads one JSON file:

```
~/.config/grom/config.json
```

`XDG_CONFIG_HOME` is respected (`$XDG_CONFIG_HOME/grom/config.json`). On Windows the fallback is `%APPDATA%/grom/config.json`.

Create it from the annotated example:

```sh
grom init
```

`config.example.json` in the repo is the canonical reference. It carries `_comment_*` keys explaining the non-obvious parts, and `grom init` copies it wholesale. You can delete the comments; validation ignores unknown `_comment_*` keys.

## Shape

| Key | What it controls |
|---|---|
| `scanRoots` | Directories Grom searches for local checkouts |
| `hosts` | Maps a git host to `github` / `gitlab` / `bitbucket` / `forgejo` |
| `serve` | Dashboard host, port, and auth token |
| `mcp` | Whether the MCP endpoint is enabled |
| `notify` | Desktop/webhook notifications |
| `defaults` | Global defaults for every repo |
| `repos` | Per-repo overrides, keyed `owner/repo` |
| `scan` | The scanner: categories, models, verifier, daemon |
| `ui` | Dashboard theme, palette, sounds |

Each has its own page:

- [Discovery](/config/discovery) — `scanRoots`, auto-discovery
- [Bug sources](/config/bug-sources) — `bugs`, priority labels, extra issue sources
- [SCM hosts](/config/scm-hosts) — `hosts`, `scm`, merge behavior
- [Agents and autofix](/config/agents) — which AI CLI runs fixes
- [Deploy](/config/deploy) — per-repo deploy probes
- [Scan](/config/scan) — categories, schedules, verifier
- [Notifications](/config/notifications)
- [UI and sounds](/config/ui)
- [Issue keys](/config/issue-keys)
- [Environment variables](/config/env-vars)
- [Security](/config/security)
- [MCP server](/config/mcp)

## Defaults merge with per-repo keys

`defaults` applies to every repo. `repos["owner/repo"]` overrides it key by key.

```json
{
  "defaults": {
    "bugs": "github",
    "scm": "github",
    "agent": "opencode"
  },
  "repos": {
    "myco/jira-repo": {
      "bugs": "detail",
      "includeScmIssues": true
    }
  }
}
```

Here `myco/jira-repo` uses Detail for bugs, GitHub for PRs, and still inherits the `opencode` agent. Nothing else changes.

Precedence, most specific first:

1. `repos["owner/repo"].<key>`
2. `defaults.<key>`
3. built-in default

Some keys only exist per repo (`path`, `key`, `deploy`, `notify`, `sounds`). Others are meaningful in both places (`bugs`, `scm`, `agent`, `merge`, `includeScmIssues`, `includeGromIssues`, model overrides, timeouts, `scan.categories`).

## Validation is strict

`validateConfig` runs before anything is saved and on load. Unknown enum values, wrong types, and impossible combinations fail loudly with the offending key. There are no silent coercions, except normalizing `gitea` to `forgejo`.

`ensureDefaultConfig` is the migration path: it fills in keys a file is missing and normalizes older values. There are no versioned migrations yet, because Grom is pre-release.

## Backups

Every save writes the previous version to `config.json.bak` in the same directory. One generation, not a history. If a save clobbers good data, restore it by hand:

```sh
mv ~/.config/grom/config.json.bak ~/.config/grom/config.json
```

## Editing

Two ways:

- **By hand.** It's JSON; `config.example.json` documents every key.
- **In the dashboard.** `grom serve`, then the Config page. It has labels, dropdowns, presets, and a per-repo override table, and it writes the same file through the same validator.

The dashboard is safer for anything with an enum or a nested shape. Hand-editing is faster for bulk changes.

::: warning
Don't put secrets in `config.example.json`, and prefer environment variables for tokens even in your real config. If a token does end up in the file, `chmod 600` it and rotate the token. See [Security](/config/security).
:::
