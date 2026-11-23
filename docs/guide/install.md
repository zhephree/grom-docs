---
title: Install
description: Clone the repo and link the CLI. Grom is pre-release and not on npm.
---

# Install

Grom is pre-release, so it isn't published to npm. Install it from a checkout.

```sh
git clone git@github.com:zhephree/grom.git
cd grom
npm link
```

`npm link` installs the local package globally and puts `grom` on your `PATH` as a symlink back to the checkout. Edits to the source take effect immediately — there's nothing to rebuild.

Verify:

```sh
grom --help
```

You should see the command list and `grom 0.1.0` at the top.

::: danger Don't run `npm install -g grom`
The name `grom` on the public npm registry belongs to an unrelated `0.0.0` placeholder package from 2014. `npm install -g grom` fetches that, not this project. Use the clone + link flow above.
:::

## Without linking

You can always run the entry point directly:

```sh
git clone git@github.com:zhephree/grom.git
node grom/bin/grom status
```

This is useful for a one-off try, but every command gets longer, and the dashboard's `restart`/`stop` helpers expect a linked `grom`.

## Updating

```sh
cd grom
git pull
npm install    # only when package.json changes
```

Since `npm link` points at the checkout, the new code is live after the pull. If the dashboard is running, restart it:

```sh
grom serve restart
```

## Where things live

| What | Where |
|---|---|
| Config | `~/.config/grom/config.json` |
| Cache (overview, state, tasks, scans) | `~/.cache/grom/` |
| Local grom issues | `~/.local/share/grom/issues/` |
| Serve log and pidfile | `~/.cache/grom/serve.log`, `~/.cache/grom/serve.pid` |

`XDG_CONFIG_HOME`, `XDG_CACHE_HOME`, and `XDG_DATA_HOME` are respected. On Windows the paths fall back to `%APPDATA%/grom` and `%LOCALAPPDATA%/grom`.

## Next

- [First run](/guide/first-run) — write a config and get a queue
