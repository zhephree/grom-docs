---
title: Agents and autofix
description: Choose which AI CLI Grom runs in a worktree, how prompts/models are passed, and how autofix runs.
---

# Agents and autofix

Autofix creates a worktree for a bug and hands it to an AI CLI. You choose the CLI with `agent`, globally or per repo. Config → Automation → Autofix edits these settings with a preset picker, `Will run` preview, and an advanced command/args/cwd block.

```json
{
  "defaults": { "agent": "opencode" },
  "repos": {
    "myco/claude-repo": { "agent": "claude" }
  }
}
```

## Presets

| Preset | Command | Args | cwd |
|---|---|---|---|
| `opencode` (default) | `opencode` | `run --auto --title {title} {prompt} {worktree}` | (empty — worktree positional) |
| `claude` | `claude` | `-p --dangerously-skip-permissions {prompt}` | `{worktree}` |
| `codex` | `codex` | `exec --sandbox workspace-write {prompt}` | `{worktree}` |
| `aider` | `aider` | `--message {prompt} --yes` | `{worktree}` |
| `gemini` | `gemini` | `-p --yolo {prompt}` | `{worktree}` |
| `cursor` | `cursor-agent` | `-p --force {prompt}` | `{worktree}` |

## Custom agent

A string can also be a bare command, or an object for full control:

```json
{
  "agent": {
    "command": "my-agent",
    "args": ["--yes", "--task", "{prompt}"],
    "cwd": "{worktree}"
  }
}
```

| Placeholder | Expands to |
|---|---|
| `{prompt}` | The full fix instructions, including the bug report (or scan instructions for scan jobs) |
| `{title}` | Job title, shown in logs |
| `{worktree}` | Absolute path to the created worktree / repo checkout |
| `{bugId}` | The bug ID (synthetic scan id for scan jobs) |
| `{repo}` | `owner/repo` |
| `{issueId}` | Linked issue ID, empty if none |
| `{model}` | The configured model |

## Models

Models are separate from agents:

| Key | Used for | Default |
|---|---|---|
| `autofixModel` | The fix run | `null` (config.example uses `anthropic/claude-haiku-4.5`); per-repo override wins |
| `prGenerateModel` | Drafting PR titles/bodies | falls back to `autofixModel`; accepts `apple-fm` |
| `issueGenerateModel` | Drafting issue text | falls back to `autofixModel`; accepts `apple-fm` |
| `approverModel` | Separate approver agent (see [Approvals](/config/approvals)) | falls back to `prGenerateModel` → `autofixModel`; accepts `apple-fm` |
| `scan.model` | Scan analysis | preset default; accepts `apple-fm` |
| `verifierModel` | Scan verifier | off by default; accepts `apple-fm` or Jev/custom |

Each accepts a per-repo override where applicable. Preset commands append `--model {model}` when a model is set; a custom agent only gets the model if `{model}` appears in its `args` (so `--model` can't be dropped where the CLI expects a value).

### apple-fm (local Apple Foundation Model)

On macOS 26+ with Apple Intelligence enabled, model fields (`prGenerateModel`, `issueGenerateModel`, `approverModel`, `scan.model`, `scan.verifierModel`) accept `apple-fm` (aliases `apple`, `apple-local`) to answer through Apple's on-device Foundation Model — no agent CLI, no network. Grom compiles a small Swift helper once into `~/.cache/grom/bin` (`swiftc`, `GROM_SWIFTC` overrides the binary path) and feeds prompts over stdin so they don't appear in argv or the shell audit log. Helper failures map to `APPLE_FM_*` codes (`context`, `guardrail`, `refusal`, `rate-limit`, `timeout`, `unavailable`). Autofix and the chaperone still need an agent CLI because they edit files and run commands. `grom doctor` reports whether `apple-fm` is available and why not (`swift_toolchain_missing`, `macos_too_old`, `appleIntelligenceNotEnabled`, `deviceNotEligible`, `modelNotReady`).

## Timeout

```json
{ "defaults": { "autofixTimeout": "15m" } }
```

Accepts durations like `15m`, `1h`, `300s`; `0` disables. Per-repo override wins.

## Prompt instructions and templates

Generation and autofix prompts include repo conventions from `AGENTS.md` / `CLAUDE.md` / `.grom/ship.md` in the main checkout. PR and issue drafts additionally use editable templates and extra instructions. See [Templates and instructions](/config/templates).

## Running it

```sh
grom autofix <bug_id>                         # create worktree, run the agent, keep logs
grom autofix <bug_id> --autonomy observe      # per-issue autonomy override
grom autofix <bug_id> --dry-run               # print what would run
grom autofix kill <bug_id>                    # stop a running fix
grom autofix --next [N] [--repo <owner/repo>] [--concurrency 1-5] [--autonomy <p>]
```

`grom autofix --next` drains the queue one-shot (filters respected, 2 per repo at a time by default, `--concurrency` overrides). The dashboard's `Autofix selected` starts a background `batch-autofix` task that drains the whole selection in order even if the tab closes; duplicate posts while one is active return `alreadyRunning`. Each queue row has one **Fix ▾** button with profiles: Fix only (`observe`), Fix & ship (`assist`), Fix & deploy (`autopilot`). See [Autonomy](/config/autonomy).

Autofix runs use ephemeral agent sessions: Grom passes a session id flag (`opencode --session ses_…`, `claude --session-id <uuid>`) and deletes the session after the run, so automated runs don't pollute your agent's session list. A user-set session flag wins; agents without a set-id flag pass through with no cleanup.

## Agent skill

Config → Automation → Autofix can install Grom's agent skill into your agent's user skills directory (`opencode`, `claude`, `codex`, `gemini`; `aider`/`cursor` are not supported). The same action is `POST /api/skill/install`. See [MCP server](/config/mcp).

## Danger

Some presets disable the agent's safety prompts:

- `claude` passes `--dangerously-skip-permissions`.
- `gemini` passes `--yolo`.
- `cursor` passes `--force`.

That's required for non-interactive runs, and it means the agent can run any command. Worse, `{prompt}` expands from issue text, which is untrusted input on a public tracker. Only use these presets on repos and trackers you trust, and prefer a sandboxed agent when the issue source is public.

## Next

- [Autonomy](/config/autonomy) — how far a fix goes on its own
- [PR chaperone](/config/chaperone) — automatic PR blocker fixing
- [Templates and instructions](/config/templates)
- [Scan](/config/scan) — the other place an agent runs
