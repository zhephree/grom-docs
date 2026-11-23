---
title: Environment variables
description: Quick reference for every environment variable Grom reads.
---

# Environment variables

| Variable | Read by | Purpose |
|---|---|---|
| `GROM_TOKEN` | Grom | Dashboard auth token (≥16 chars); wins over `serve.token` |
| `GROM_HOST` | Grom | Bind host; below CLI flags, above `serve.host` |
| `GROM_PORT` | Grom | Port; below CLI flags, above `serve.port` |
| `XDG_CONFIG_HOME` | Grom | Config root, default `~/.config` |
| `XDG_CACHE_HOME` | Grom | Cache root, default `~/.cache` |
| `XDG_DATA_HOME` | Grom | Data root for local issues, default `~/.local/share` |
| `FORGEJO_TOKEN` | Forgejo provider | API token |
| `GITEA_TOKEN` | Forgejo provider | Alias for older installations |
| `TYPESAFE_API_KEY` | Scan verifier | Enables `jev-latest` against `api.typesafe.ai` |
| `OPENCODE_API_KEY` | Scan verifier / agents | Enables `jev-1.13`; also used by opencode |
| `OPENROUTER_API_KEY` | (example) | Whatever `scan.verifierApiKeyEnv` names |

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
