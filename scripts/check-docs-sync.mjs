#!/usr/bin/env node
// Cross-repo docs drift check: compares the docs site against a grom checkout.
// Usage: node scripts/check-docs-sync.mjs --grom /path/to/grom
// In CI: node scripts/check-docs-sync.mjs --grom .grom-src

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOCS_ROOT = path.resolve(__dirname, '..');

function argValue(name) {
	const i = process.argv.indexOf(name);
	return i !== -1 ? process.argv[i + 1] : null;
}

const gromArg = argValue('--grom') || process.env.GROM_REPO;
if (!gromArg) {
	console.error('usage: node scripts/check-docs-sync.mjs --grom <path-to-grom-checkout>');
	process.exit(2);
}
const GROM = path.resolve(gromArg);
if (!fs.existsSync(path.join(GROM, 'package.json'))) {
	console.error(`not a grom checkout: ${GROM}`);
	process.exit(2);
}

const failures = [];
function fail(group, missing) {
	if (missing.length) failures.push({ group, missing: [...new Set(missing)].sort() });
}
function readDoc(rel) {
	return fs.readFileSync(path.join(DOCS_ROOT, rel), 'utf8');
}
function hasToken(text, token) {
	return text.includes(token);
}

function runGrom(args, env = {}) {
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'grom-docs-sync-'));
	const res = spawnSync(process.execPath, ['--no-warnings', path.join(GROM, 'bin/grom'), ...args], {
		cwd: GROM,
		encoding: 'utf8',
		timeout: 30000,
		env: {
			...process.env,
			HOME: tmp,
			XDG_CONFIG_HOME: path.join(tmp, 'config'),
			XDG_CACHE_HOME: path.join(tmp, 'cache'),
			XDG_DATA_HOME: path.join(tmp, 'data'),
			...env,
		},
	});
	fs.rmSync(tmp, { recursive: true, force: true });
	return res;
}

// ---- CLI synopsis + flags ----
const help = runGrom(['--help']);
if (help.status !== 0) {
	console.error(`could not run grom --help: ${help.stderr || help.error}`);
	process.exit(2);
}
const helpText = help.stdout;
const cliDoc = readDoc('docs/reference/cli.md');

const commands = new Set();
const flags = new Set();
for (const line of helpText.split('\n')) {
	const m = line.match(/^\s+grom\s+(.+)$/);
	if (m) {
		const body = m[1].trim();
		// flags anywhere on the line (and in the Options block below)
		for (const fm of body.matchAll(/--[a-z][a-z0-9-]*/g)) flags.add(fm[0]);
		const words = body.split(/\s+/);
		const prefix = [];
		for (const w of words) {
			if (/^[a-z][a-z0-9-]*$/.test(w)) prefix.push(w);
			else break;
		}
		if (prefix.length) commands.add(prefix.join(' '));
	} else {
		for (const fm of line.matchAll(/--[a-z][a-z0-9-]*/g)) flags.add(fm[0]);
	}
}
fail('CLI commands missing from reference/cli.md', [...commands].filter((c) => !hasToken(cliDoc, `grom ${c}`)));
fail('CLI flags missing from reference/cli.md', [...flags].filter((f) => !hasToken(cliDoc, f)));

// ---- Config keys ----
const example = JSON.parse(fs.readFileSync(path.join(GROM, 'config.example.json'), 'utf8'));
const defaultsScript = `
import { loadConfig } from ${JSON.stringify(path.join(GROM, 'lib/config.mjs'))};
console.log(JSON.stringify(loadConfig()));
`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'grom-docs-sync-'));
const defaultsRes = spawnSync(process.execPath, ['--no-warnings', '--input-type=module', '-e', defaultsScript], {
	cwd: GROM,
	encoding: 'utf8',
	timeout: 30000,
	env: { ...process.env, HOME: tmp, XDG_CONFIG_HOME: path.join(tmp, 'config'), XDG_CACHE_HOME: path.join(tmp, 'cache') },
});
fs.rmSync(tmp, { recursive: true, force: true });
if (defaultsRes.status !== 0) {
	console.error(`could not load defaults: ${defaultsRes.stderr || defaultsRes.error}`);
	process.exit(2);
}
const defaults = JSON.parse(defaultsRes.stdout);
const configKeysDoc = readDoc('docs/reference/config-keys.md');

const expectedKeys = new Set();
const SCALAR_TOP = ['scanRoots', 'hosts', 'serve', 'notify', 'mcp', 'defaults', 'repos', 'scan', 'ui'];
for (const key of SCALAR_TOP) {
	if (key in example || key in defaults) expectedKeys.add(key);
}
function walk(obj, prefix, depth = 0) {
	if (!obj || typeof obj !== 'object' || Array.isArray(obj) || depth > 3) return;
	for (const [k, v] of Object.entries(obj)) {
		if (k.startsWith('_')) continue;
		if (prefix === 'repos' || prefix === 'hosts' || prefix === 'deployByEnv' || prefix === 'priorityLabels' || prefix === 'statusLabels') continue;
		if (k === 'categories' && prefix === 'scan') {
			expectedKeys.add('scan.categories');
			continue;
		}
		const token = prefix ? `${prefix}.${k}` : k;
		if (v && typeof v === 'object' && !Array.isArray(v)) {
			// keep parent + recurse for object-shaped settings
			expectedKeys.add(token);
			walk(v, token, depth + 1);
		} else if (k !== 'strategy' || prefix !== 'merge') {
			expectedKeys.add(token);
		}
	}
}
walk({ serve: example.serve || defaults.serve }, '');
walk({ mcp: example.mcp || defaults.mcp }, '');
walk({ defaults: defaults.defaults }, '');
walk({ defaults: example.defaults }, '');
walk({ scan: defaults.scan }, '');
walk({ ui: defaults.ui }, '');
walk({ ui: example.ui }, '');
walk({ auth: defaults.auth }, '');
// merge strategy may be a shorthand string; make sure docs include it explicitly
expectedKeys.add('defaults.merge.strategy');

