---
layout: home

hero:
  name: Grom
  text: Everything passes through
  tagline: One queue for bugs → fix → PR → merge → deploy → close. Grom joins your bug source, your code host, your local checkouts, and your deploy into a single answer to "what needs attention?"
  image:
    src: /dashboard-queue.png
    alt: Grom dashboard queue view showing prioritized bugs across repos
  actions:
    - theme: brand
      text: Get started
      link: /guide/what-is-grom
    - theme: alt
      text: Configure
      link: /config/overview
    - theme: alt
      text: CLI reference
      link: /reference/cli

features:
  - title: Install and run
    details: Node 20+, git, and the CLI for your code host. One queue in about five minutes.
    link: /guide/install
    linkText: Install Grom
  - title: Configure per repo
    details: Mix bug sources and hosts per repo. GitHub issues in one checkout, Detail or Monday boards in another, GitLab next door.
    link: /config/overview
    linkText: Read the config guide
  - title: Automate the boring parts
    details: Autofix agents, autonomy profiles, PR chaperone, approvals, scan findings, deploy probes, and an MCP server for your assistant.
    link: /config/agents
    linkText: Agents and autofix
  - title: Safe by default
    details: Path-scoped approvals on the default branch, stale-base merge guard, stacked-parent branch protection, and recoverable merge failures.
    link: /config/pr-safety
    linkText: PR safety
---
