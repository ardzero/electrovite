import { mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execa } from 'execa'
import { ensureEmptyTarget, resolveTarget, scaffold } from './scaffold'

export const templateRepository = 'https://github.com/ardzero/electrovite.git'

export const cloneAndScaffold = async (directory: string, cwd: string): Promise<string> => {
	await ensureEmptyTarget(resolveTarget(directory, cwd), cwd)
	const temporary = await mkdtemp(join(tmpdir(), 'create-electrovite-'))
	try {
		const source = join(temporary, 'template')
		try {
			await execa('git', ['clone', '--depth', '1', '--', templateRepository, source], {
				env: { GIT_TERMINAL_PROMPT: '0' },
				timeout: 120000
			})
		} catch (error) {
			throw new Error(
				`Could not clone ${templateRepository}. Check Git installation and network access, then retry. ${error instanceof Error ? error.message : String(error)}`,
				{ cause: error }
			)
		}
		return await scaffold(source, directory, cwd)
	} finally {
		await rm(temporary, { recursive: true, force: true })
	}
}
