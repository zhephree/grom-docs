# grom-docs update for public release

**Date:** 2026-12-20 (updated 2026-12-22)
**Status:** Pass A + Pass B merged in PR #1 (merge commit `a3fb90a`); 0.4.1 references bumped in PR #2. Version numbers removed from the banner/install example so future releases don't need a docs PR.
**Repo:** `zhephree/grom-docs` (going public, `main` at `a8a1981`, VitePress; live output currently 200 at `https://zhephree.github.io/grom-docs/`)
**Paired grom plan:** `/Users/geoffreygauchet/tools/grom/docs/brainstorms/2026-12-20-public-release-and-docs.md`
**Package name:** locked to **`@zhephree/grom`** (bin `grom`)

## Context

The site was written 2026-11-23 against grom around 641 tests. `grom` `main` has since had **185+ commits** (autonomy profiles, PR chaperone, path-scoped approvals, PR create CLI, bkt/bitbucket provider, Monday.com bug provider, stale-base guard, stacked PR indicators/guards, tags/release, deploy envs, prompt instructions layer, apple-fm models, persistent notifications, MCP `comment_pr`, shell-log ledger, component sandbox, config discovery/policy/notifications/network/appearance work, and the pending public-release work). The docs have real drift, not just missing polish. `npm run docs:build` currently succeeds, but a fresh reader would be misled in several places (wrong Bitbucket CLI, outdated issue-key tags, dashboard-only PR creation, wrong scan `action` defaults, wrong tool count, stale install instructions).

The paired grom plan changes behavior this site documents: `grom init` stops copying `config.example.json`, npm publishing under `@zhephree/grom` (or fallback), `grom doctor` agent check, dependency move (no runtime `npm install` needed), repo visibility. Do the docs edits after (or in lockstep with) those decisions; install page commands must match reality on publish day.

## Decisions (2026-12-22)

- **Two passes:** Pass A = mechanical sync with current grom `main` (starts now, independent of public-release code); Pass B = release-dependent docs (install/first-run/banner/README/etc.) lands when the grom PR/publish lands.
- **Sync guard:** add `scripts/check-docs-sync.mjs` in grom-docs (checks CLI synopsis coverage, config keys vs `config.example.json`/`DEFAULTS`, MCP tool names/count, bug-source enum, `--where` list) and run it in CI; add a `pull_request` trigger to `pages.yml` so docs PRs build before merge. Wire the cross-repo checkout job once grom is public (before that, run the script locally against a grom checkout).
- **Screenshot:** yes — one static dashboard queue screenshot in `docs/public/`, used on the landing hero and dashboard page, with real alt text.
- **Docs IA mirrors the current Config UI** (no config UI changes): Discovery, Repos (per-repo tabs Overview / Deploy / Automation / Scan), Automation (tabs Autofix / Policy & defaults / Templates / Scan & verify), Scanning, Notifications, Network, Appearance, Shell log, Cleanup, Raw JSON. New feature pages hang off the matching config concept: Approvals/Chaperone/Autonomy/Templates under Automation/safety; Monday under Bug sources (own page only if it grows large); PR safety guards as its own page or under ship recipe; add short Shell log and Cleanup coverage where missing.
- **Docs repo visibility:** **decided public** (2026-12-22) — `editLink` works, docs PRs/issues open, MIT `LICENSE` added; passed/pending visibility flip once this branch is reviewed.

## Verified drift checklist

Source of truth: current `grom` `main` (`node bin/grom --help`, `config.example.json`, `lib/config.mjs`, `lib/mcp/registry.mjs`, `dashboard/js/router.js`, `README.md`).

