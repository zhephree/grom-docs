---
title: Agents and autofix
description: Choose which AI CLI Grom runs in a worktree, and how prompts and models are passed.
---

# Agents and autofix

Autofix creates a worktree for a bug and hands it to an AI CLI. You choose the CLI with `agent`, globally or per repo.

```json
{
  "defaults": { "agent": "opencode" },
  "repos": {
    "myco/claude-repo": { "agent": "claude" }
  }
}
```

## Presets

| Preset | Command | Args |
|---|---|---|
| `opencode` (default) | `opencode` | `run --auto --title {title} {prompt} {worktree}` |
| `claude` | `claude` | `-p --dangerously-skip-permissions {prompt}` |
| `codex` | `codex` | `exec --sandbox workspace-write {prompt}` |
| `aider` | `aider` | `--message {prompt} --yes` |
| `gemini` | `gemini` | `-p --yolo {prompt}` |
| `cursor` | `cursor-agent` | `-p --force {prompt}` |

Presets also set `cwd`: empty for `opencode` (the worktree is a positional argument), `{worktree}` for the rest.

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
| `{prompt}` | The full fix instructions, including the bug report |
| `{title}` | Job title, shown in logs |
| `{worktree}` | Absolute path to the created worktree |
| `{bugId}` | The bug ID |
| `{repo}` | `owner/repo` |
| `{issueId}` | Linked issue ID, empty if none |
| `{model}` | The configured model |

## Models

Models are separate from agents:

| Key | Used for | Default |
|---|---|---|
| `autofixModel` | The fix run | `anthropic/claude-haiku-4.5` |
| `prGenerateModel` | Drafting PR titles/bodies | falls back to `autofixModel` |
| `issueGenerateModel` | Drafting issue text | falls back to `autofixModel` |
| `scan.model` | Scan analysis | preset default |

Each accepts a per-repo override. Preset scan agents append `--model {model}` automatically; a custom agent only gets the model if `{model}` appears in its `args`.

## Timeout

```json
{ "defaults": { "autofixTimeout": "15m" } }
```

Accepts durations like `15m` or `1h`. Per-repo override wins.

## Running it

```sh
grom autofix <bug_id>            # create worktree, run the agent, keep logs
grom autofix <bug_id> --dry-run  # print what would run
grom autofix kill <bug_id>       # stop a running fix
```

The dashboard has the same action on bug detail, plus a live log tail. Autofix runs are listed as tasks and under `grom jobs`.

## Danger

Some presets disable the agent's safety prompts:

- `claude` passes `--dangerously-skip-permissions`.
- `gemini` passes `--yolo`.
- `cursor` passes `--force`.

That's required for non-interactive runs, and it means the agent can run any command. Worse, `{prompt}` expands from issue text, which is untrusted input on a public tracker. Only use these presets on repos and trackers you trust, and prefer a sandboxed agent when the issue source is public.

## Next

- [Scan](/config/scan) — the other place an agent runs
- [Fix a bug](/recipes/fix-a-bug)
