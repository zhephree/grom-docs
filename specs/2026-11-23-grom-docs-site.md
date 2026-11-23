# grom docs site — spec

**Date:** 2026-11-23
**Status:** approved, ready for planning
**Goal:** a public, statically generated documentation site for grom covering install, configuration, and daily use — markdown-authored, no CMS, deployed on push.

**Non-goals (v1):** HTTP API reference, JSON output schemas, per-provider deep dives, versioned docs, migration guides, i18n, live config playground.

## Decisions

| Decision | Choice | Why |
|---|---|---|
| Generator | VitePress | markdown-native, local search built in, dark mode, trivial Pages deploy |
| Source repo | `grom-docs`, separate from grom | clean separation; grom's CI stays untouched |
| Repo visibility | private, GitHub **Pro** (Pages on private repos) | docs source stays private |
| Hosting | GitHub Pages via Actions | chosen over Cloudflare; no extra account |
| Domain | none yet — `zhephree.github.io/grom-docs/` | attach later via `CNAME` + `base: '/'` |
| Theme | match grom dashboard | reuse `tokens.css` semantics + self-hosted fonts |
| V1 content | getting started + config first | reference and recipes trail |
| Drift | design for it, don't automate | one-flag-per-row tables so a future `grom help` diff is mechanical |
| Landing | text hero + 3 entry cards | no asset maintenance |

## Repo layout

```
grom-docs/
├─ package.json
├─ .github/workflows/pages.yml
├─ README.md                 # authoring + deploy instructions for the site itself
├─ specs/                    # planning docs — OUTSIDE docs/ on purpose
└─ docs/                     # VitePress srcDir
   ├─ .vitepress/config.mts
   ├─ .vitepress/theme/index.ts
   ├─ .vitepress/theme/custom.css
   ├─ public/fonts/*.woff2
   ├─ index.md
   ├─ guide/  config/  reference/  recipes/
```

**Gotcha:** planning docs must not live under `docs/` — VitePress publishes every `.md` it finds there. Hence `specs/` at repo root.

## Content — v1 page inventory

**guide/**:
- `what-is-grom` — the queue, the join, why one tool
- `requirements` — node >= 20, `gh`; `glab` / `bb` / `detail` conditional
- `install` — clone + `npm link`; warning callout about the squatted npm name
- `first-run` — `grom init` → `scanRoots` → `grom repos --json` → `grom status`
- `dashboard` — queue, repo views, bug/PR detail, tasks, config
- `troubleshooting` — `grom doctor`, no repos discovered, `gh` unauthenticated, `validateConfig` failures

**config/**:
- `overview` — XDG paths, `.bak`, defaults→repos merge precedence
- `discovery` — `scanRoots`, `autoDiscover`, `maxAutoDiscovered`, `repos[].path`
- `bug-sources` — `detail` / `github` / `gitlab` / `forgejo` / `grom` / `scan`, `includeScmIssues`, `includeGromIssues`, `priorityLabels`
- `scm-hosts` — `hosts` map, merge strategy / gate / `autoMergeRisk`
- `agents` — presets, `{prompt}` `{title}` `{worktree}` `{bugId}` `{repo}` `{issueId}` `{model}`, timeouts
- `deploy` — `ssh-pull` / `docker` / `script` / `none`, `statusProbe`
- `scan` — categories, schedules, `minSeverity` / `minConfidence`, Jev verifier endpoints, daemon
- `notifications`
- `ui` — theme / palette / `showNavStats` / sounds
- `issue-keys` — `KEY-SRC-N`, `repos[].key`, ambiguity
- `env-vars` — `GROM_TOKEN` `GROM_HOST` `GROM_PORT` `FORGEJO_TOKEN` `TYPESAFE_API_KEY` `OPENCODE_API_KEY`
- `security` — token auth, reverse proxy, loopback bypass
- `mcp`

**reference/**:
- `cli` — commands grouped: daily · bugs · issues · worktree/autofix · pr · merge/ship/deploy · watch/jobs/logs · scan · admin
- `config-keys` — table: key, type, default, since
- `env-vars`

**recipes/**:
- `fix-a-bug`
- `ship-a-pr`

Every page: frontmatter `title` + `description`; pre-release banner injected globally. Command pages use `synopsis → flags table (one row per flag) → example → see also`.

## Theme

Override in `custom.css` against grom's `dashboard/styles/tokens.css` (no raw hexes outside the override block):

- brand: `--violet-600 #7c3aed`, hover `--violet-700 #6e0ff6`, dark `--violet-400 #a78bfa`
- surfaces: `#fff` / `--gray-50` / `--gray-100`; dark `--neutral-650 #191919` / `--neutral-800` / `--neutral-850`
- borders: `--border-default #e5e7eb`; dark `--border-dark #3d3d3d`
- text: `#111` / `#374151` / `#4b5563`
- fonts: Space Grotesk base, JetBrains Mono code; copy 400/500/600/700 + 400/500 mono, latin-only, `font-display: swap`, preload both 400s
- links: `--blue-600 #2563eb`; radius 10-14px to match `--radius-control` / `--radius-card`
- remove default VitePress footer/social chrome

## Deploy

`pages.yml`: push `main` → Node 22 → `npm ci` → `npm run docs:build` → `upload-pages-artifact docs/.vitepress/dist` → `deploy-pages`. Permissions `pages: write`, `id-token: write`, concurrency group. `base: '/grom-docs/'`. One-time: set Pages source to **GitHub Actions**.

## Edge cases

1. npm name squatted — never lead with `npm i -g grom`; that installs an unrelated 2014 placeholder package.
2. `base` mismatch — silent asset 404s. Preview locally with the real `base`.
3. Private repo, public site — Pro Pages output is world-readable even from a private repo.
4. Config drift — `config.example.json` is canonical; the key table must cover every top-level key, verified by hand in v1.
5. No screenshots in v1 — text-only landing; the dashboard page describes the UI rather than showing it. Playwright capture is a v2 upgrade.
6. Repo is not git-initialized yet — `git init`, private remote `zhephree/grom-docs`, push, then enable Pages.

## Verification

- `docs:build` clean; VitePress dead-link check on.
- Search returns correct hits for `scanRoots`, `GROM_TOKEN`, `grom ship`.
- Light + dark at 390 / 768 / 1440px; axe clean on landing + `reference/cli`.
- Clean-shell walkthrough: docs alone get a new machine from clone to `grom status` and `grom serve`.

## Handoff to Plan

Task sketch: scaffold → fonts + theme → landing → guide pages → config pages → reference tables → recipes → workflow + Pages enable → verification pass.

**Prerequisites before task 1:** GitHub Pro active, private `zhephree/grom-docs` remote created.