| Docs file | Problem / missing |
|---|---|
| `docs/guide/install.md` | Entire flow is clone + `npm link`. Add published install (`npm i -g @zhephree/grom` / `npx`), `npm i -g github:zhephree/grom` alternative, keep warning about squatted unscoped `grom`; update updating section (no npm install needed at runtime); description says "not on npm". |
| `docs/guide/requirements.md` | Lists `bb` as Bitbucket CLI — wrong, provider uses **`bkt`** (`bitbucket-cli`, `brew install bitbucket-cli`). Missing optional agent CLIs (opencode/claude/codex/aider/gemini/cursor) for Fix/scan; missing `bkt` install link; missing Monday.com as API-only with `MONDAY_API_TOKEN`/`MONDAY_TOKEN` env (no CLI). Platform notes claim Windows browser side works without the partial-support caveat (deploy uses bash/ssh, POSIX signals, systemd). |
| `docs/guide/first-run.md` | Says `grom init` copies `config.example.json` with placeholder roots and fictional repos, then asks user to edit. Must describe new clean-default init + detected existing roots + `grom doctor` step; add `grom serve`/dashboard path; remove stale `myco`/`zhephree` sample output or mark generic. |
| `docs/guide/what-is-grom.md` | Bitbucket row says `gh` / `bb` issues, `bb pr` — should be `bkt`; "fresh clone works with just gh" should become installed-with-`gh` wording; add Monday.com bug source (`bugs: monday`, boards via API/token, not default); add pointer to install page. |
| `docs/guide/dashboard.md` | Route table wrong: queue is `/` (not `/queue`), repo detail is `/repos/<owner/repo>`, PR detail `/prs/<repo>/<n>`, bug `/bugs/<ref>`, file `/repos/<repo>/file?path=&line=`, config sections `/config/<section>`. Missing current surfaces: stacked PR chips, command palette search, config sections (Discovery, Repos, Automation tabs policy/templates/scan, Scanning, Notification, Network, Appearance, Shell log, Cleanup, Raw JSON), create-PR banner/modal, task bar Dismiss/Clear finished behavior, persistent notification stack, PR merge states (`Merging…`/Queued), stale banner/patch refresh. Verify shortcuts (`Cmd/Ctrl+K`, `Ctrl+Shift+P`, `Esc`) and task bar/scan non-killable note. |
| `docs/guide/troubleshooting.md` | "`grom init --force` rewrite config from the example" wrong after init change. Deploy-unknown section missing `statusProbeGit`/`statusProbe`, env targeting/pending, lastRun fallback. Add new failure modes worth documenting: missing agent CLI (doctor), approvals block (`.grom/approvals.json`, shadow/enforce, stale decisions), `STALE_BASE` merge refusal + force reason/Repair branch, `DELETE_PARENT_BRANCH` for stacked children, overview cache/SWR behavior. |
| `docs/config/overview.md` | Says `grom init` copies annotated example wholesale — rewrite. Add missing top-level keys (`auth` if kept/documented, `ui` already listed) and mention new sections; per-repo precedence table missing `autonomy`, `chaperone`, `environments`, `deployByEnv`, `deploy.auto`, model `approverModel`; link new pages. |
| `docs/config/discovery.md` | Mostly accurate (depth 4, `autoDiscover`, `maxAutoDiscovered`, `repos[].path`). Update Detail-mode wording for `detailScopeRepos` (registry + non-detail explicit config repos; explicit non-detail entries stay live in detail mode) and cross-link config UI Discovery card. |
| `docs/config/bug-sources.md` | Status/priority/issue-id tables mostly right; verify Forgejo raw id is `forgejo-<n>`, keyed tags are `FJ`; mention local issue priority auto-inference and agent-claimed `in_progress` marker; cross-link issue status/actions; `createBug`/`updateBug` parity updated across six providers. **Add Monday.com bug source**: `bugs: "monday"` (not allowed in `defaults.bugs`), per-repo `monday {boardId, groupId?, statusColumnId? (default `status`), priorityColumnId?, statusLabels?}`, env-only token `MONDAY_API_TOKEN` (or `MONDAY_TOKEN`), ids `monday-<itemId>` + keyed tag `MO`, GraphQL API/`API-Version: 2026-10`, status mapped to canonical statuses via configured labels then Done/Stuck/Blocked/`is_done`, priority via column/labels, close/reopen sets status label (never archives), comments via Monday updates, create item + description, agent claim overlay, `MONDAY_TOKEN_MISSING` / `MONDAY_NOT_CONFIGURED`, doctor board/token check, dashboard source filter + repo-detail Monday fields. |
| `docs/config/scm-hosts.md` | Bitbucket row says `bb` (must be `bkt`). Says "PR creation lives in the dashboard, not the CLI" — wrong: `grom pr create` exists (also dashboard, generate, branch push validation, draft). Add `grom pr comment`, PR create section, `--push`/`--draft`/`--head`/`--base`; mention provider capabilities `bkt` and Bitbucket auto-merge unsupported; link PR safety/approvals/chaperone pages. |
| `docs/config/agents.md` | Presets table matches code (verify arg strings on edit). Missing: `approverModel`, correct default for `autofixModel` (DEFAULTS `null`, config.example shows `anthropic/claude-haiku-4.5`; verify effective fallback wording), apple-fm (`apple-fm`, aliases `apple`/`apple-local`, macOS 26+, Swift helper in `~/.cache/grom/bin`, supported fields `prGenerateModel`/`issueGenerateModel`/`approverModel`/`scan.verifierModel`/`scan.model`), prompt instructions/templates layer (new page), ephemeral sessions not needed in prose. Add `autofix --next`, `--concurrency`, `--autonomy` and link autonomy/chaperone pages. |
| `docs/config/deploy.md` | Missing `environments`, `deployByEnv`, `deploy.auto` (autopilot batch opt-in), `deploy.statusProbeGit`, `statusProbe` run in checkout, `grom deploy --env <env>` / `--pending`, bulk-merge/deploy modal, deploy modal Tag field/tag API, autopilot sweep/cooldown/`lastRun.byEnv`/`deployedShas`, live-sha comparison vs PR merge sha (`merged as <sha>`, deployed badge), tag display and repo-card `main <sha> · up to date`. Update "deploy action on repo view" to rail/modal/task-bar pending row. |
| `docs/config/scan.md` | `action` wrong: actual `pr` for `doc-drift`/`dead-code`, `issue` for `security`/`a11y`/`defects`; explain `pr` = auto-PR eligible, `issue` = staged issue. Missing `scan.limits` (`maxPRsPerDay`, `maxPRsPerTick`), `scan.keepPromoted`, per-repo scan overrides, apple-fm model option, promoted findings retire on merged PR/linked closure, auto-PR label semantics, `grom bug list --where scan`. |
| `docs/config/notifications.md` | Only documents auto/off/webhook. Add `type: command` (`cmd`, shell, placeholders — warn untrusted titles/shell injection), `type: exec` (`command` argv, no shell), `type: script` (`path`), validation rules, per-repo override; persistent action-required notifications (human-only blockers, `~/.cache/grom/notifications.json`, dashboard stack + Resolve/Dismiss, API endpoints); link sounds.
| `docs/config/env-vars.md` | Missing `GROM_APPROVER_TOKEN`, `GH_TOKEN`, `GITLAB_TOKEN`/`GLAB_TOKEN`, `MONDAY_API_TOKEN`/`MONDAY_TOKEN`, `GROM_SWIFTC`, `GROM_OVERVIEW_CACHE_MS`, and other verified user-facing env vars (audit `process.env` inventory; skip test-internal toggles or mark clearly). Sync with `reference/env-vars.md`. |
| `docs/config/issue-keys.md` | Tags/tag examples stale: canonical keyed form is `KEY-TAG-N` with uppercase `GH`/`GR`/`FJ`/`GL`/`MO` (+ `SCAN`); lowercase parses; legacy `g` parses as `GR`; examples `MBED-GH-123`, `GROM-GR-81`, `MBED-GL-42`; `GROM-g-54`/`MBED-gh-123` not canonical. Raw Monday ids `monday-<itemId>` tag `MO`. Key rules: 2–5 uppercase alnum, unique, not source tag (`GH/GL/FJ/G/GR/SCAN`); bare `grom-N` stays bare; ambiguity/hint-cache behavior confirmed. |
| `docs/config/ui.md` | Check defaults/keys against `config.example.json` + DEFAULTS (theme, priorityScheme, showNavStats, sounds + per-repo + localStorage precedence); no major drift found, just verify. |
| `docs/config/security.md` | Add `GROM_APPROVER_TOKEN` (separate reviewer identity for approver write), `MONDAY_API_TOKEN` env-only token, approvals policy pointer, server restart endpoint loopback-only if documented, persistent notifications note; keep proxy/auth content verified. |
| `docs/config/mcp.md` | Says "Sixteen tools" — actual **17** in `lib/mcp/registry.mjs`: `queue_overview`; bugs `list_bugs`, `get_bug`, `list_bug_comments`, `create_bug`, `update_bug`, `comment_bug`, `close_bug`, `reopen_bug`; PRs `list_prs`, `get_pr`, `list_pr_comments`, `comment_pr`, `create_pr`, `review_pr`, `close_pr`, `reopen_pr`. Add `comment_pr` row. Verify "no push/branch delete, review COMMENT-only, get_pr diff cap" claims. Skill install curl should include auth header note when token set. |
| `docs/reference/cli.md` | Significant drift: missing `grom pr create [--draft] [--push] [--head] [--base]`, `grom pr comment`, `grom chaperone` (`stop`), `grom approvals`; missing `merge --deploy`, `ship --env`, `deploy --env` (all envs listed per README, `--pending`), `autofix --autonomy/--next [N]/--concurrency`, `bug comment --agent`, `pr comment --agent`, `jobs kill`, `init` new behavior; common flags table missing `--env`, `--agent`, `--head`, `--base`, `--draft`, `--push`, `--max-rounds`, `--autonomy`, `--next`, `--concurrency`, `--pending`, `--full`, `--category`; `--where`/bug-source list now includes `monday`; align flag names with `node bin/grom --help` + parseArgs. |
| `docs/reference/config-keys.md` | Missing keys/defaults: `defaults.autonomy`, `defaults.chaperone` (`enabled`, `maxRounds`, `flakyChecks`), `defaults.environments`, `defaults.deploy`/`deployByEnv`, `repos[].autonomy`, `repos[].chaperone`, `repos[].environments`, `repos[].deployByEnv`, `repos[].monday` (`boardId`, `groupId`, `statusColumnId`, `priorityColumnId`, `statusLabels`), `repos[].notify`, `repos[].sounds`, `repos[].enabled`, `repos[].scan` (incl. per-category overrides), `deploy.auto`, `deploy.statusProbeGit`, `deploy.statusProbe`, `scan.model`/`scan.limits`/`scan.keepPromoted`/`scan.agent` object; note `defaults.bugs` cannot be `monday`; fix category `action` defaults (`pr` for doc-drift/dead-code, `issue` for others) and `minConfidence` defaults (`medium` for doc-drift too); verify `defaults.autofixModel` default; check `auth` key handling. Mirror `config.example.json` canonical keys. |
| `docs/reference/env-vars.md` | Sync with `config/env-vars.md` update; verify precedence and platform path table. |
| `docs/recipes/fix-a-bug.md` | Step 6 says PR creation is dashboard-only; add `grom pr create <repo> --head ... --base ... --title ... [--push] [--draft]` plus dashboard flow. Add autofix `--next`/`--autonomy` and chaperone/approvals pointers. Step 4/5/8 flags should match current CLI. |
| `docs/recipes/ship-a-pr.md` | Update ship/merge flags (`--env`, `--deploy`, `--strategy`, `--force`, `--delete-branch`), mention guards: stale base, approvals policy, delete-parent-branch refusal for stacked children; `deploy --pending`; auto-merge behavior by provider (Bitbucket unsupported); merge failure persistence. |
| `docs/index.md` | Hero feature card "Clone, link, init" → npm/GitHub install wording; feature copy should point at current requirements (Node 20+, git, host CLI; agent CLI optional). |
| `docs/.vitepress/theme/index.ts` | Banner says "not released, not in production" — update once public/npm-published to pre-release wording ("pre-release — APIs/config may change; no compatibility guarantees") while keeping install link. Verify `appearance`/theme consistency if touched. |
| `docs/.vitepress/config.mts` | Add sidebar entries for new pages below; nav unchanged; verify `editLink` target if repo stays private. |
| `README.md` | "grom is not on npm" / clone+link constraint is outdated after publish; update install guidance, repo visibility note (private repo vs public Pages), package name, fonts note still valid, ensure specs/ planning-doc rule kept. |
| `specs/2026-11-23-grom-docs-site.md` | Historical spec; leave or add a short "superseded/updated by" note if kept in public repo; do not treat as current truth. |

