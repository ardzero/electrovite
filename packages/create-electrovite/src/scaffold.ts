import { cp, lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path'

// Keep this a denylist so new app files arrive without a CLI release.
const excludedPaths = new Set([
	'.git',
	'.github',
	'packages',
	'.agents',
	'.codex',
	'node_modules',
	'dist',
	'out',
	'.eslintcache',
	'.DS_Store',
	'AGENTS.md',
	'skills-lock.json',
	'PUBLISHING.md',
	'bun.lock',
	'bun.lockb',
	'.npmrc',
	'dev-app-update.yml'
])

export const resolveTarget = (directory: string, cwd: string): string => {
	if (!directory.trim() || isAbsolute(directory))
		throw new Error('Use a relative project directory or ".".')
	const target = resolve(cwd, directory)
	const offset = relative(cwd, target)
	if (offset === '..' || offset.startsWith(`..${sep}`))
		throw new Error('Project must be inside the current directory.')
	const name = basename(target)
	if (
		!/^[a-zA-Z0-9][a-zA-Z0-9-]*$/.test(name) ||
		/^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(name) ||
		name.length > 100
	) {
		throw new Error(
			'Directory name must use letters, numbers and hyphens (max 100), and cannot be a reserved device name.'
		)
	}
	return target
}

export const ensureEmptyTarget = async (target: string, cwd: string): Promise<void> => {
	// Reject symlink ancestors so a relative path cannot escape the chosen directory.
	let path = resolve(cwd)
	for (const segment of relative(cwd, target).split(sep).filter(Boolean)) {
		path = join(path, segment)
		const info = await lstat(path).catch((error: NodeJS.ErrnoException) => {
			if (error.code === 'ENOENT') return undefined
			throw error
		})
		if (info && (!info.isDirectory() || info.isSymbolicLink()))
			throw new Error(`Not a regular directory: ${path}`)
	}
	const entries = await readdir(target).catch((error: NodeJS.ErrnoException) => {
		if (error.code === 'ENOENT') return []
		throw error
	})
	if (entries.length)
		throw new Error(`Directory is not empty: ${target}. Choose an empty directory.`)
}

export const scaffold = async (
	template: string,
	directory: string,
	cwd: string
): Promise<string> => {
	const target = resolveTarget(directory, cwd)
	await ensureEmptyTarget(target, cwd)
	await mkdir(target, { recursive: true })
	for (const entry of await readdir(template)) {
		await cp(join(template, entry), join(target, entry), {
			recursive: true,
			force: false,
			errorOnExist: true,
			filter: async (source) => {
				const name = basename(source)
				if (excludedPaths.has(name) || name.startsWith('.env') || name.endsWith('.log'))
					return false
				if ((await lstat(source)).isSymbolicLink())
					throw new Error(`Template contains a symlink: ${source}`)
				return true
			}
		})
	}
	const name = basename(target).toLowerCase()
	const productName = basename(target)
	const appId = `com.${name.replaceAll('-', '')}.app`
	const packagePath = join(target, 'package.json')
	const manifest = JSON.parse(await readFile(packagePath, 'utf8'))
	manifest.name = name
	manifest.productName = productName
	manifest.version = '0.1.0'
	manifest.description = `${productName} desktop application`
	manifest.private = true
	delete manifest.workspaces
	delete manifest.repository
	delete manifest.bugs
	delete manifest.homepage
	delete manifest.publishConfig
	for (const key of Object.keys(manifest.scripts)) {
		if (key.includes('cli') || key.includes('publish') || key === 'check:all')
			delete manifest.scripts[key]
	}
	await writeFile(packagePath, JSON.stringify(manifest, null, '\t') + '\n')
	await writeFile(
		join(target, 'src/shared/app-info.json'),
		JSON.stringify({ name: productName, appId }, null, '\t') + '\n'
	)
	const builderPath = join(target, 'electron-builder.yml')
	const builder = (await readFile(builderPath, 'utf8'))
		.replace(/^appId:.*$/m, `appId: ${appId}`)
		.replace(/^productName:.*$/m, `productName: ${productName}`)
		.replace(/^ {2}executableName:.*$/m, `  executableName: ${name}`)
	await writeFile(builderPath, builder)
	const htmlPath = join(target, 'src/renderer/index.html')
	await writeFile(
		htmlPath,
		(await readFile(htmlPath, 'utf8')).replace(
			/<title>.*?<\/title>/,
			`<title>${productName}</title>`
		)
	)
	const readme = await readFile(join(target, 'project_readme.md'), 'utf8')
	await writeFile(join(target, 'README.md'), readme.replaceAll('{{project-name}}', productName))
	const { unlink } = await import('node:fs/promises')
	await unlink(join(target, 'project_readme.md'))
	return target
}
