---
title: Network
description: Config → Network — connection host/port, token auth, MCP server status, and server restart.
---

# Network

**Config → Network** is the dashboard's control panel for how `grom serve` listens and who can reach it. It's split into two columns — Connection + Authentication on the left, MCP server + Server on the right — with a **Running now** status strip showing the active saved/env host:port and auth source plus any pending draft value and what applying it needs.

## Connection

| Setting | Apply behavior |
|---|---|
| Host, port | **Needs restart** — saved via `serve.host` / `serve.port`; override precedence is CLI flags → `GROM_HOST`/`GROM_PORT` → config → built-in default |

Host validation accepts an IPv4, IPv6 address, or hostname; reject schemes, paths, ports, or whitespace. `127.0.0.1` is loopback for local use; `0.0.0.0` only behind a proxy. Warnings appear if you save a non-loopback host without a valid token (`Saving will listen…`).

## Authentication

- `serve.token` (or `GROM_TOKEN`, which wins). Minimum 16 characters; **Generate** creates a 64-hex secret (`openssl rand -hex 32`) and saving applies it immediately with no restart.
- Status shows whether auth is off/on and where the token comes from. Show values can reveal a draft token; Clear saved token removes it; Reset restores the field.
- Auth covers everything under `/api/*` plus the dashboard except `/api/health`. Loopback clients without proxy headers bypass auth; see [Security](/config/security) for the full model and reverse-proxy notes.

## MCP server

- Toggle `mcp.enabled` (default off) and **Test MCP** (`POST` probe); token/toggle changes apply on save, while host/port changes need a save plus restart. When off, agents fall back to the CLI.
- Shows the **Saved MCP endpoint** (copyable, single-line) plus a pending line when the draft host/port differs or MCP is disabled. Test labels itself **Test saved MCP** when the draft endpoint can't be tested yet.
- Intro and endpoint details live in [MCP server](/config/mcp).

## Server

- **Restart server** calls `POST /api/server/restart`: the server closes its listener, respawns itself detached on the saved host:port, and exits; logs go to `~/.cache/grom/serve.log`. A confirmation dialog names the saved host:port and warns running tasks may be interrupted. Focus starts on Cancel.
- Local only: requests from non-loopback/proxied callers are rejected (403) even with a valid token. When the dashboard is opened through a non-loopback hostname, the button is disabled with a note pointing at `http://127.0.0.1:<port>` on the server machine.
- The dashboard's other API routes, auth gate, and reverse-proxy setup are covered in [Security](/config/security); MCP details are in [MCP server](/config/mcp).

## Next

- [Security](/config/security)
- [MCP server](/config/mcp)
- [Environment variables](/config/env-vars)
