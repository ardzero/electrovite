import { afterAll, beforeAll, afterEach, describe, expect, test } from 'bun:test'
import {
	chmod,
	cp,
	mkdtemp,
	readFile,
	readdir,
	rm,
	mkdir,
	writeFile,
	symlink
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { execa } from 'execa'
import { canPrompt, parseOptions, resolveBoolean } from '../src/options'
import { scaffold, resolveTarget } from '../src/scaffold'
import {
	isAllowedExternalUrl,
	isLocalDevelopmentUrl,
	isTrustedRendererUrl
} from '../../../src/main/security'

const root = resolve(fileURLToPath(new URL('../../../', import.meta.url)))
const cli = resolve(root, 'packages/create-electrovite/dist/cli.js')
const template = root
const temporary: string[] = []
const workspace = async () => {
	const path = await mkdtemp(join(tmpdir(), 'electrovite-test-'))
	temporary.push(path)
	return path
}
afterEach(async () => {
	await Promise.all(temporary.splice(0).map((path) => rm(path, { recursive: true, force: true })))
})

let fixture: string
let cloneEnv: Record<string, string>
beforeAll(async () => {
	fixture = await mkdtemp(join(tmpdir(), 'electrovite-git-fixture-'))
	await cp(root, fixture, {
		recursive: true,
		filter: (source) =>
			!source
				.split(/[\\/]/)
				.some((part) => ['node_modules', '.git', 'dist', 'out', '.agents', '.codex'].includes(part))
	})
	await writeFile(
		join(fixture, 'template-update.txt'),
		'New template content without a CLI release'
	)
	await execa('git', ['init', '-b', 'main'], { cwd: fixture })
	await execa('git', ['add', '.'], { cwd: fixture })
	await execa(
		'git',
		[
			'-c',
			'user.name=Test',
			'-c',
			'user.email=test@example.com',
			'-c',
			'commit.gpgsign=false',
			'commit',
			'-m',
			'Fixture'
		],
		{ cwd: fixture }
	)
	cloneEnv = {
		GIT_CONFIG_COUNT: '1',
		GIT_CONFIG_KEY_0: `url.${pathToFileURL(fixture).href}.insteadOf`,
		GIT_CONFIG_VALUE_0: 'https://github.com/ardzero/electrovite.git',
		GIT_ALLOW_PROTOCOL: 'file',
		CI: '1'
	}
})
afterAll(async () => {
	await rm(fixture, { recursive: true, force: true })
})

describe('flags and unattended defaults', () => {
	test.each(['-y', '--yes'])('%s preserves explicit negatives', async (yes) => {
		const options = parseOptions(['my-app', yes, '--no-install', '--no-git'])
		const prompt = async (): Promise<boolean> => {
			throw new Error('Unexpected prompt')
		}
		expect(options.yes).toBe(true)
		expect(await resolveBoolean(options.install, false, prompt)).toBe(false)
		expect(await resolveBoolean(options.git, false, prompt)).toBe(false)
		expect(await resolveBoolean(undefined, false, prompt)).toBe(true)
		expect(await resolveBoolean(false, true, prompt)).toBe(false)
	})
	test('last explicit boolean wins and unspecified values stay undefined', () => {
		expect(parseOptions(['--no-install', '--install']).install).toBe(true)
		expect(parseOptions(['--install', '--no-install']).install).toBe(false)
		expect(parseOptions([]).git).toBeUndefined()
		expect(parseOptions([]).install).toBeUndefined()
	})
	test('interactive prompts run only with a terminal and no CI/yes', () => {
		expect(canPrompt(false, true, true)).toBe(true)
		expect(canPrompt(true, true, true)).toBe(false)
		expect(canPrompt(false, false, true)).toBe(false)
		expect(canPrompt(false, true, false)).toBe(false)
		expect(canPrompt(false, true, true, 'true')).toBe(false)
	})
	test('invalid flags fail before writing files', () => {
		for (const args of [
			['--wat'],
			['--cursor', '--vscode'],
			['--repo', 'bad'],
			['--no-git', '--repo', 'https://github.com/a/b'],
			['a', 'b']
		]) {
			expect(() => parseOptions(args)).toThrow()
		}
	})
})

describe('scaffold output', () => {
	test('renames all app metadata and excludes maintainer files', async () => {
		const cwd = await workspace()
		const target = await scaffold(template, 'apps/My-Desktop', cwd)
		const manifest = JSON.parse(await readFile(join(target, 'package.json'), 'utf8'))
		expect(manifest.name).toBe('my-desktop')
		expect(manifest.productName).toBe('My-Desktop')
		expect(manifest.private).toBe(true)
		expect(manifest.license).toBe('MIT')
		expect(Object.keys(manifest.scripts).some((key) => /cli|publish|check:all/.test(key))).toBe(
			false
		)
		const info = JSON.parse(await readFile(join(target, 'src/shared/app-info.json'), 'utf8'))
		expect(info).toEqual({ name: 'My-Desktop', appId: 'com.mydesktop.app' })
		const builder = await readFile(join(target, 'electron-builder.yml'), 'utf8')
		expect(builder).toContain('appId: com.mydesktop.app')
		expect(builder).toContain('productName: My-Desktop')
		expect(builder).toContain('executableName: my-desktop')
		expect(builder).not.toContain('publish:')
		expect(await readFile(join(target, 'src/renderer/index.html'), 'utf8')).toContain(
			'<title>My-Desktop</title>'
		)
		expect(await readFile(join(target, 'README.md'), 'utf8')).toStartWith('# My-Desktop')
		const entries = await readdir(target)
		for (const excluded of [
			'packages',
			'.github',
			'.git',
			'.agents',
			'node_modules',
			'dist',
			'bun.lock',
			'project_readme.md'
		])
			expect(entries).not.toContain(excluded)
	})
	test('supports empty current directory', async () => {
		const cwd = await workspace()
		expect(await scaffold(template, '.', cwd)).toBe(cwd)
	})
	test('refuses hidden files without overwriting them', async () => {
		const cwd = await workspace()
		await writeFile(join(cwd, '.env'), 'keep me')
		await expect(scaffold(template, '.', cwd)).rejects.toThrow('not empty')
		expect(await readFile(join(cwd, '.env'), 'utf8')).toBe('keep me')
		expect(await readdir(cwd)).toEqual(['.env'])
	})
	test('refuses files, unsafe names, path escapes and symlink ancestors', async () => {
		const cwd = await workspace()
		for (const input of ['../escape', '/absolute', 'bad name', 'CON', ''])
			expect(() => resolveTarget(input, cwd)).toThrow()
		await mkdir(join(cwd, 'real'))
		await symlink(
			join(cwd, 'real'),
			join(cwd, 'link'),
			process.platform === 'win32' ? 'junction' : 'dir'
		)
		await expect(scaffold(template, 'link/app', cwd)).rejects.toThrow('Not a regular directory')
		await writeFile(join(cwd, 'file'), 'keep')
		await expect(scaffold(template, 'file', cwd)).rejects.toThrow()
	})
})

describe('built Node CLI', () => {
	test('clones a Git fixture with flags, no prompts or git/install side effects', async () => {
		const cwd = await workspace()
		const result = await execa('node', [cli, 'my-app', '--yes', '--no-install', '--no-git'], {
			cwd,
			env: cloneEnv,
			timeout: 10000
		})
		expect(result.stdout).toContain('Created')
		expect(await readFile(join(cwd, 'my-app/template-update.txt'), 'utf8')).toContain(
			'without a CLI release'
		)
		expect(await readdir(join(cwd, 'my-app'))).not.toContain('.git')
		expect(await readdir(join(cwd, 'my-app'))).not.toContain('node_modules')
	})
	test('missing directory uses default without a TTY, including without --yes', async () => {
		const cwd = await workspace()
		await execa('node', [cli, '--no-install', '--no-git'], { cwd, env: cloneEnv, timeout: 10000 })
		expect(await readdir(cwd)).toEqual(['my-electrovite-app'])
	})
	test('help/version do not write files', async () => {
		const cwd = await workspace()
		expect((await execa('node', [cli, '--help'], { cwd })).stdout).toContain('--no-install')
		const manifest = JSON.parse(
			await readFile(resolve(root, 'packages/create-electrovite/package.json'), 'utf8')
		)
		expect((await execa('node', [cli, '--version'], { cwd })).stdout).toBe(manifest.version)
		expect(await readdir(cwd)).toEqual([])
	})
	test('existing destination exits promptly without a fallback prompt', async () => {
		const cwd = await workspace()
		await mkdir(join(cwd, 'taken'))
		await writeFile(join(cwd, 'taken', '.keep'), 'keep')
		const result = await execa('node', [cli, 'taken', '--no-install', '--no-git'], {
			cwd,
			reject: false,
			timeout: 10000
		})
		expect(result.exitCode).toBe(1)
		expect(result.stdout).toContain('not empty')
	})
	test('git default initializes locally and adds a remote without pushing', async () => {
		const cwd = await workspace()
		await execa(
			'node',
			[cli, 'git-app', '--no-install', '--repo', 'https://github.com/example/app.git'],
			{ cwd, env: cloneEnv, timeout: 10000 }
		)
		const target = join(cwd, 'git-app')
		expect((await execa('git', ['remote', 'get-url', 'origin'], { cwd: target })).stdout).toBe(
			'https://github.com/example/app.git'
		)
		expect((await execa('git', ['symbolic-ref', '--short', 'HEAD'], { cwd: target })).stdout).toBe(
			'main'
		)
		expect(
			(await execa('git', ['rev-parse', '--verify', 'HEAD'], { cwd: target, reject: false }))
				.exitCode
		).not.toBe(0)
	})
	test('install failure exits without prompts and preserves generated files', async () => {
		const cwd = await workspace()
		const bin = join(cwd, 'bin')
		await mkdir(bin)
		const fakeBun = join(bin, process.platform === 'win32' ? 'bun.cmd' : 'bun')
		await writeFile(
			fakeBun,
			process.platform === 'win32' ? '@exit /b 42\r\n' : '#!/bin/sh\nexit 42\n'
		)
		await chmod(fakeBun, 0o755)
		const result = await execa('node', [cli, 'failed-install', '--yes', '--no-git'], {
			cwd,
			env: {
				...cloneEnv,
				PATH: `${bin}${process.platform === 'win32' ? ';' : ':'}${process.env.PATH}`
			},
			reject: false,
			timeout: 10000
		})
		expect(result.exitCode).toBe(1)
		expect(result.stdout).toContain('Dependency installation failed')
		expect(await readdir(join(cwd, 'failed-install'))).toContain('package.json')
	})
	test('package build contains no template', async () => {
		expect((await readdir(resolve(root, 'packages/create-electrovite/dist'))).sort()).toEqual([
			'cli.js',
			'cli.js.map'
		])
	})
	test('clone failure is nonzero and leaves no destination, without prompting', async () => {
		const cwd = await workspace()
		const result = await execa(process.execPath, [cli, 'failed-clone', '--yes', '--no-git'], {
			cwd,
			env: {
				...cloneEnv,
				GIT_CONFIG_KEY_0: `url.${pathToFileURL(join(cwd, 'missing-repo')).href}.insteadOf`
			},
			reject: false,
			timeout: 10000
		})
		expect(result.exitCode).toBe(1)
		expect(result.stdout).toContain('Could not clone')
		expect(await readdir(cwd)).toEqual([])
	})
})

describe('Electron URL boundaries', () => {
	test('IPC URL validation permits hashes but rejects other origins, paths and queries', () => {
		expect(isTrustedRendererUrl('http://127.0.0.1:5173/#stack', 'http://127.0.0.1:5173')).toBe(true)
		expect(isTrustedRendererUrl('file:///app/index.html#home', 'file:///app/index.html')).toBe(true)
		for (const value of [
			'http://evil.test/',
			'http://127.0.0.1:5173/other',
			'http://127.0.0.1:5173/?other',
			'invalid'
		])
			expect(isTrustedRendererUrl(value, 'http://127.0.0.1:5173')).toBe(false)
	})
	test('accepts only known HTTPS origins with no credentials', () => {
		expect(isAllowedExternalUrl('https://electron-vite.org/guide/')).toBe(true)
		for (const url of [
			'file:///etc/passwd',
			'javascript:alert(1)',
			'http://github.com',
			'https://github.com.evil.test',
			'https://user:pass@github.com',
			'https://evil.test',
			'bad'
		])
			expect(isAllowedExternalUrl(url)).toBe(false)
	})
	test('development renderer is loopback only', () => {
		expect(isLocalDevelopmentUrl('http://127.0.0.1:5173')).toBe(true)
		expect(isLocalDevelopmentUrl('http://localhost:5173')).toBe(true)
		expect(isLocalDevelopmentUrl('https://evil.test')).toBe(false)
		expect(isLocalDevelopmentUrl('http://localhost.evil.test')).toBe(false)
	})
})
