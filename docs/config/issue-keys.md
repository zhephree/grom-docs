---
title: Issue keys
description: Canonical bug references, repo keys, and how ambiguity is resolved.
---

# Issue keys

Bug IDs are only unique within a repo. `gh-12` exists in every GitHub repo you track. Grom has two ways to disambiguate: qualify the repo, or assign a key.

## Qualified form

```
owner/repo#gh-12
```

Works everywhere a bug ID works. Verbose, but always unambiguous.

## Keyed form

```
KEY-SRC-N
```

Examples:

| Reference | Repo | Source | Issue |
|---|---|---|---|
| `MBED-gh-123` | mbedtls | GitHub | 123 |
| `MBED-gl-42` | mbedtls | GitLab | 42 |
| `GROM-g-54` | grom | local grom store | 54 |

Source tags: `gh`, `gl`, `fj`, `g`. `scan` parses too, for pinned scan findings.

Parsing is by shape, not casing: three dash-separated tokens is a keyed reference; two tokens with a known source prefix is a bare ID.

## `repos[].key`

Set a key per repo:

```json
{
  "repos": {
    "ARMmbed/mbedtls": { "key": "MBED" }
  }
}
```

Rules:

- 2–5 uppercase alphanumeric characters.
- Unique across all repos.
- Must not be a source tag (`GH`, `GL`, `FJ`, `G`, `SCAN`).

If a key collides or looks like a source tag, validation rejects it. Leave the field empty and Grom derives a display key from the repo name — uppercase, stripped, truncated to five characters. If that derived key collides with another repo, both repos drop the key and fall back to qualified references.

## Some IDs never need a key

- Detail IDs (`bug_abc123`) are globally unique already.
- Local grom IDs (`grom-7`) stay bare — `GROM-123` sugar is deliberately not a thing, because it would collide with a repo key.

Scan findings display bare, since they're always shown in a repo context, but `KEY-scan-<hash>` still parses and pins.

## Ambiguity is an error

If a bare ID matches more than one tracked repo, Grom refuses rather than guessing:

```
AMBIGUOUS: gh-12 matches 3 repos
```

The error carries the repo list; pick one with the qualified form or a key.

There's a small hint cache so the same bare ID resolves consistently once you've disambiguated it. It's only written when resolution was unique, explicit, or keyed — a wrong guess can't stick.

## Where these work

Everywhere an ID is accepted:

```sh
grom bug show MBED-gh-123
grom bug show owner/repo#gh-123
grom bug close MBED-gh-123 -m "fixed in #456"
grom worktree MBED-gh-123
grom autofix MBED-gh-123
```

The dashboard shows keyed references in the queue and copies the canonical form from bug detail.
