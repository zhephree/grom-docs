---
title: Install
description: Install the Grom CLI from npm or GitHub, verify it, and update it.
---

# Install

Grom runs on Node.js 20+ with git available (see [Requirements](/guide/requirements) for the optional host CLIs and agent CLIs).

```sh
npm install -g @zhephree/grom
```

The binary is called `grom`. Verify:

```sh
grom --version   # 0.4.0
grom --help
```

::: danger Don't run `npm install -g grom`
The unscoped name `grom` on the public npm registry belongs to an unrelated `0.0.0` placeholder package from 2014. `npm install -g grom` fetches that, not this project. Always install **`@zhephree/grom`**.
:::

## Try it without installing

```sh
npx @zhephree/grom --version
npx @zhephree/grom status
```

`npx` downloads the package into the cache and runs the single `grom` binary.

## Install from GitHub

To run the current `main` (or a release that isn't on npm yet):

```sh
npm install -g github:zhephree/grom
```

Grom has zero runtime dependencies and its dashboard fonts/highlighter are vendored, so npm just clones the repo and links the binary — no build, no install script.

## From a checkout (contributors)

```sh
git clone https://github.com/zhephree/grom.git
cd grom
npm link
```

`npm link` installs the local package globally and puts `grom` on your `PATH` as a symlink back to the checkout. Edits to the source take effect immediately — there's nothing to rebuild. Run `npm install` in the checkout only for the dev tools (`npm test`, `npm run format`, Playwright capture).

## Updating

```sh
npm install -g @zhephree/grom@latest
```

If the dashboard is running, restart it so the server picks up the new code and rebinds:

```sh
grom serve restart
```

For a linked checkout, `git pull` makes the new code live immediately; restart the dashboard the same way.

## Where things live

| What | Where |
|---|---|
| Config | `~/.config/grom/config.json` |
| Templates & instructions | `~/.config/grom/templates/`, `~/.config/grom/instructions/` |
| Cache (overview, state, tasks, scans, notifications) | `~/.cache/grom/` |
| Local grom issues | `~/.local/share/grom/issues/` |
| Serve log and pidfile | `~/.cache/grom/serve.log`, `~/.cache/grom/serve.pid` |

`XDG_CONFIG_HOME`, `XDG_CACHE_HOME`, and `XDG_DATA_HOME` are respected. On Windows the paths fall back to `%APPDATA%/grom` and `%LOCALAPPDATA%/grom`.

## Next

- [First run](/guide/first-run) — config, discovery, first queue
