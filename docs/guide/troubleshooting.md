---
title: Troubleshooting
description: Diagnostics, common setup failures, and how to get back to a known-good config.
---

# Troubleshooting

Start here:

```sh
grom doctor
```

It checks the config file, `scanRoots`, `git`, `ssh`, each host CLI, the configured agent CLI(s), notifications, auth, approval policies, and the serving port. Every line is `ok`, `warn`, or `fail`, and warnings explain what's degraded.

## Nothing discovered

**Symptom:** `grom repos` is empty, or missing repos you know exist.

Check in this order:

1. **`scanRoots` points at the right directories.** `doctor` warns about a missing dir and skips it, which is easy to miss. Paths support `~`.
2. **Depth.** Discovery walks four levels below each root. A checkout at `~/code/company/team/product/repo` is five levels down and won't be found. Add a deeper root.
3. **Remote shape.** Grom derives `owner/repo` from `git remote get-url origin`. A remote that isn't a supported host (or has no origin) can't be matched. Check `git remote -v` in that checkout.
4. **`maxAutoDiscovered`.** With `autoDiscover: true`, only the first 50 locals are tracked by default. Raise it, or list the repo explicitly under `repos`.
5. **`autoDiscover: false`.** Then only explicit `repos` entries count. That's intentional.

## Config is rejected

Config validation is strict. Grom won't persist or load a config with an unknown value, wrong type, or impossible combination. The error names the key.

Do not hand-edit around it — the value is wrong. Fix the key, or restore the previous version:

```sh
mv ~/.config/grom/config.json.bak ~/.config/grom/config.json
```

Every save keeps one rolling backup in the same directory (`config.json.bak`, previous version only). The dashboard shows the same validation rules inline and in the Raw JSON page before saving.

## `gh` isn't authenticated

```sh
gh auth status
gh auth login
```

Grom shells out to `gh`, so it sees exactly what your shell sees. If it works in your terminal but not from the dashboard, the dashboard server may have been started in an environment without your `PATH` or token. Restart it from a normal shell session, or wire `GROM_TOKEN` / `GH_TOKEN` the way you run it.

## Port already in use

`doctor` warns when the serve host:port is taken. Either stop the other process:

```sh
grom serve stop
```

or move this instance:

```sh
grom serve --port 4848
```

## Dashboard loads but data is stale

Overview data is cached in `~/.cache/grom/overview.json` and in the server's memory (stale-while-revalidate for 15s by default; `GROM_OVERVIEW_CACHE_MS` changes it, `0` disables). The dashboard paints cached data fast and re-fetches live. If a repo's numbers look frozen:

1. Check that the repo is still matched (`grom repos --json`).
2. Use the topbar Refresh (forces a fresh build) or restart the server (`grom serve restart`).
3. If the cache itself is suspect, delete it and let it rebuild:

```sh
rm ~/.cache/grom/overview.json
```

The cache is disposable. Don't delete `~/.config` — that's your config.

## Deploy shows `unknown`

Live deploy state comes from a per-env probe. `unknown` usually means:

- `deploy` is missing or `type: "none"` for that environment.
- An `ssh-pull` or `docker` probe couldn't reach the host.
- A `script` deploy has no `statusProbeGit` / `statusProbe`, and no successful `grom deploy` has recorded a `lastRun` yet.
- The config uses environments (`environments` / `deployByEnv`) but that env has no target and inherits from nothing.

A PR that hasn't merged shows no live reference. After merge, a live sha only matches the PR's merge commit when the probe returns that exact commit; otherwise the rail reads `merged as <sha>` with a neutral deployed badge. See [Deploy](/config/deploy).

## A merge was refused

The merge gate and safety guards refuse before mutating anything:

| Code / message | Cause | Fix |
|---|---|---|
| Green gate | CI is red or pending, or required checks aren't green | Wait for checks, fix them, or force if you mean it |
| `STALE_BASE` | The branch reverted files the target already changed | From the dashboard choose **Repair branch** (restores `origin/<base>` files and force-pushes with lease), or **Merge anyway** with a written reason; force in the CLI is blunt |
| `APPROVALS_*` | `.grom/approvals.json` requires seats or blocks a path | Get approvals or satisfy the policy; `force` overrides enforce mode |
| `DELETE_PARENT_BRANCH` | Deleting the branch would close open stacked child PRs | Keep the branch, or pass `allowDeleteParentBranch` / confirm in the modal |
| `ALREADY_MERGED` / `ALREADY_CLOSED` | Preflight found the PR already terminal | Refresh the view |

Merge failures are recorded client-side per PR with a Retry action; transient GitHub merge errors retry once. See [PR safety](/config/pr-safety) and [Approvals](/config/approvals).

## A background task is stuck

```sh
grom jobs
grom logs <id> --tail
```

Kill it with `grom jobs kill <id>` (owned tasks) or `grom autofix kill <bug_id>`. Scans run inside the server process and refuse to be killed as tasks; stop the server or turn scan off. Task state lives in `~/.cache/grom/tasks/`; `grom clean` prunes terminal task dirs.

## Fix / autofix does nothing

Autofix, the chaperone, and scan need an agent CLI from your `PATH` (default: `opencode`). Check the command in `defaults.agent` (or the repo override) matches something installed:

```sh
which opencode   # or claude, codex, aider, gemini, cursor-agent
```

`grom doctor` reports the configured agent command as missing (with which field set it) but can't verify custom arg templates or whether the agent is authenticated. Run `grom autofix <id> --dry-run` to see the exact command and cwd before a real run. See [Agents and autofix](/config/agents).

## Starting over

Only if you mean it:

```sh
grom clean --dry-run     # inspect first
grom init --force        # overwrite config with clean defaults (previous saved as config.json.bak)
```

`grom clean` removes pruneable cache and task state. `grom init --force` overwrites the config with clean defaults (detecting existing checkout roots; no example repos) and backs up the previous file as `config.json.bak` — still restore/back it up first if it has real values.
