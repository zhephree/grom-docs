---
title: Deploy
description: Per-repo and per-environment deploy types, live probes, tags, and how deploy state shows up in the queue.
---

# Deploy

Deploy is configured per repo under `repos["owner/repo"].deploy`, with optional environments. The dashboard's **Config → Repos → Deploy** tab edits the targets; global environment names can be set in Config → Automation → Policy & defaults → Deploy.

```json
{
  "repos": {
    "myco/api": {
      "deploy": {
        "type": "ssh-pull",
        "host": "deploy@prod.example.com",
        "dir": "/srv/app",
        "post": "systemctl --user restart api"
      }
    }
  }
}
```

## Types

### `ssh-pull`

Pull on the remote host, then optionally run a post-command.

```json
{
  "deploy": {
    "type": "ssh-pull",
    "host": "deploy@prod.example.com",
    "dir": "/srv/app",
    "post": "systemctl --user restart app"
  }
}
```

Runs `ssh <host> "git -C <dir> pull --ff-only && <post>"`. The live probe is `ssh <host> "git -C <dir> rev-parse --short HEAD"`.

### `docker`

Pull images and recreate containers.

```json
{
  "deploy": {
    "type": "docker",
    "host": "deploy@prod.example.com",
    "dir": "/srv/app"
  }
}
```

Runs `ssh <host> "cd <dir> && docker compose pull && docker compose up -d"`. The live check is the same `git rev-parse` on the remote directory.

### `script`

Run a command locally.

```json
{
  "deploy": {
    "type": "script",
    "cmd": "npm run deploy",
    "statusProbeGit": true
  }
}
```

Runs `bash -c <cmd>` in the checkout. For the live probe, pick one:

- `statusProbeGit: true` — runs `git rev-parse --short HEAD` in the repo checkout (the config UI checkbox; no command to write).
- `statusProbe` — a custom shell command that prints the deployed sha. It also runs with the repo checkout as cwd, so it can't accidentally read grom's own HEAD.
- neither — live state falls back to `lastRun.ok` from the last successful `grom deploy`; nothing verifies the deploy actually took.

### `none`

Explicitly no deploy for that target. Shows as `none` / `unknown` and is skipped in the queue.

## Environments and per-env targets

`environments` lists staging/production-style targets (max 10; `[A-Za-z0-9][A-Za-z0-9-_]{0,31}`, no duplicates). Per-repo `environments` wins over `defaults.environments`.

Targets resolve per environment:

- `repos[repo].deploy` is the `Default` fallback every environment inherits.
- `repos[repo].deployByEnv[env]` overrides it for that environment.
- `grom deploy <repo> --env staging` limits a run; otherwise every configured environment deploys in order.

```json
{
  "environments": ["staging", "production"],
  "deploy": { "type": "ssh-pull", "host": "deploy@prod.example.com", "dir": "/srv/app" },
  "deployByEnv": {
    "staging": { "type": "ssh-pull", "host": "deploy@staging.example.com", "dir": "/srv/app", "auto": true }
  }
}
```

Deploy state is tracked per env (`lastRun.byEnv`, `overview.deployedShas`); top-level `ok`/`deployedSha` remain for the single-target case. Two environments sharing one script/status probe won't both be claimed deployed unless each actually matches.

### Autopilot batch deploy

`deploy.auto` / `deployByEnv[env].auto` (default `false`) opts a target into [autopilot](/config/autonomy) batch deploys. When a merge lands under autopilot, Grom marks the repo pending and sweeps it once the repo is quiet (no running merge/autofix/deploy task), with a 5-minute cooldown after failures. `grom deploy --pending` flushes manually; the task bar shows a pending-deploy row when one is waiting.

Manual bulk deploys ride the merge: `grom merge ... --deploy` and the single/bulk merge modal checkboxes run one deploy per repo that actually merged, across all its environments (bulk modal lists the envs).

## Running a deploy

```sh
grom deploy [<repo>]                # confirm, then run all configured envs
grom deploy <repo> --env staging    # limit to one env (repeatable / comma-separated)
grom deploy <repo> --yes            # skip the prompt
grom deploy <repo> --dry-run        # print the commands
grom deploy --pending               # flush pending autopilot deploys
```

The dashboard has a deploy action on the repo view and PR rail, with a deploy modal. The modal has its own **Tag** field (tag-first-then-deploy: empty = deploy only, dry run ignores it, background path tags synchronously then queues). `grom ship --deploy` deploys immediately after a successful merge; `--env <env>` limits the environment, `--strategy`, `--delete-branch`, `--force`, and `--dry-run` work as on `ship`.

Tag a release from the dashboard's release form (PR rail step 2b or repo card; press `t` to focus, Tab accepts the suggestion) or `GET|POST /api/tags`: list tags/suggest next version from `origin/<default>`, create an annotated tag and push (`BAD_NAME`/`BAD_SHA` 400, `TAG_EXISTS` 409, `TAG_AUTH` 502, `NO_CHECKOUT` 400).

## What the UI shows

Live deploy state is compared against the PR's merge commit, not shown as a bare sha:

- A merged PR turns its deploy step green and the env badge `live` only when the probed live sha matches the PR's merge commit (`mergeSha` mapped on every SCM provider).
- Otherwise the rail shows `merged as <pr-sha>` with a neutral `deployed` badge.
- An unmerged PR shows no live refs at all (the live sha is usually someone else's merge commit).
- The repo card shows `main <sha> · up to date` when main's head is the live commit.
- `overview.deployedTags` / `deployedTagLists` resolve the tag on each live sha (newest-created wins; `+n` lists the rest). A tag is picked over a short SHA everywhere; no fetch runs in the poll loop.

The full deploy command only appears in the deploy modal.

## Common gotchas

- **`ssh-pull` and `--ff-only`.** A dirty or diverged remote checkout fails the pull. That's a feature; clean it up on the host.
- **`script` without a probe.** Live state is only as honest as the last successful run. Add `statusProbeGit` or `statusProbe` when the deploy target exposes its SHA.
- **Deploy runs are recorded.** Successful runs stamp `lastRun` (and `lastRun.byEnv`), which is what the fallback reads.
- **Probe cwd.** Both `statusProbeGit` and `statusProbe` run in the repo checkout. `deploy.cmd` runs in the checkout too.

## Next

- [Recipes: ship a PR](/recipes/ship-a-pr)
- [Autonomy](/config/autonomy)
- [CLI reference](/reference/cli)
