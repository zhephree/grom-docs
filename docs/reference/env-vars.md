---
title: Environment variables
description: Quick reference for every environment variable Grom reads.
---

# Environment variables

## Grom

| Variable | Purpose |
|---|---|
| `GROM_TOKEN` | Dashboard auth token (≥16 chars); wins over `serve.token` |
| `GROM_HOST` | Bind host; below CLI flags, above `serve.host` |
| `GROM_PORT` | Port; below CLI flags, above `serve.port` |
| `GROM_OVERVIEW_CACHE_MS` | In-memory overview stale-while-revalidate window (default `15000`; `0` disables) |
| `GROM_APPROVER_TOKEN` | Separate reviewer-account token for approver writes (`GH_TOKEN`, `GITLAB_TOKEN`/`GLAB_TOKEN`) |
| `GROM_SWIFTC` | `swiftc` path for building the `apple-fm` helper |
| `XDG_CONFIG_HOME` | Config root, default `~/.config` |
| `XDG_CACHE_HOME` | Cache root, default `~/.cache` |
| `XDG_DATA_HOME` | Data root for local issues, default `~/.local/share` |

### Advanced / debugging

| Variable | Purpose |
|---|---|
| `GROM_FAST_AUTOFIX` | `0` disables fast-path overview/discovery caches |
| `GROM_NO_DISCOVERY_CACHE` | `1` bypasses the discovery cache |
| `GROM_PR_GEN_TIMEOUT_MS` | Override PR/issue draft timeout (ms) |
| `CLAUDE_PROJECTS_DIR` | Claude session dir override (session cleanup) |
| `CODEX_HOME` | Codex home/session dir override |

## Hosts and providers

| Variable | Read by | Purpose |
|---|---|---|
| `GH_TOKEN` | GitHub CLI / approver | GitHub token |
| `GITLAB_TOKEN`, `GLAB_TOKEN` | GitLab CLI / approver | GitLab token |
| `FORGEJO_TOKEN`, `GITEA_TOKEN`, `FORGE_TOKEN` | Forgejo provider | API token (first set wins, in that order) |
| `FORGEJO_URL`, `FORGEJO_HOST` | Forgejo provider | Explicit single-instance URL/host override |
| `MONDAY_API_TOKEN`, `MONDAY_TOKEN` | Monday.com provider | API token (env only) |
| `TYPESAFE_API_KEY`, `JEV_API_KEY` | Scan verifier | `jev-latest` → `api.typesafe.ai` |
| `OPENCODE_API_KEY` | Scan verifier / opencode | `jev-1.13` / `jev-1.13-free` → OpenCode gateway; also used by opencode |
| `OPENROUTER_API_KEY` | (example) | Whatever `scan.verifierApiKeyEnv` names |

Agent CLIs read their own model provider keys (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, …); Grom doesn't read those directly. `HOME`, `APPDATA`, and `LOCALAPPDATA` are used for path fallbacks.

## Precedence

```
CLI flags  →  GROM_* env  →  config file  →  built-in default
```

For secrets the environment always wins, so a token in the environment can't be shadowed by a stale value in the config file.

## Paths by platform

| Platform | Config | Cache | Data |
|---|---|---|---|
| Linux/macOS | `$XDG_CONFIG_HOME/grom` or `~/.config/grom` | `$XDG_CACHE_HOME/grom` or `~/.cache/grom` | `$XDG_DATA_HOME/grom` or `~/.local/share/grom` |
| Windows | `%APPDATA%/grom` | `%LOCALAPPDATA%/grom` | `%LOCALAPPDATA%/grom` |

## See also

- [Configuration: environment variables](/config/env-vars)
- [Security](/config/security)
