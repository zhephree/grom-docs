---
title: Environment variables
description: Runtime configuration that doesn't belong in the config file.
---

# Environment variables

Use environment variables for values that shouldn't be in `config.json` — tokens, keys, and deployment-specific addresses.

## Grom

| Variable | Purpose | Notes |
|---|---|---|
| `GROM_TOKEN` | Dashboard auth token | Wins over `serve.token`; at least 16 characters |
| `GROM_HOST` | Dashboard bind host | Flags win, then this, then `serve.host` |
| `GROM_PORT` | Dashboard port | Flags win, then this, then `serve.port` |
| `XDG_CONFIG_HOME` | Config root | Default `~/.config` |
| `XDG_CACHE_HOME` | Cache root | Default `~/.cache` |
| `XDG_DATA_HOME` | Data root (local issues) | Default `~/.local/share` |

## Forgejo

| Variable | Purpose |
|---|---|
| `FORGEJO_TOKEN` | API token for Forgejo issues and merges |
| `GITEA_TOKEN` | Alias, for older installs |

## Scan verifier

| Variable | Used when |
|---|---|
| `TYPESAFE_API_KEY` | `verifierModel: "jev-latest"` → `api.typesafe.ai` |
| `OPENCODE_API_KEY` | `verifierModel: "jev-1.13"` (or `jev-1.13-free`) → OpenCode gateway |
| anything named by `scan.verifierApiKeyEnv` | Custom verifier endpoint |

Example for a custom gateway:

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

For the token, the environment always wins over the config file. Keeping the token out of the file means a config backup or a screenshot can't leak it.

## See also

- [Security](/config/security) — the token model and reverse-proxy setup
- [Environment variable reference](/reference/env-vars) — the same list, table-first
