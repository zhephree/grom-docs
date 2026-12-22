---
title: Security
description: Auth for the dashboard, token handling, approvals policy, and what to do before exposing it.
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
- **Cookie auth**, so the dashboard works in a browser without a header on every request (30-day `grom_token` cookie, `HttpOnly`, `SameSite=Lax`, `Secure` when `X-Forwarded-Proto: https`).
- The MCP endpoint (`POST /api/mcp`) uses the same bearer auth.

Loopback requests without proxy headers bypass auth, which is why local `grom` commands and a local browser still work with a token set. A request that arrives through a reverse proxy carries forwarding headers, so it's authenticated.

`POST /api/auth/login` sets the cookie from a bearer token; `POST /api/auth/logout` clears it. `/api/health` is always open and reports `{ok, version, auth}`.

Generate a token with:

```sh
openssl rand -hex 32
```

Don't reuse the token across services, and don't commit it.

## Exposing it

Put it behind a reverse proxy (Caddy, nginx) on a private network or VPN. Terminate TLS there and forward to the loopback port.

Your proxy MUST send at least one `X-Forwarded-*` header on every request — a same-host proxy that strips them looks like direct loopback and silently bypasses auth for the whole internet. Never configure `header_up -X-Forwarded-*` / `header_up -*`.

Caddy (explicitly pin forwarding headers):

```caddy
grom.example.com {
    reverse_proxy 127.0.0.1:4747 {
        header_up X-Forwarded-For {remote_host}
        header_up X-Forwarded-Proto {scheme}
    }
}
```

Nginx:

```nginx
server {
    listen 443 ssl;
    server_name grom.example.com;
    location / {
        proxy_pass http://127.0.0.1:4747;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

`X-Forwarded-For` is logged but never trusted for bypass (it only *disables* bypass). Do not forward a client-supplied `Authorization` header unless the client provided the correct `GROM_TOKEN`.

`GROM_HOST=0.0.0.0` inside a container is expected (the published Dockerfile runs that way), but it means the container's network boundary is your auth boundary. Always pair it with `GROM_TOKEN`.

`POST /api/server/restart` is local-only: non-loopback or proxied callers get `403 FORBIDDEN` even with a valid token. See [Network](/config/network).

## Host tokens

| Token | Used for |
|---|---|
| `gh` auth / `GH_TOKEN` | GitHub — Grom shells out, so it inherits `gh`'s credentials |
| `glab` auth / `GITLAB_TOKEN` / `GLAB_TOKEN` | GitLab |
| `FORGEJO_TOKEN` / `GITEA_TOKEN` / `FORGE_TOKEN` | Forgejo API (plus optional `FORGEJO_URL` / `FORGEJO_HOST`) |
| `MONDAY_API_TOKEN` / `MONDAY_TOKEN` | Monday.com bug provider — env only |
| `GROM_APPROVER_TOKEN` | Optional separate reviewer account for approver agent writes |
| `TYPESAFE_API_KEY` / `JEV_API_KEY` / `OPENCODE_API_KEY` | Scan verifier (or a custom `scan.verifierApiKeyEnv`) |

Keep these in your environment or your CLI's own credential store. Not in `config.json`. `notify.webhook.headers.Authorization` is allowed but discouraged; prefer a wrapper script reading env. Only `notify` `type: "command"` expands through a shell; `exec` passes argv directly. A crafted issue/PR title can inject shell into `command` notifiers — see [Notifications](/config/notifications).

## Approval policy and automation

- `.grom/approvals.json` is read from the repo's default branch only, never the PR branch. A malformed policy fails closed in both shadow and enforce modes; `action: "block"` is force-only. See [Approvals](/config/approvals).
- `autonomy: "autopilot"` only batch-deploys targets with `"auto": true` (double opt-in) and only when the repo is quiet. See [Autonomy](/config/autonomy).
- Persistent action-required notifications store sanitized fixed-template fields only (`~/.cache/grom/notifications.json`); never raw logs, prompts, or secrets.

## Shell audit

Every process Grom spawns goes through one seam and is logged to `~/.cache/grom/shell-audit.log` (JSONL, append-only). Long arguments are truncated to a length plus SHA-256; secret-looking flags are redacted; environment and stdout are never logged. Read it with Config → Shell log or:

```sh
grom shell-log --limit 50
grom shell-log --repo owner/repo --q deploy
```

See [Shell log](/config/shell-log).

## MCP

The MCP endpoint is off unless `mcp.enabled` is true. Even then it's write-safe by design: no merge, deploy, bulk operation, push, or branch delete (`close` handlers force `deleteBranch: false`); `review_pr` only comments; `get_pr` diff is opt-in and capped. See [MCP server](/config/mcp).

## Config file trust

Grom runs `notify` commands/scripts and deploy commands from `config.json`, and spawns your configured agent CLI. Treat `config.json` as trusted local input: `chmod 600 ~/.config/grom/config.json` and never make it group/world-writable. Anyone who can write it already has code execution as you.

## Reporting

The full policy is in `SECURITY.md` in the repo. If you find a vulnerability, report it privately rather than opening a public issue.
