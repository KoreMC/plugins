// Checks every plugin in plugins/ is one Kore can run and this repository can publish: its folder, plugin.json and
// package.json agree, it imports nothing Kore can't give it, and npm would ship what it needs. Each problem is said,
// by plugin, and any makes it exit 1. With plugin folder names, it checks only those.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const PLUGINS = join(ROOT, 'plugins');

/** What a plugin's ID can be, as Kore's plugin.json takes it. */
const ID = /^[a-z0-9][a-z0-9_.-]*$/;

/** The modules Kore gives plugins, besides their own files. */
const MODULES = new Set(['@kore-bds/core', '@kore-bds/admin', '@kore-bds/ui', '@kore-bds/vanilla-data']);

/** The files whose imports are checked. */
const CODE = /\.(ts|mts|cts|js|mjs|cjs)$/;

/** The most a plugin's files can come to, as a plugin is code, not assets. */
const MAX_BYTES = 5 * 1024 * 1024;

const REPOSITORY = 'git+https://github.com/KoreMC/plugins.git';

/** Every import a file makes, by what it names: static, dynamic, re-exports and require. */
function importsOf(code) {
    const found = [];
    const patterns = [
        /\b(?:import|export)\s+(?:type\s+)?[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g,
        /\bimport\s*['"]([^'"]+)['"]/g,
        /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
        /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    ];
    for (const pattern of patterns) for (const match of code.matchAll(pattern)) found.push(match[1]);
    return found;
}

/** Every file in [folder], by its path, but node_modules. */
function filesIn(folder) {
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
        if (entry.name === 'node_modules') return [];
        const path = join(folder, entry.name);
        return entry.isDirectory() ? filesIn(path) : [path];
    });
}

function readJson(path, problems) {
    try {
        return JSON.parse(readFileSync(path, 'utf8'));
    } catch (e) {
        problems.push(`${relative(ROOT, path)} isn't JSON: ${e.message}`);
        return null;
    }
}