### Missing pages to add (sidebar in `docs/.vitepress/config.mts`; grouped like the Config UI)

These cover features since 2026-11-23 that currently have no home. Sidebar groups mirror Config: **Config** (Discovery, Repos, Bug sources, SCM hosts, Deploy, Scan) and **Automation** (Agents & autofix, Autonomy, PR chaperone, Approvals, Templates & instructions), plus Network/Security/MCP, Appearance, Shell log/Cleanup as needed. `docs/.vitepress/config.mts` sidebar is the one to update; keep existing URLs where possible.

- `docs/config/monday.md` (or a substantial dedicated section in `bug-sources.md` if not its own page) — Monday.com bug provider: board id/group, status/priority columns and `statusLabels` mapping, env-only token, API client/id shape `monday-<id>`/`MO`, close/reopen/comment/create behavior, overlay claim, doctor diagnostics, dashboard repo fields.
- `docs/config/autonomy.md` — `observe|assist|autopilot`, chain ceiling vs `autoMergeRisk`, per-issue override (`grom autofix --autonomy`, autofix job), batch autofix drain (`--next`, `--concurrency`, 2/repo default, Fix menu profiles), post-merge close/cleanup, autopilot batch deploy (`deploy.auto`, sweeps, quiet check, cooldown, `grom deploy --pending`, task bar row).
- `docs/config/chaperone.md` — opt-in PR watch loop (`defaults.chaperone`/per-repo `{enabled, maxRounds 1-10 default 3, flakyChecks}`), `grom chaperone <repo> <pr>` / `stop`, dashboard rail buttons, rounds, conflict/checks/review handling, needs-human, flaky reruns, isolated worktree/sessions, task type.
- `docs/config/approvals.md` — path-scoped `.grom/approvals.json` read from default branch: `mode shadow|enforce`, `minSeats`, `rules[{name, paths, action approve|comment|block, seats, override:{seats, when:'review-clean'}}]`, strictest rule wins, author counts as seat, hard block force-only, stale decisions, `approvalDecision` on overview/PR view, separate approver agent (`approverModel`, `GROM_APPROVER_TOKEN`, `grom approvals`, `POST /api/approvals/run`, shadow default, write behavior), `grom doctor` policy report.
- `docs/config/templates.md` ("Templates & instructions") — `~/.config/grom/templates/{pr,issues}.md` via Config → Automation → Templates, global `~/.config/grom/instructions/{pr,issues}.md` + repo `.grom/instructions/{pr,issues}.md` (override style not output contract, 4000-char cap), `.grom/ship.md` repo conventions injected into prompts, ephemeral agent sessions; apple-fm for generate/approver models (if not fully in agents page).
- `docs/config/pr-safety.md` (or a `guide/pr-lifecycle.md`) — stacked PR chips (`child of #N` / `parent of #N`), delete-parent-branch guard (`DELETE_PARENT_BRANCH`, `allowDeleteParentBranch`), stale-base guard (flags, `STALE_BASE`, `staleBaseReason`, Repair branch/Merge anyway, CLI `--force` distinction), auto-merge waiting/cancel, merge failure persistence/retry, PR create branch validation, merged/closed/queued UI states. Alternatively fold into `scm-hosts.md`/`recipes/ship-a-pr.md` if you want fewer pages; sidebar must include wherever it lands.

