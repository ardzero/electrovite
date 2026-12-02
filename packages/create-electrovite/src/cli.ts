#!/usr/bin/env node
import * as p from '@clack/prompts'
import color from 'picocolors'
import { execa } from 'execa'
import manifest from '../package.json'
import { canPrompt, parseOptions, resolveBoolean } from './options'
import { ensureEmptyTarget, resolveTarget } from './scaffold'
import { cloneAndScaffold } from './template'

const unwrap = <T>(value: T): Exclude<T, symbol> => {
	if (p.isCancel(value)) throw new Error('Operation cancelled.')
	return value as Exclude<T, symbol>
}
const confirm = async (message: string): Promise<boolean> =>
	unwrap(await p.confirm({ message, initialValue: true }))

const main = async (): Promise<void> => {
	const options = parseOptions(process.argv.slice(2))
	if (options.version) {
		console.log(manifest.version)
		return
	}
	if (options.help) {
		console.log(
			`create-electrovite ${manifest.version}\n\nUsage: bunx create-electrovite [directory] [options]\n\n-y, --yes                 Use defaults without prompts\n--git / --no-git           Initialize git (default: yes)\n--install / --no-install   Install with Bun (default: yes)\n--repo <url>               Add origin, never push (requires git)\n--cursor / --vscode        Open an editor (default: neither)\n-h, --help                Show help\n-v, --version             Show version\n\nNon-TTY and CI runs use defaults. Explicit flags always win.\nOmitted directory defaults to my-electrovite-app. Existing nonempty\ndirectories, including hidden files, are never overwritten. Bun is\nrequired to install and develop the generated app. Git and network access\nare required to clone the latest template.`
		)
		return
	}
	const interactive = canPrompt(
		options.yes,
		Boolean(process.stdin.isTTY),
		Boolean(process.stdout.isTTY),
		process.env.CI
	)
	p.intro(color.bgCyan(color.black(' create-electrovite ')))
	let directory = String(options._[0] ?? '')
	if (!directory && interactive) {
		directory = unwrap(
			await p.text({
				message: 'Where should we create your app?',
				placeholder: 'my-electrovite-app',
				defaultValue: 'my-electrovite-app'
			})
		)
	}
	directory ||= 'my-electrovite-app'
	await ensureEmptyTarget(resolveTarget(directory, process.cwd()), process.cwd())
	const install = await resolveBoolean(options.install, interactive, () =>
		confirm('Install dependencies with Bun?')
	)
	const git = await resolveBoolean(
		options.git ?? (options.repo ? true : undefined),
		interactive,
		() => confirm('Initialize a git repository?')
	)
	let editor = options.cursor ? 'cursor' : options.vscode ? 'code' : 'skip'
	if (interactive && options.cursor === undefined && options.vscode === undefined) {
		editor = unwrap(
			await p.select({
				message: 'Open in an editor?',
				initialValue: 'skip',
				options: [
					{ value: 'skip', label: 'Skip' },
					{ value: 'cursor', label: 'Cursor' },
					{ value: 'code', label: 'VS Code' }
				]
			})
		)
	}
	p.log.info('Cloning the latest Electrovite template from GitHub...')
	const target = await cloneAndScaffold(directory, process.cwd())
	p.log.success(`Created ${target}`)
	// Fail with recovery instructions, never start another prompt in error paths.
	if (install) {
		try {
			await execa('bun', ['install'], { cwd: target, stdio: 'inherit' })
		} catch {
			throw new Error(
				`Dependency installation failed. Files are preserved in ${target}. Run bun install there to retry.`
			)
		}
	}
	if (git) {
		try {
			await execa('git', ['init', '-b', 'main'], { cwd: target })
			if (options.repo)
				await execa('git', ['remote', 'add', 'origin', options.repo], { cwd: target })
		} catch {
			throw new Error(
				`Git setup failed. Files are preserved in ${target}; initialize git manually.`
			)
		}
	}
	if (editor !== 'skip') {
		try {
			await execa(editor, ['.'], { cwd: target })
		} catch {
			p.log.warn(`Could not open ${editor}. Open ${target} manually.`)
		}
	}
	p.note(`cd ${JSON.stringify(target)}\n${install ? '' : 'bun install\n'}bun run dev`, 'Next steps')
	p.outro('Built with Electrovite by ardzero. Happy building!')
}
main().catch((error: unknown) => {
	p.log.error(error instanceof Error ? error.message : String(error))
	process.exitCode = 1
})