/** The problems with the plugin in plugins/[folder], none if it's fine. */
export function check(folder) {
    const problems = [];
    const dir = join(PLUGINS, folder);
    const manifestPath = join(dir, 'plugin.json');
    const packagePath = join(dir, 'package.json');
    if (!existsSync(manifestPath)) return ['it has no plugin.json'];
    if (!existsSync(packagePath)) return ['it has no package.json'];
    const manifest = readJson(manifestPath, problems);
    const pkg = readJson(packagePath, problems);
    if (!manifest || !pkg) return problems;

    // plugin.json, as Kore reads it.
    const id = manifest.id;
    if (typeof id !== 'string' || !ID.test(id)) problems.push(`plugin.json's id must be lowercase letters, digits, and -, _ or . after the first`);
    else if (id !== folder) problems.push(`plugin.json's id is "${id}", but its folder is "${folder}": they're the same`);
    if (typeof manifest.main !== 'string' || manifest.main === '') problems.push(`plugin.json has no main, the file the plugin starts from`);
    const version = Array.isArray(manifest.version) ? manifest.version.join('.') : manifest.version;
    if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) problems.push(`plugin.json's version must be like "1.0.0" or [1, 0, 0]`);
    if (typeof manifest.name !== 'string' || manifest.name.trim() === '') problems.push(`plugin.json has no name`);
    if (typeof manifest.description !== 'string' || manifest.description.trim() === '') problems.push(`plugin.json has no description`);
    if (!Array.isArray(manifest.authors) || manifest.authors.length === 0) problems.push(`plugin.json has no authors`);

    // package.json, as npm publishes it.
    if (pkg.name !== `@kore-plugins/${folder}`) problems.push(`package.json's name must be "@kore-plugins/${folder}"`);
    if (pkg.version !== version) problems.push(`package.json's version, ${pkg.version}, must be plugin.json's, ${version}`);
    if (typeof pkg.description !== 'string' || pkg.description.trim() === '') problems.push(`package.json has no description`);
    if (typeof pkg.license !== 'string' || pkg.license === '') problems.push(`package.json has no license`);
    if (!Array.isArray(pkg.keywords) || !pkg.keywords.includes('kore-plugin')) problems.push(`package.json's keywords must include "kore-plugin", which kore-bds plugin search finds plugins by`);
    if (pkg.repository?.url !== REPOSITORY || pkg.repository?.directory !== `plugins/${folder}`) {
        problems.push(`package.json's repository must be { "type": "git", "url": "${REPOSITORY}", "directory": "plugins/${folder}" }`);
    }
    if (pkg.private) problems.push(`package.json can't be private, or npm won't publish it`);
    for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies', 'bundleDependencies', 'bundledDependencies']) {
        const value = pkg[field];
        if (value && (Array.isArray(value) ? value.length : Object.keys(value).length)) {
            problems.push(`package.json has ${field}: Kore gives plugins @kore-bds/core, @kore-bds/admin, @kore-bds/ui and @kore-bds/vanilla-data, and nothing else, so a plugin carries its own code`);
        }
    }
    for (const hook of ['preinstall', 'install', 'postinstall', 'prepare', 'prepublish', 'prepublishOnly', 'prepack', 'postpack']) {
        if (pkg.scripts?.[hook]) problems.push(`package.json's scripts can't have ${hook}: what's reviewed is what's published`);
    }
    const files = Array.isArray(pkg.files) ? pkg.files.map((it) => it.replace(/^\.\//, '').replace(/\/$/, '')) : null;
    if (!files) problems.push(`package.json must list its files, plugin.json and the plugin's code among them`);
    else {
        if (!files.includes('plugin.json')) problems.push(`package.json's files must include plugin.json, which Kore loads the plugin by`);
        const main = typeof manifest.main === 'string' ? manifest.main.replace(/^\.\//, '') : '';
        if (main && !files.some((it) => main === it || main.startsWith(`${it}/`))) problems.push(`package.json's files must include ${main}, the plugin's main`);
    }

    // What's there.
    if (typeof manifest.main === 'string' && !existsSync(join(dir, manifest.main))) problems.push(`its main, ${manifest.main}, isn't there`);
    if (!existsSync(join(dir, 'README.md'))) problems.push(`it has no README.md, which its npm page shows`);
    const all = filesIn(dir);
    const bytes = all.reduce((sum, path) => sum + statSync(path).size, 0);
    if (bytes > MAX_BYTES) problems.push(`its files come to ${(bytes / 1024 / 1024).toFixed(1)} MB, past the ${MAX_BYTES / 1024 / 1024} MB a plugin can be`);
    for (const path of all.filter((it) => CODE.test(it))) {
        for (const specifier of importsOf(readFileSync(path, 'utf8'))) {
            if (MODULES.has(specifier)) continue;
            const where = relative(ROOT, path).split(sep).join('/');
            if (!specifier.startsWith('./') && !specifier.startsWith('../')) {
                problems.push(`${where} imports ${specifier}: a plugin imports @kore-bds/core, @kore-bds/admin, @kore-bds/ui, @kore-bds/vanilla-data and its own files, nothing else`);
            } else if (relative(dir, resolve(path, '..', specifier)).startsWith('..')) {
                problems.push(`${where} imports ${specifier}, outside the plugin's folder`);
            }
        }
    }
    return problems;
}

/** The plugin folders in plugins/. */
export function plugins() {
    return readdirSync(PLUGINS, { withFileTypes: true }).filter((it) => it.isDirectory()).map((it) => it.name).sort();
}

if (import.meta.main) {
    const asked = process.argv.slice(2);
    const folders = asked.length ? asked : plugins();
    let failed = 0;
    for (const folder of folders) {
        const problems = existsSync(join(PLUGINS, folder)) ? check(folder) : ['there is no such folder in plugins/'];
        if (problems.length === 0) {
            console.log(`✓ ${folder}`);
            continue;
        }
        failed++;
        console.log(`✗ ${folder}`);
        for (const problem of problems) console.log(`    ${problem}`);
    }
    console.log(failed ? `\n${failed} of ${folders.length} need fixing` : `\n${folders.length === 1 ? 'The plugin is' : `All ${folders.length} plugins are`} fine`);
    process.exitCode = failed ? 1 : 0;
}
