---
title: First run
description: Write a config, discover your repos, and get your first queue.
---

# First run

Four commands get you from install to a queue.

## 0. Authenticate your host CLI

The defaults use GitHub for both issues and PRs, so make sure `gh` is authenticated the way you'd use it yourself:

```sh
gh auth login
gh auth status
```

Using GitLab, Bitbucket, Forgejo, Monday, Detail, or a local-only queue? Install/config only the CLI or token your host needs — see [Requirements](/guide/requirements) and [Bug sources](/config/bug-sources).

## 1. Write a config

```sh
grom init
```

This writes a clean `~/.config/grom/config.json` with no example repos or fake hosts. It looks for common checkout folders you already have (`~/code`, `~/src`, `~/projects`, `~/dev`, `~/work`, `~/repos`, and a few document/developer paths) and adds the ones that exist to `scanRoots`. If none are found it leaves `scanRoots` empty and tells you where to add roots.

It refuses to overwrite an existing config unless you pass `--force` (the previous file is saved as `config.json.bak`). `config.example.json` in the repo stays the annotated reference, but `grom init` never copies it.

A minimal config is just the roots you care about — everything else has a default:

```json
{
  "scanRoots": ["~/Documents/projects", "~/Documents/webpages"],
  "defaults": { "bugs": "github", "scm": "github" }
}
```

::: tip
You can also start the dashboard (`grom serve`) and edit `scanRoots` and everything else in Config → Discovery / Repos instead of hand-editing JSON.
:::

## 2. Check your setup

```sh
grom doctor
```

`doctor` validates the config, checks each `scanRoots` directory, finds `git`/`ssh`, checks the host CLI(s) your config needs, probes the configured agent CLI(s) used by Fix/autofix/chaperone/scan, reports notification/auth/approval state, and checks whether the dashboard port is free. `grom doctor --json` gives the same checks machine-readable.

A missing agent CLI is only a warning — the queue, merges, closes, and dashboard work without one. It matters when you press Fix or enable scan.

## 3. Find your repos

```sh
grom repos --json
```

Grom walks each `scanRoots` entry up to four levels deep, finds `.git` directories, and reads `git remote get-url origin` to derive `owner/repo`.

With `defaults.autoDiscover` on (the default), discovered locals are tracked automatically, capped by `maxAutoDiscovered` (default 50). Set `autoDiscover: false` to track only repos you list explicitly under `repos`.

If a repo you expect is missing, it's almost always one of:

- The checkout is deeper than four levels below a root.
- Its remote isn't a recognized host (see [SCM hosts](/config/scm-hosts)).
- `maxAutoDiscovered` cut it off.

## 4. Check the queue

```sh
grom status
```

You should see a per-repo summary: open bugs, open PRs, deploy state. If you want to know *what to do next* rather than what exists:

```sh
grom next
```

## 5. Open the dashboard

```sh
grom serve
```

Then open [http://127.0.0.1:4747](http://127.0.0.1:4747). This runs in the foreground; `Ctrl+C` stops it.

`serve` binds loopback by default. `--host` and `--port` override the config; `GROM_HOST` and `GROM_PORT` sit between the flags and the config. To start/restart it as a detached background server (pidfile + log in `~/.cache/grom/`):

```sh
grom serve restart
grom serve status
grom serve stop
```

## What good looks like

`grom status` across three repos should resemble:

```
acme/web     3 bugs  2 PRs   live a1b2c3d (v1.4.0)
acme/api     7 bugs  0 PRs   live 9f8e7d6
acme/infra   0 bugs  1 PR    unknown — never deployed
```

Exact formatting will drift while pre-release, but the shape is the point: one line per repo, bugs and PRs counted, deploy state probed.

If the bug counts look wrong, the usual cause is the repo's `bugs` provider not being what you assumed. See [Bug sources](/config/bug-sources).

## Next

- [The dashboard](/guide/dashboard) — what each view does
- [Configuration overview](/config/overview) — how defaults and per-repo keys merge
- [Fix a bug](/recipes/fix-a-bug) — the full loop
