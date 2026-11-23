# grom-docs

The documentation site for [grom](https://github.com/zhephree/grom). VitePress, markdown only, no CMS.

Live at <https://zhephree.github.io/grom-docs/>.

## Run it

```sh
npm install
npm run docs:dev
```

Dev server: <http://localhost:5173/grom-docs/>. Yes, the base path is there in dev too — that's deliberate, so a wrong `base` fails locally rather than in production.

## Build and preview

```sh
npm run docs:build     # → docs/.vitepress/dist
npm run docs:preview   # serves the built output, base included
```

The build fails on dead internal links. That's the main safety net; don't disable it.

## Adding a page

1. Create the markdown file under `docs/guide/`, `docs/config/`, `docs/reference/`, or `docs/recipes/`.
2. Add `title` and `description` to the frontmatter.
3. Add it to the matching sidebar in `docs/.vitepress/config.mts`.

```md
---
title: Deploy targets
description: What each deploy type runs.
---

# Deploy targets
```

VitePress publishes every `.md` file under `docs/`. That's why planning notes live in `specs/` at the repo root instead.

Links inside markdown are root-relative and **without** the base:

```md
[Security](/config/security)
```

VitePress prefixes `/grom-docs/` at build time.

## Structure

```
docs/
├─ .vitepress/
│  ├─ config.mts          # base, nav, sidebar, search, sitemap
│  └─ theme/
│     ├─ index.ts         # extends the default theme, adds the pre-release banner
│     ├─ custom.css       # grom tokens → VitePress variables, fonts
│     └─ fonts/           # woff2, copied from the grom dashboard
├─ public/logo.svg
├─ guide/  config/  reference/  recipes/
└─ index.md
```

## Theme

`custom.css` maps grom's `dashboard/styles/tokens.css` values onto VitePress' `--vp-*` variables. Every raw hex lives in the `--gm-*` block at the top; component rules only reference those or `--vp-*`.

Fonts are byte-identical per family (Space Grotesk and JetBrains Mono ship one variable-ish file per weight), so Vite dedupes them into one hashed asset each. To update fonts, copy the `-latin.woff2` files from the grom repo's `dashboard/fonts/` into `docs/.vitepress/theme/fonts/`.

## Deploy

Push to `main`. `.github/workflows/pages.yml` builds and publishes through GitHub Actions.

One-time setup on a fresh repo:

1. Settings → Pages → **Source: GitHub Actions**.
2. Push to `main`.

The repo is private; the published site is public. GitHub Pages output from a private repo is world-readable on Pro (private Pages is Enterprise-only). Keep that in mind before adding internal-only notes.

## Known constraints

- **`base` is `/grom-docs/`.** If the repo is renamed or a custom domain is attached, change it in `config.mts` (to `/` for a domain, plus a `CNAME` file in `docs/public/`).
- **grom is not on npm.** The install page leads with clone + `npm link` for a reason: `npm install -g grom` fetches an unrelated 2014 placeholder package.
- **Pre-release.** Nothing here should promise stability.
