---
title: Security
description: Auth for the dashboard, token handling, and what to do before exposing it.
---

# Security

By default Grom binds `127.0.0.1` and has no auth. That's fine for local use. The moment it's reachable from anywhere else, add a token.

## Token auth

Set either:

```json
{ "serve": { "token": "..." } }
```

or:

```sh
export GROM_TOKEN="$(openssl rand -hex 32)"
```

The environment wins. Minimum length is 16 characters.

What the token buys you:

- **Bearer auth** for API calls: `Authorization: Bearer <token>`.
- **Cookie auth**, so the dashboard works in a browser without a header on every request.

Loopback requests without proxy headers bypass auth, which is why local `grom` commands and a local browser still work with a token set. A request that arrives through a reverse proxy carries forwarding headers, so it's authenticated.

Generate one with:

```sh
openssl rand -hex 32
```

Don't reuse the token across services, and don't commit it.

## Exposing it

Put it behind a reverse proxy (Caddy, nginx) on a private network or VPN. Terminate TLS there and forward to the loopback port:

```
grom.example.com {
	reverse_proxy 127.0.0.1:4747
}
```

Grom reads the usual proxy headers to decide whether a request is local. If you strip them in the proxy, you defeat that check — so don't.

`GROM_HOST=0.0.0.0` inside a container is expected (that's how the published Dockerfile runs), but it means the container's network boundary is now your auth boundary. Always pair it with `GROM_TOKEN`.

## Host tokens

| Token | Used for |
|---|---|
| `gh` auth | GitHub — Grom shells out, so it inherits `gh`'s credentials |
| `glab` auth | GitLab |
| `FORGEJO_TOKEN` / `GITEA_TOKEN` | Forgejo API |
| `TYPESAFE_API_KEY` / `OPENCODE_API_KEY` | Scan verifier |

Keep these in your environment or your CLI's own credential store. Not in `config.json`.

## Shell audit

Every process Grom spawns goes through one seam and is logged to:

```
~/.cache/grom/shell-audit.log
```

JSONL, append-only. Long arguments are truncated to a length plus a SHA-256; secret-looking flags are redacted; environment is never logged. Read it with the dashboard's shell log or:

```sh
grom shell-log --limit 50
grom shell-log --repo owner/repo --q deploy
```

## MCP

The MCP endpoint is off unless `mcp.enabled` is true. Even then it's write-safe by design: no merge, deploy, bulk operation, push, or branch delete. See [MCP server](/config/mcp).

## Reporting

The full policy is in `SECURITY.md` in the repo. If you find a vulnerability, report it privately rather than opening a public issue.
