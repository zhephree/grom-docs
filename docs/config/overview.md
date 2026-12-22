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

`grom init` creates the file with clean defaults (detecting existing common checkout folders into `scanRoots`; no example repos or hosts). `config.example.json` in the repo is the canonical annotated reference — it carries `_comment_*` keys explaining the non-obvious parts. You can delete the comments; validation ignores unknown `_comment_*` keys.

The dashboard **Config** page follows the same file section by section: Discovery, Repos, Automation, Scanning, Notifications, Network, Appearance, Shell log, Cleanup, and Raw JSON.

## Shape

| Key | What it controls |
|---|---|
| `scanRoots` | Directories Grom searches for local checkouts |
| `hosts` | Maps a git host to `github` / `gitlab` / `bitbucket` / `forgejo` |
| `serve` | Dashboard host, port, and auth token |
| `auth` | Auth mode marker (`{"mode":"token"}`; only `token` is valid) |
| `mcp` | Whether the MCP endpoint is enabled |
| `notify` | Desktop, shell, script, or webhook notifications |
| `defaults` | Global defaults for every repo |
| `repos` | Per-repo overrides, keyed `owner/repo` |
| `scan` | The scanner: categories, models, verifier, daemon, limits |
| `ui` | Dashboard theme, palette, queue strip, sounds |

Each area has its own page:

- [Discovery](/config/discovery) — `scanRoots`, auto-discovery, hosts, `detailScopeRepos`
- [Repos](/config/repos) — Config → Repos and per-repo override tabs
- [Bug sources](/config/bug-sources) — `bugs`, Monday boards, priority labels, extra issue sources
- [SCM hosts](/config/scm-hosts) — `hosts`, `scm`, merge behavior, PR creation
- [Deploy](/config/deploy) — per-repo and per-environment deploy targets, probes, tags
- [Scan](/config/scan) — categories, schedules, verifier, limits
- [Agents and autofix](/config/agents) — which AI CLI runs fixes, models, apple-fm
- [Autonomy](/config/autonomy) — `observe` / `assist` / `autopilot`, batch autofix, batch deploy
- [PR chaperone](/config/chaperone) — opt-in watch loop for PR blockers
- [Approvals](/config/approvals) — path-scoped approval policy and the approver agent
- [Templates and instructions](/config/templates) — PR/issue templates, extra instructions, repo conventions
- [PR safety](/config/pr-safety) — stale-base guard, stacked PRs, merge failures
- [Notifications](/config/notifications) — desktop/webhook/command/exec/script and persistent blockers
- [Network](/config/network) — Config → Network: connection, auth, MCP, server restart
- [Appearance and sounds](/config/ui)
- [Shell log](/config/shell-log)
- [Cleanup](/config/cleanup)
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

Some keys only exist per repo (`path`, `key`, `deploy`, `deployByEnv`, `environments`, `monday`, `notify`, `sounds`). Others are meaningful in both places (`bugs`, `scm`, `agent`, `merge`, `autonomy`, `chaperone`, `includeScmIssues`, `includeGromIssues`, model overrides, timeouts, `issueSync`, `scan.categories`, `environments`).

`repos[repo].bugs` may be `monday`, but `defaults.bugs` may not — a Monday board id is per repo.

## Validation is strict

`validateConfig` runs before anything is saved and on load. Unknown enum values, wrong types, and impossible combinations fail loudly with the offending key. There are no silent coercions, except normalizing `gitea` to `forgejo` and accepting `merge` shorthand strings.

`ensureDefaultConfig` is the migration path: it fills in keys a file is missing and normalizes older values. There are no versioned migrations yet, because Grom is pre-release.

## Backups

Every save writes the previous version to `config.json.bak` in the same directory. One generation, not a history. If a save clobbers good data, restore it by hand:

```sh
mv ~/.config/grom/config.json.bak ~/.config/grom/config.json
```

## Editing

Two ways:

- **By hand.** It's JSON; `config.example.json` documents every key (and [Config keys](/reference/config-keys) mirrors it).
- **In the dashboard.** `grom serve`, then the Config page. It has labels, dropdowns, presets, per-repo override tabs, inline validation, `Show config keys`, and a Raw JSON page with a diff confirmation before replacing the whole file. It writes through the same validator.

The dashboard is safer for anything with an enum or a nested shape. Hand-editing is faster for bulk changes.

::: warning
Don't put secrets in `config.example.json`, and prefer environment variables for tokens even in your real config. If a token does end up in the file, `chmod 600` it and rotate the token. See [Security](/config/security).
:::
