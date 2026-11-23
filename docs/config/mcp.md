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

The toggle is also in the dashboard's Network config card.

## Endpoint

```
POST http://127.0.0.1:4747/api/mcp
```

- Streamable HTTP, JSON-RPC 2.0.
- No SSE, no streaming.
- Flow: `initialize` → `tools/list` → `tools/call` → `ping`.

When disabled, the endpoint returns JSON-RPC `-32601` and HTTP 404, so clients fall back to the CLI instead of hanging.

If you set a token, the same bearer auth applies.

## Tools

Sixteen tools: one overview plus bug and PR operations.

| Group | Tools |
|---|---|
| Queue | `queue_overview` |
| Bugs | list, get, create, update, comment, close, reopen, list comments |
| PRs | list, get, create, close, reopen, review, list comments |

`repo` arguments accept a bare repo name or a key when it resolves unambiguously (`resolveRepoArg`). If it matches zero repos you get a bad-args error; more than one, an ambiguity error carrying the candidates. It never guesses.

## What's deliberately missing

Write operations that can't be undone safely are absent:

- No merge, deploy, or bulk operations.
- No push and no branch delete — close handlers force `deleteBranch: false`.
- `review` only comments; it can't approve or request changes.
- `get_pr` returns the diff off by default, capped when on.

The idea is that an assistant can triage, annotate, and close, while a human keeps the irreversible buttons.

## Installing the skill

Grom can copy its agent skill into a supported agent's skill directory:

```sh
curl -X POST http://127.0.0.1:4747/api/skill/install \
  -H 'content-type: application/json' \
  -d '{"agent":"opencode"}'
```

Supported: `opencode`, `claude`, `codex`, `gemini`. `aider` and `cursor` return `NOT_SUPPORTED` (400). The dashboard's Automation card has a button for the same thing.

## Next

- [Security](/config/security)
- [CLI reference](/reference/cli)
