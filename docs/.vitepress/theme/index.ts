import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import { withBase } from 'vitepress'
import type { Theme } from 'vitepress'
import './custom.css'

function prereleaseBanner() {
	return h('div', { class: 'grom-prerelease', role: 'status' }, [
		h('span', { class: 'grom-prerelease__dot', 'aria-hidden': 'true' }),
		h('span', null, 'Grom is pre-release — not released, not in production. Breaking changes expected.'),
		h('a', { href: withBase('/guide/install') }, 'Install'),
	])
}

export default {
	extends: DefaultTheme,
	Layout() {
		return h(DefaultTheme.Layout, null, {
			'layout-top': () => prereleaseBanner(),
		})
	},
} satisfies Theme
