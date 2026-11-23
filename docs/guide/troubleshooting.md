---
title: Troubleshooting
description: Diagnostics, common setup failures, and how to get back to a known-good config.
---

# Troubleshooting

Start here:

```sh
grom doctor
```

It checks the config file, `scanRoots`, `git`, `ssh`, each host CLI, notifications, auth, and the serve port. Every line is `ok`, `warn`, or `fail`, and warnings explain what's degraded.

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

Every save keeps one rolling backup in the same directory (`config.json.bak`, previous version only).

## `gh` isn't authenticated

```sh
gh auth status
gh auth login
```

Grom shells out to `gh`, so it sees exactly what your shell sees. If it works in your terminal but not from the dashboard, the dashboard server may have been started in an environment without your `PATH` or token. Restart it from a normal shell session.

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

Overview data is cached in `~/.cache/grom/overview.json` and served for fast first paint before a live refresh. If a repo's numbers look frozen:

1. Check that the repo is still matched (`grom repos --json`).
2. Restart the server (`grom serve restart`).
3. If the cache itself is suspect, delete it and let it rebuild:

```sh
rm ~/.cache/grom/overview.json
```

The cache is disposable. Don't delete `~/.config` — that's your config.

## Deploy shows `unknown`

Live deploy state comes from a per-repo probe. `unknown` usually means:

- `deploy` is missing or `type: "none"`.
- An `ssh-pull` or `docker` probe couldn't reach the host.
- A `script` deploy has no `statusProbe`, and no successful `grom deploy` has recorded a `lastRun` yet.

See [Deploy](/config/deploy).

## A background task is stuck

```sh
grom jobs
grom logs <id> --tail
```

Kill it with `grom jobs kill <id>`. Task state lives in `~/.cache/grom/tasks/`; `grom clean` prunes terminal tasks.

## Starting over

Only if you mean it:

```sh
grom clean --dry-run     # inspect first
grom init --force        # rewrite config from the example
```

`grom clean` removes pruneable cache and task state. `grom init --force` overwrites the config — back it up first if it has real values.
