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

Works everywhere a bug ID works. Verbose, but unambiguous. The canonical reference for a repo without a key.

## Keyed form

```
KEY-TAG-N
```

Canonical references are uppercase (`KEY` and tag stored/displayed uppercase; parsing is case-insensitive):

| Reference | Repo | Source tag | Raw id |
|---|---|---|---|
| `MBED-GH-123` | mbedtls | `GH` (GitHub) | `gh-123` |
| `MBED-GL-42` | mbedtls | `GL` (GitLab) | `gl-42` |
| `MBED-FJ-7` | mbedtls | `FJ` (Forgejo) | `forgejo-7` |
| `GROM-GR-81` | grom | `GR` (local grom store) | `grom-81` |
| `ACME-MO-9` | acme | `MO` (Monday.com) | `monday-9` |
| `ACME-SCAN-dead-code-1a2b3c` | acme | `SCAN` (parse/pin only) | `scan-dead-code-1a2b3c` |

Source tags: `GH`, `GL`, `FJ`, `GR`, `MO`, and `SCAN` (parses/pins, never generated). Legacy lowercase `g` parses as `GR` and is never generated; all tag casing parses case-insensitively. There is no `GROM-123` sugar form — a two-token keyed id stays the bare grom store id, avoiding collisions between a repo key and tracker prefix.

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
- Must not be a source tag (`GH`, `GL`, `FJ`, `GR`, `G`, `MO`, `SCAN`).

If a key collides or looks like a source tag, validation rejects it. Leave the field empty and Grom derives a display key from the repo name — uppercase, stripped, truncated to five characters. If that derived key collides with another repo, a source tag, or is shorter than 2 chars, the derived key is dropped for all its holders and they fall back to qualified references (no numeric suffixes).

## Some IDs never need a key

- Detail IDs (`bug_abc123`) are globally unique already and never keyed.
- Local grom IDs (`grom-7`) stay bare in the canonical form; keyed `KEY-GR-7` parses.
- Scan findings display bare, since they're always shown in a repo context; `KEY-SCAN-<hash>` still parses and pins.
- Monday IDs are `monday-<itemId>` raw, `MO` keyed.

## Ambiguity is an error

If a bare ID matches more than one tracked repo, Grom refuses rather than guessing:

```
AMBIGUOUS: gh-12 matches 3 repos
```

The error carries the repo list; pick one with the qualified form or a key. Server routes map `AMBIGUOUS`/`BAD_KEY` to 400 with `repos`.

There's a hint cache so the same bare ID resolves consistently once disambiguated. It's only written on unique, explicit-repo, or keyed resolution: multi-homed bare ids are never cached, and keyed lookups cache the keyed form only — so a wrong guess or keyed lookup can't launder a bare id into a sticky wrong-repo hint.

## Where these work

Everywhere an ID is accepted:

```sh
grom bug show MBED-GH-123
grom bug show owner/repo#gh-123
grom bug close MBED-GH-123 -m "fixed in #456"
grom worktree MBED-GH-123
grom autofix MBED-GH-123
```

The dashboard shows keyed references in the queue and copies the canonical form from bug detail. MCP bug responses carry `keyedId`. The `owner/repo` keys list in the overview drives the table for the full matched set (so collisions fall back consistently).
