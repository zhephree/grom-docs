---
title: Discovery
description: How Grom finds local checkouts and matches them to repos.
---

# Discovery

Grom needs to know which local directories correspond to which `owner/repo`. It figures that out from git remotes. The dashboard's **Config → Discovery** page edits these settings; it is sourcing-only — scan roots, host overrides, and the global bug/code-host defaults.

## `scanRoots`

```json
{
  "scanRoots": ["~/Documents/projects", "~/Documents/webpages"]
}
```

Each root is walked **up to four levels deep** looking for `.git` directories. `~` expands. Missing directories are skipped with a warning from `grom doctor`; they aren't fatal.

At each `.git`, Grom runs `git remote get-url origin` and parses it:

```
git@github.com:zhephree/grom.git   → zhephree/grom
https://gitlab.com/myco/api.git    → myco/api
ssh://git@git.myco.com/team/app    → team/app  (host → forgejo via hosts)
```

The host determines the SCM kind via the [`hosts`](/config/scm-hosts) map, falling back to known public hosts.

## Auto-discovery vs explicit repos

Two modes, controlled by `defaults.autoDiscover` (default `true`):

| Mode | What gets tracked |
|---|---|
| `autoDiscover: true` | Every discovered local, up to `maxAutoDiscovered` (default 50), **plus** every explicit `repos` entry |
| `autoDiscover: false` | Only repos listed under `repos` |

```json
{
  "defaults": { "autoDiscover": true, "maxAutoDiscovered": 50 }
}
```

If you have thirty checkouts but only care about five, either turn auto-discovery off and list the five, or leave it on and accept the noise — the queue is filterable.

## `repos[].path`

Explicit entries can pin a checkout, which makes them work even outside `scanRoots`:

```json
{
  "repos": {
    "myco/api": { "path": "~/work/api" }
  }
}
```

`path` is also how you disambiguate when two checkouts share a `owner/repo` (a fork and a clone, say).

## Detail mode changes the source of truth

When `defaults.bugs` is `detail`, Grom asks the Detail CLI for its repo registry and matches your locals against that list. The Detail registry wins for Detail-sourced repos; local discovery only supplies paths.

Explicit `config.repos` entries whose `bugs` source is **not** detail (`github`, `gitlab`, `forgejo`, `grom`) stay tracked through their own provider, so mixed Detail + github/grom setups work and per-repo `bugs` overrides stay live. Detail-sourced config entries for repos Detail no longer lists are not revived, and auto-discovery stays out of detail mode. Switching modes can change the tracked repo count; Grom detects the baseline mode change and skips the transient-drop merge so repos don't disappear from the cache for a refresh cycle.

## Inspect what was found

```sh
grom repos --json
```

This prints the tracked set with paths. It's the fastest way to answer "why isn't this repo in my queue?" The dashboard's Config → Repos list adds discovered/configured tags, missing-path notes, and a search filter.

## Next

- [Repos](/config/repos)
- [Bug sources](/config/bug-sources)
- [SCM hosts](/config/scm-hosts)
