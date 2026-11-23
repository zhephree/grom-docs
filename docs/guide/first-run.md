---
title: First run
description: Write a config, discover your repos, and get your first queue.
---

# First run

Four commands get you from nothing to a queue.

## 1. Write a config

```sh
grom init
```

This copies `config.example.json` to `~/.config/grom/config.json`. It refuses to overwrite an existing config unless you pass `--force`.

The example ships with placeholder roots (`~/projects`, `~/code`) and a few fictional repos. Open it and set `scanRoots` to the directories that actually contain your checkouts:

```json
{
  "scanRoots": ["~/Documents/projects", "~/Documents/webpages"],
  "defaults": { "bugs": "github", "scm": "github" }
}
```

That's a valid minimal config. Everything else has a default.

::: tip
You can also start the dashboard (`grom serve`) and use the Config page to edit keys with labels and dropdowns instead of hand-editing JSON.
:::

## 2. Find your repos

```sh
grom repos --json
```

Grom walks each `scanRoots` entry up to four levels deep, finds `.git` directories, and reads `git remote get-url origin` to derive `owner/repo`.

With `defaults.autoDiscover` on (the default), discovered locals are tracked automatically, capped by `maxAutoDiscovered` (default 50). Set `autoDiscover: false` to track only repos you list explicitly under `repos`.

If a repo you expect is missing, it's almost always one of:

- The checkout is deeper than four levels below a root.
- Its remote isn't a recognized host (see [SCM hosts](/config/scm-hosts)).
- `maxAutoDiscovered` cut it off.

## 3. Check the queue

```sh
grom status
```

You should see a per-repo summary: open bugs, open PRs, deploy state. If you want to know *what to do next* rather than what exists:

```sh
grom next
```

## 4. Open the dashboard

```sh
grom serve
```

Then open [http://127.0.0.1:4747](http://127.0.0.1:4747).

`serve` binds loopback by default. `--host` and `--port` override the config; `GROM_HOST` and `GROM_PORT` sit between the flags and the config. To run it in the background:

```sh
grom serve            # background (pidfile + log in ~/.cache/grom)
grom serve status
grom serve restart
grom serve stop
```

## What good looks like

`grom status` across three repos should resemble:

```
zhephree/grom        3 bugs  2 PRs   live a1b2c3d
zhephree/504comedy   0 bugs  1 PR    unknown — never deployed
myco/api             7 bugs  0 PRs   live 9f8e7d6
```

Exact formatting will drift while pre-release, but the shape is the point: one line per repo, bugs and PRs counted, deploy state probed.

If the bug counts look wrong, the usual cause is the repo's `bugs` provider not being what you assumed. See [Bug sources](/config/bug-sources).

## Next

- [The dashboard](/guide/dashboard) — what each view does
- [Configuration overview](/config/overview) — how defaults and per-repo keys merge
- [Fix a bug](/recipes/fix-a-bug) — the full loop
