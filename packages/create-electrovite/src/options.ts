import yargs from 'yargs/yargs'

export const parseOptions = (args: string[]) => {
	const options = yargs(args)
		.exitProcess(false)
		.help(false)
		.version(false)
		.strictOptions()
		.parserConfiguration({ 'boolean-negation': true, 'duplicate-arguments-array': false })
		.option('yes', { alias: 'y', type: 'boolean' })
		.option('git', { type: 'boolean' })
		.option('install', { type: 'boolean' })
		.option('cursor', { type: 'boolean' })
		.option('vscode', { type: 'boolean' })
		.option('repo', { type: 'string' })
		.option('help', { alias: 'h', type: 'boolean' })
		.option('version', { alias: 'v', type: 'boolean' })
		.fail((message) => {
			throw new Error(message)
		})
		.parseSync()
	if (options._.length > 1) throw new Error('Provide exactly one project directory.')
	if (options.cursor && options.vscode) throw new Error('Choose either --cursor or --vscode.')
	if (options.repo !== undefined) {
		if (
			!/^(https:\/\/(github|gitlab)\.com\/|git@(github|gitlab)\.com:)[\w.-]+\/[\w.-]+(?:\.git)?$/.test(
				options.repo
			)
		) {
			throw new Error('--repo requires a GitHub or GitLab repository URL.')
		}
		if (options.git === false) throw new Error('--repo cannot be combined with --no-git.')
	}
	return options
}

export const canPrompt = (
	yes: boolean | undefined,
	stdinTTY: boolean,
	stdoutTTY: boolean,
	ci?: string
): boolean => !yes && stdinTTY && stdoutTTY && !(ci && ci !== 'false' && ci !== '0')

export const resolveBoolean = async (
	explicit: boolean | undefined,
	interactive: boolean,
	prompt: () => Promise<boolean>,
	fallback = true
): Promise<boolean> => {
	if (explicit !== undefined) return explicit
	if (!interactive) return fallback
	return prompt()
}