## Work plan

### Phase 0 — decisions & freeze inputs

- Package name is **locked: `@zhephree/grom`**; install/first-run pages (Pass B) wait for final grom behavior.
- Decide grom-docs repo visibility (decided public; benefit case: working edit links, docs PRs/issues, MIT LICENSE); `editLink` stays.
- Pass A completed on branch `docs/pass-a-sync`: guide requirements/what-is/dashboard/troubleshooting, all config pages + new repos/autonomy/chaperone/approvals/templates/pr-safety/network/shell-log/cleanup pages, reference cli/config-keys/env-vars, recipes, landing + screenshot, sync script + PR CI build, LICENSE/README/sidebar. Verified `docs:check-sync` ok and `docs:build` clean.
- Pass B merged in PR #1: `install` page (npm/GitHub/npx/link/update + squatted-name callout), `first-run` (new clean `grom init`, `grom doctor`, generic status examples, correct foreground/background serve behavior), theme banner wording (current version public pre-release), README constraints (published), requirements/troubleshooting doctor agent-CLI checks, config overview init wording, reference/cli serve wording. Follow-up bump to 0.4.1 after fixing `VERSION` to read package.json.
- Do not edit `docs/`-adjacent planning files until ready; planning notes must stay in `specs/` (VitePress publishes everything under `docs/`).
- Work on a branch/worktree in grom-docs (repo is on `main`); don't commit until asked.

