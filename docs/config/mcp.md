---
title: MCP server
description: Expose the Grom queue to an AI assistant over Streamable HTTP.
---

# MCP server

Grom can act as an MCP server, so an assistant can read your queue and perform a safe subset of actions without going through the CLI.

Off by default:

```json
{ "mcp": { "enabled": true } }
```

The toggle, saved endpoint, and **Test MCP** button live in **Config → Network → MCP server**. Toggle changes apply on save; host/port changes need a save plus restart.

## Endpoint

```
POST http://127.0.0.1:4747/api/mcp
```

- Streamable HTTP, JSON-RPC 2.0.
- No SSE, no streaming.
- Flow: `initialize` → `tools/list` → `tools/call` → `ping`.

When disabled, the endpoint returns JSON-RPC `-32601` and HTTP 404, so clients fall back to the CLI instead of hanging.

If you set a token, the same bearer auth applies:

```sh
curl -X POST http://127.0.0.1:4747/api/mcp \
  -H 'Authorization: Bearer <token>' \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Tools

Seventeen tools: one overview plus eight bug and eight PR operations.

| Group | Tools |
|---|---|
| Queue | `queue_overview` |
| Bugs (8) | `list_bugs`, `get_bug`, `list_bug_comments`, `create_bug`, `update_bug`, `comment_bug`, `close_bug`, `reopen_bug` |
| PRs (8) | `list_prs`, `get_pr`, `list_pr_comments`, `comment_pr`, `create_pr`, `review_pr`, `close_pr`, `reopen_pr` |

`repo` arguments accept a bare repo name or a key when it resolves unambiguously (`resolveRepoArg` in `lib/resolve-repo.mjs` — matches configured repos + cached overview on repo-name suffix or `buildRepoKeyTable` key, cwd checkout as tiebreak/last resort). Zero matches → `BAD_ARGS`; more than one → `AMBIGUOUS` with the candidates attached. It never guesses. HTTP routes stay strict `owner/name`.

Notable contracts:

- `create_bug` / `update_bug` accept canonical statuses; `update_bug` has `agent: true` to mark an agent claim; `comment_bug` / `comment_pr` accept an `agent` name (footer on host, structured field for grom issues).
- `create_pr` validates branches first and creates a draft by default.
- `review_pr` posts a COMMENT review only — no approve or request-changes in this version.
- `get_pr` returns the diff only when `includeDiff: true`, capped (default 200 lines / 2k chars; `maxDiffLines` up to 500).
- `close_bug` / `close_pr` accept an optional comment; close handlers hard-pass `deleteBranch: false`.

## What's deliberately missing

Write operations that can't be undone safely are absent:

- No merge, deploy, or bulk operations.
- No push and no branch delete.
- No approve/request-changes reviews.
- No force overrides.

The idea is that an assistant can triage, annotate, and close, while a human keeps the irreversible buttons.

## Installing the skill

Grom can copy its agent skill into a supported agent's skill directory:

```sh
curl -X POST http://127.0.0.1:4747/api/skill/install \
  -H 'content-type: application/json' \
  -d '{"agent":"opencode"}'
```

Supported: `opencode`, `claude`, `codex`, `gemini`. `aider` and `cursor` return `NOT_SUPPORTED` (400). The dashboard's Automation → Autofix card has an **Install skill** button for the same action (it remembers the last install in `localStorage grom:skillLastInstall`).

## Next

- [Network](/config/network)
- [Security](/config/security)
- [CLI reference](/reference/cli)
