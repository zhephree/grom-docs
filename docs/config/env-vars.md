---
title: Environment variables
description: Runtime configuration that doesn't belong in the config file.
---

# Environment variables

Use environment variables for values that shouldn't be in `config.json` — tokens, keys, and deployment-specific overrides. The quick-reference version lives at [Environment variables reference](/reference/env-vars).

## Grom

| Variable | Purpose | Notes |
|---|---|---|
| `GROM_TOKEN` | Dashboard auth token | Wins over `serve.token`; at least 16 characters |
| `GROM_HOST` | Dashboard bind host | Flags win, then this, then `serve.host` |
| `GROM_PORT` | Dashboard port | Flags win, then this, then `serve.port` |
| `GROM_OVERVIEW_CACHE_MS` | In-memory overview stale-while-revalidate window | Default `15000`; `0` disables the memory cache |
| `GROM_APPROVER_TOKEN` | Separate reviewer-account token for approver writes | Maps to `GH_TOKEN` (GitHub) or `GITLAB_TOKEN`/`GLAB_TOKEN` (GitLab); Forgejo uses its auth token; Bitbucket has no env mapping |
| `GROM_SWIFTC` | Alternative `swiftc` binary path for building the `apple-fm` helper | Default `swiftc`; macOS only |
| `XDG_CONFIG_HOME` | Config root | Default `~/.config` |
| `XDG_CACHE_HOME` | Cache root | Default `~/.cache` |
| `XDG_DATA_HOME` | Data root (local issues) | Default `~/.local/share` |

### Advanced / debugging

| Variable | Purpose |
|---|---|
| `GROM_FAST_AUTOFIX=0` | Disable fast-path overview/discovery caches |
| `GROM_NO_DISCOVERY_CACHE=1` | Bypass the discovery cache |
| `GROM_PR_GEN_TIMEOUT_MS` | Override the PR/issue draft timeout in milliseconds |
| `CLAUDE_PROJECTS_DIR` | Override Claude's session directory used for session cleanup |
| `CODEX_HOME` | Override Codex's home/session directory |

## Host CLIs and providers

| Variable | Used for |
|---|---|
| `GH_TOKEN` | GitHub CLI / approver write token (standard `gh` env) |
| `GITLAB_TOKEN`, `GLAB_TOKEN` | GitLab CLI / approver write token (standard `glab` env) |
| `FORGEJO_TOKEN`, `GITEA_TOKEN`, `FORGE_TOKEN` | Forgejo API token (precedence in that order) |
| `FORGEJO_URL`, `FORGEJO_HOST` | Explicit single-instance Forgejo base URL/host override |
| `MONDAY_API_TOKEN`, `MONDAY_TOKEN` | Monday.com GraphQL API token (env only, never config) |
| `TYPESAFE_API_KEY` (or `JEV_API_KEY`) | Scan verifier `jev-latest` → `api.typesafe.ai` |
| `OPENCODE_API_KEY` | Scan verifier `jev-1.13` / `jev-1.13-free` → OpenCode gateway; also used by opencode |
| whatever `scan.verifierApiKeyEnv` names | Custom verifier gateway key (e.g. `OPENROUTER_API_KEY`) |

Agent CLIs (opencode, claude, codex, aider, gemini, cursor) read their own provider credentials (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, etc.); Grom doesn't read those itself.

Example for a custom verifier gateway:

```json
{
  "scan": {
    "verifierEndpoint": "https://openrouter.ai/api/alpha/decisions",
    "verifierApiKeyEnv": "OPENROUTER_API_KEY",
    "verifierModel": "typesafe/jev-1.13"
  }
}
```

## Precedence

For host and port:

```
CLI flags  →  GROM_* env  →  serve.* in config  →  built-in default
```

For the token, the environment always wins over the config file. Keeping the token out of the file means a config backup or screenshot can't leak it.

## Platform notes

On Windows the path variables fall back to `%APPDATA%/grom` and `%LOCALAPPDATA%/grom` when XDG variables are unset. `HOME`/`APPDATA`/`LOCALAPPDATA` are read for path resolution; don't rely on setting them for normal use.

## See also

- [Security](/config/security) — the token model and reverse-proxy setup
- [Environment variable reference](/reference/env-vars) — the same list, table-first