### Phase 1 — getting started & landing (Pass B mostly; landing/dashboard copy can start in Pass A)

1. `docs/index.md`: install card copy (npm/GitHub install, Node 20+/git/host CLI, optional agent CLI), hero screenshot, optional new feature cards for autonomy/chaperone/approvals/safety if kept short.
2. `docs/guide/install.md`: rewrite for published `@zhephree/grom` + GitHub install + contributor link; update updating/where-things-live; add `grom init` clean-default note; keep squatted-name danger callout; quick-start block at top.
3. `docs/guide/requirements.md`: fix `bkt`, add optional agent CLIs, platform caveats, doctor tips; sync with README.
4. `docs/guide/first-run.md`: rewrite init step per new behavior; add `grom doctor`; verify `repos --json`, `status`, `next`, `serve` and sample output generic.
5. `docs/guide/what-is-grom.md`: `bkt`, install pointer, table check.
6. `docs/guide/dashboard.md`: correct routes, config sections, keyboard, current UI features; keep concise.
7. `docs/guide/troubleshooting.md`: init wording, deploy/statusProbe/env, new blockers (stale base, approvals, parent branch, agent, cache), cross-links.
8. `docs/.vitepress/theme/index.ts`: pre-release banner wording for post-publish.

### Phase 2 — config pages

