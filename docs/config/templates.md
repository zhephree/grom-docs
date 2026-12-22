---
title: Templates and instructions
description: Shape generated PR/issue drafts with templates, extra instructions, and repo conventions.
---

# Templates and instructions

Grom drafts PR titles/bodies and issue text with a configured model or agent (and autofix/chaperone prompts) using three layers. Find the editable templates and instructions in **Config → Automation → Templates**.

## Templates

Body-structure templates live in:

```
~/.config/grom/templates/pr.md
~/.config/grom/templates/issues.md
```

Templates shape the markdown body headings only; they're limited to 50,000 characters each. Leave a template blank for the built-in default (PR: Summary / Changes / Testing; Issue: Description / Expected / Repro). The Templates tab has previews (rendered markdown), live character counters, and **Insert default template**.

## Extra instructions

Append formatting and project conventions on top of the built-in prompt:

| Scope | Path | Limit |
|---|---|---|
| Global PR | `~/.config/grom/instructions/pr.md` | 4,000 chars |
| Global issues | `~/.config/grom/instructions/issues.md` | 4,000 chars |
| Repo PR | `<checkout>/.grom/instructions/pr.md` | 4,000 chars |
| Repo issues | `<checkout>/.grom/instructions/issues.md` | 4,000 chars |

Repo files are realpath-guarded against escaping the checkout. `getPromptInstructions(repoPath, kind)` joins the global file then the repo file and injects it as a bracketed `<instructions>` block. Instructions override the style rules but never the JSON output contract, the no-tools preamble, or the rule about not inventing issue ids. Instruction text is part of the result cache key.

The same files are served by `GET|PUT /api/templates/{pr,issues}` alongside the templates (`{templates, instructions}`). Template and instruction edits share the global dirty bar / `⌘S` / leave guard; a partial failure updates only the saved half's baseline and names what failed.

## Repo conventions

Prompt builders also read repo conventions from the main checkout:

- `AGENTS.md` and `CLAUDE.md`
- `.grom/ship.md` (checked-in PR/fix follow-up conventions)

`.grom/ship.md` is read through a `path.relative` + realpath guard and capped at 4,000 characters. It is appended to PR and issue generation prompts and injected into the conflict-fix, stale-base repair, and checks-fix autofix prompts.

## What the draft model receives

- **PR template context:** repo, head → base, last 5 commits, diff stat, diff (first 2,000 chars), repo conventions, auto-close footer.
- **Issue template context:** repo, title, repo conventions.
- **Extra instructions:** follow for formatting/project conventions (never replace the JSON contract).

Generation routes are `POST /api/prs/generate` and `POST /api/issues/generate`. They use `prGenerateModel` / `issueGenerateModel` (falling back to `autofixModel`), strip `--auto` for one-shot opencode runs (`withOneShotModel`), use an ephemeral session, and clean it up afterward. Results cache for 5 minutes keyed on content, template, model, agent, and instructions (the modal prefetches; repeat clicks return `cached:true`).

Model fields accept `apple-fm` on macOS 26+ (on-device Foundation Model). See [Agents and autofix](/config/agents#apple-fm-local-apple-foundation-model).

## Next

- [Agents and autofix](/config/agents)
- [SCM hosts](/config/scm-hosts#pr-creation)
- [Scan](/config/scan) — scanner prompts are separate
