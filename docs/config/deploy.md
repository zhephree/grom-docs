---
title: Deploy
description: Per-repo deploy types, live probes, and how deploy state shows up in the queue.
---

# Deploy

Deploy is configured per repo under `repos["owner/repo"].deploy`. There's no global default, because every repo ships differently.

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
    "statusProbe": "git rev-parse --short HEAD"
  }
}
```

Runs `bash -c <cmd>` in the checkout. If you set `statusProbe`, Grom runs `bash -c <statusProbe>` and expects it to print the deployed SHA. Without a probe, live state falls back to `lastRun.ok` — a successful `grom deploy` flips it to live; nothing verifies the deploy actually took.

### `none`

Explicitly no deploy. Shows as `none` / `unknown` and is skipped in the queue.

## What the UI shows

The full deploy command only appears in the deploy modal. Rails and list rows show:

- the deployed SHA plus `✓` when a probe succeeds, or
- `unknown — last run` when it doesn't.

This is deliberate: the queue should answer "is it live?", not show you a command you didn't ask for.

## Running a deploy

```sh
grom deploy <repo>              # confirm, then run
grom deploy <repo> --dry-run    # print the commands
grom deploy <repo> --yes        # skip the prompt
```

The dashboard has a deploy action on the repo view. `grom ship --deploy` deploys immediately after a successful merge; without `--deploy`, `ship` only prints the hint.

## Common gotchas

- **`ssh-pull` and `--ff-only`.** A dirty or diverged remote checkout fails the pull. That's a feature; clean it up on the host.
- **`script` without a probe.** Live state is only as honest as the last successful run. Add a `statusProbe` when the deploy target exposes its SHA.
- **Deploy runs are recorded.** Successful runs stamp `lastRun`, which is what the fallback reads.

## Next

- [Recipes: ship a PR](/recipes/ship-a-pr)
- [CLI reference](/reference/cli)