Update in this order (each cross-links new pages):
- `config/overview.md` (init change, precedence, new keys, links)
- `config/discovery.md` (Detail-scope wording)
- `config/bug-sources.md` (verify IDs/tags/statuses, add Monday)
- `config/monday.md` (new page if split from bug-sources)
- `config/scm-hosts.md` (`bkt`, CLI PR creation, capabilities)
- `config/agents.md` (models, apple-fm, autofix flags, links)
- `config/deploy.md` (envs, deployByEnv, auto, probes, tags, `--env`/`--pending`, live semantics)
- `config/scan.md` (actions/defaults, limits, keepPromoted, per-repo, retire-on-merge, apple-fm)
- `config/notifications.md` (command/exec/script warning, persistent notifications)
- `config/env-vars.md` + `config/security.md` (new env vars incl. approver token, approvals link)
- `config/issue-keys.md` (canonical uppercase tags, `gr`/legacy `g`, examples)
- `config/mcp.md` (17 tools incl. `comment_pr`, skill install/curl auth)
- `config/ui.md` (verify against config/DEFAULTS)
- Add new pages: `config/autonomy.md`, `config/chaperone.md`, `config/approvals.md`, `config/templates.md`, `config/pr-safety.md` (or chosen placement) with frontmatter and cross-links from overview/agents/deploy/scm.