// categories: every category name + every sub-key
for (const cat of Object.keys(defaults.scan?.categories || {})) {
	if (!hasToken(configKeysDoc, cat)) expectedKeys.add(`category:${cat}`);
	for (const k of Object.keys(defaults.scan.categories[cat] || {})) {
		expectedKeys.add(`scan.categories[].${k}`);
	}
}
expectedKeys.add('scan.categories');

// repo keys across example repos + known user-facing repo fields
const repoKeys = {};
function collectRepoKeys(obj, prefix) {
	if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return;
	for (const [k, v] of Object.entries(obj)) {
		if (k.startsWith('_')) continue;
		const token = prefix ? `${prefix}.${k}` : k;
		if (prefix === 'monday' || prefix === 'deploy' || prefix === 'merge' || prefix === 'sounds') {
			expectedKeys.add(`repos[].${token}`);
		}
		if (k === 'monday' || k === 'deploy' || k === 'merge' || k === 'sounds') {
			repoKeys[k] = true;
			collectRepoKeys(v, k);
		} else if (k === 'deployByEnv') {
			repoKeys[k] = true;
			const first = Object.values(v || {})[0];
			if (first && typeof first === 'object') collectRepoKeys(first, 'deployByEnv');
		} else if (k === 'scan') {
			repoKeys[k] = true;
		} else if (k === 'environments' || k === 'notify' || k === 'agent' || k === 'priorityLabels' || k === 'autofixModel' || k === 'prGenerateModel' || k === 'issueGenerateModel' || k === 'autofixTimeout' || k === 'includeScmIssues' || k === 'includeGromIssues' || k === 'scm' || k === 'bugs' || k === 'path' || k === 'key') {
			repoKeys[k] = true;
		}
	}
}
for (const repo of Object.values(example.repos || {})) collectRepoKeys(repo, '');
for (const k of Object.keys(repoKeys)) expectedKeys.add(`repos[].${k}`);
for (const extra of ['deploy.statusProbe', 'deploy.statusProbeGit', 'deploy.auto', 'autonomy', 'chaperone', 'enabled', 'sounds', 'issueSync']) {
	if (!expectedKeys.has(`repos[].${extra}`)) expectedKeys.add(`repos[].${extra}`);
}
// nested deploy keys from example + base fields
for (const repo of Object.values(example.repos || {})) {
	if (repo.deploy && typeof repo.deploy === 'object') {
		for (const k of Object.keys(repo.deploy)) if (!k.startsWith('_')) expectedKeys.add(`repos[].deploy.${k}`);
	}
	if (repo.monday && typeof repo.monday === 'object') {
		for (const k of Object.keys(repo.monday)) if (!k.startsWith('_')) expectedKeys.add(`repos[].monday.${k}`);
	}
}
for (const extra of ['deployByEnv', 'deploy', 'merge', 'monday', 'scan', 'notify', 'agent', 'sounds', 'path', 'key', 'bugs', 'scm', 'environments']) {
	expectedKeys.add(`repos[].${extra}`);
}
expectedKeys.delete('repos[]');
expectedKeys.delete('repos[].undefined');

fail('Config keys missing from reference/config-keys.md', [...expectedKeys].filter((k) => !hasToken(configKeysDoc, k)));

// ---- MCP tools ----
const registry = fs.readFileSync(path.join(GROM, 'lib/mcp/registry.mjs'), 'utf8');
const toolsBlock = registry.slice(registry.indexOf('export const TOOLS'), registry.indexOf('const TOOL_MAP'));
const toolNames = [...toolsBlock.matchAll(/name:\s*'([a-z_]+)'/g)].map((m) => m[1]);
const mcpDoc = readDoc('docs/config/mcp.md');
fail('MCP tools missing from config/mcp.md', toolNames.filter((t) => !hasToken(mcpDoc, t)));

// ---- Bug sources ----
const configSrc = fs.readFileSync(path.join(GROM, 'lib/config.mjs'), 'utf8');
const validBugsMatch = configSrc.match(/VALID_BUGS\s*=\s*new Set\(\[([^\]]+)\]/);
const bugSources = validBugsMatch ? [...validBugsMatch[1].matchAll(/'([a-z]+)'/g)].map((m) => m[1]) : [];
const bugDoc = readDoc('docs/config/bug-sources.md');
fail('Bug sources missing from config/bug-sources.md', bugSources.filter((b) => !hasToken(bugDoc, b)));
const whereLine = helpText.split('\n').find((l) => l.includes('--where')) || '';
const whereValues = whereLine.includes(':') ? whereLine.split(':').pop().split('(')[0].split('|').map((s) => s.trim()).filter(Boolean) : [];
fail('--where sources missing from config/bug-sources.md', whereValues.filter((v) => !hasToken(bugDoc, v)));

// ---- report ----
if (failures.length) {
	console.error(`docs sync check failed against ${GROM}:`);
	for (const f of failures) {
		console.error(`\n  ${f.group} (${f.missing.length}):`);
		for (const m of f.missing) console.error(`    - ${m}`);
	}
	process.exit(1);
}
console.log(`docs sync check ok (${commands.size} commands, ${flags.size} flags, ${expectedKeys.size} config keys, ${toolNames.length} MCP tools, ${bugSources.length} bug sources)`);
