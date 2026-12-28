import { defineConfig } from 'vitepress'

// Privacy-friendly, cookieless page views. Create the site at
// https://www.goatcounter.com/signup and keep the code here in sync with the
// <code>.goatcounter.com subdomain.
const GOATCOUNTER_CODE = 'grom'

export default defineConfig({
	title: 'Grom',
	description:
		'One place for bugs → fix → PR → merge → deploy → close. Install, configure, and run Grom.',
	base: '/grom-docs/',
	cleanUrls: true,
	lastUpdated: true,

	head: [
		['link', { rel: 'icon', type: 'image/svg+xml', href: '/grom-docs/logo.svg' }],
		['meta', { name: 'theme-color', content: '#7c3aed' }],
		[
			'script',
			{
				async: true,
				src: 'https://gc.zgo.at/count.js',
				'data-goatcounter': `https://${GOATCOUNTER_CODE}.goatcounter.com/count`,
				'data-goatcounter-settings': JSON.stringify({ respect_dnt: true }),
			},
		],
	],

	markdown: {
		lineNumbers: true,
		theme: { light: 'github-light', dark: 'github-dark' },
	},

	sitemap: {
		hostname: 'https://zhephree.github.io/grom-docs/',
	},

	themeConfig: {
		logo: '/logo.svg',
		siteTitle: 'Grom',

		nav: [
			{ text: 'Guide', link: '/guide/what-is-grom' },
			{ text: 'Config', link: '/config/overview' },
			{ text: 'Reference', link: '/reference/cli' },
			{ text: 'Recipes', link: '/recipes/fix-a-bug' },
		],

		sidebar: {
			'/guide/': [
				{
					text: 'Getting started',
					items: [
						{ text: 'What is Grom?', link: '/guide/what-is-grom' },
						{ text: 'Requirements', link: '/guide/requirements' },
						{ text: 'Install', link: '/guide/install' },
						{ text: 'First run', link: '/guide/first-run' },
						{ text: 'The dashboard', link: '/guide/dashboard' },
						{ text: 'Troubleshooting', link: '/guide/troubleshooting' },
					],
				},
			],
			'/config/': [
				{
					text: 'Configuration',
					items: [
						{ text: 'Overview', link: '/config/overview' },
						{ text: 'Discovery', link: '/config/discovery' },
						{ text: 'Repos', link: '/config/repos' },
						{ text: 'Bug sources', link: '/config/bug-sources' },
						{ text: 'SCM hosts', link: '/config/scm-hosts' },
						{ text: 'Deploy', link: '/config/deploy' },
						{ text: 'Scan', link: '/config/scan' },
					],
				},
				{
					text: 'Automation',
					items: [
						{ text: 'Agents & autofix', link: '/config/agents' },
						{ text: 'Autonomy', link: '/config/autonomy' },
						{ text: 'PR chaperone', link: '/config/chaperone' },
						{ text: 'Approvals', link: '/config/approvals' },
						{ text: 'Templates & instructions', link: '/config/templates' },
						{ text: 'PR safety', link: '/config/pr-safety' },
					],
				},
				{
					text: 'More config',
					items: [
						{ text: 'Notifications', link: '/config/notifications' },
						{ text: 'Network', link: '/config/network' },
						{ text: 'Appearance & sounds', link: '/config/ui' },
						{ text: 'Shell log', link: '/config/shell-log' },
						{ text: 'Cleanup', link: '/config/cleanup' },
						{ text: 'Issue keys', link: '/config/issue-keys' },
						{ text: 'Environment variables', link: '/config/env-vars' },
						{ text: 'Security', link: '/config/security' },
						{ text: 'MCP server', link: '/config/mcp' },
					],
				},
			],
			'/reference/': [
				{
					text: 'Reference',
					items: [
						{ text: 'CLI commands', link: '/reference/cli' },
						{ text: 'Config keys', link: '/reference/config-keys' },
						{ text: 'Environment variables', link: '/reference/env-vars' },
					],
				},
			],
			'/recipes/': [
				{
					text: 'Recipes',
					items: [
						{ text: 'Fix a bug', link: '/recipes/fix-a-bug' },
						{ text: 'Ship a PR', link: '/recipes/ship-a-pr' },
					],
				},
			],
		},

		search: {
			provider: 'local',
			options: {
				detailedView: true,
			},
		},

		socialLinks: [{ icon: 'github', link: 'https://github.com/zhephree/grom' }],

		editLink: {
			pattern: 'https://github.com/zhephree/grom-docs/edit/main/docs/:path',
			text: 'Edit this page',
		},

		footer: {
			message: 'Pre-release software. No compatibility guarantees yet.',
			copyright: 'MIT licensed',
		},

		outline: { level: [2, 3] },

		docFooter: { prev: 'Previous', next: 'Next' },

		lastUpdated: {
			text: 'Updated',
			formatOptions: { dateStyle: 'medium', timeStyle: 'short' },
		},
	},
})