### Phase 3 — reference pages

1. `reference/cli.md`: sync synopsis/command groups/flags with `node bin/grom --help` + `lib/cmd/shared.mjs` parseArgs; add missing commands/flags listed in drift table; keep "one row per flag" rule.
2. `reference/config-keys.md`: rebuild tables from `config.example.json` + `DEFAULTS`/`validateConfig`; correct category defaults and per-repo keys; include new keys; add `auth` decision.
3. `reference/env-vars.md`: sync with `config/env-vars.md`; verify precedence block.

### Phase 4 — recipes

- `recipes/fix-a-bug.md`: add `grom pr create` path, autofix flags/autonomy, chaperone/approvals pointers, sheet details.
- `recipes/ship-a-pr.md`: flags, guards (stale base/approvals/parent branch), auto-merge waiting/queues, deploy env/pending, merge failure persistence.

### Phase 5 — site config, README, specs

- `docs/.vitepress/config.mts`: sidebar entries for new/changed pages (Guide / Config / Reference / Recipes), verify internal links (VitePress fails on dead links); `editLink` per visibility decision; title/description still accurate.
- `README.md`: update install/npm/visibility constraints; update "Known constraints" section; keep fonts sync instructions; mention `specs/` plan files.
- `specs/2026-11-23-grom-docs-site.md`: optional note that content inventory/visibility constraints are superseded by this plan; don't rewrite history.

## Verification (grom-docs)

1. `npm run docs:build` succeeds with dead-link check (zero dead internal links); `docs/.vitepress/dist` builds cleanly.
2. `docs:dev`/`docs:preview` smoke test: `/grom-docs/` loads with assets/fonts/logo at the real base; new pages reachable from sidebar and search; light/dark quick check (theme unchanged unless banner/CSS touched).
3. Stale-string grep over `docs/` and `README.md` (excluding cache/dist/node_modules): confirm none remain for `npm link` as the primary install, `"not on npm"`/`"not published"`, `"Clone"` install wording, ` bb ` CLI, `"Sixteen"`, `"dashboard-only"`/`"PR creation"` old wording, lowercase keyed examples (`GROM-g-`, `MBED-gh-`), `"not released"` banner, old action default claim, old init "copies config.example.json".
4. Cross-check inventory: every config key in `config.example.json` + `DEFAULTS` appears in `reference/config-keys.md`; every synopsis line/flags group in `node bin/grom --help` appears in `reference/cli.md`; every MCP tool in `lib/mcp/registry.mjs` (17) appears in `config/mcp.md`; every env var in env pages traced to code/README; all sidebar links point to existing pages and every docs page is linked from sidebar/nav.
5. Cross-repo consistency: all install commands/paths match the grom README and actual npm package name; behavior statements (`init`, `doctor`, agent check, `deploy`, `scan` actions, tags) match current grom code after the grom plan lands.
6. No new files under `docs/` that are planning notes; `specs/` only. No build cache/dist committed.

## Out of scope

- Versioned docs, i18n, custom domain, migration guides.
- API endpoint reference beyond gaps already covered in config/security pages.
- Changing theme tokens (unless the banner/alert update or screenshot capture requires it).
- Changing grom's Config UI (only docs follow its current grouping).
