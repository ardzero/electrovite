import { chmod, mkdir, rm } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))
const dist = resolve(root, 'dist')
await rm(dist, { recursive: true, force: true })
await mkdir(dist, { recursive: true })
const result = await Bun.build({
	entrypoints: [resolve(root, 'src/cli.ts')],
	outdir: dist,
	target: 'node',
	minify: true,
	sourcemap: 'external'
})
if (!result.success) throw new AggregateError(result.logs, 'CLI build failed')
await chmod(resolve(dist, 'cli.js'), 0o755)
console.log('Built create-electrovite. Templates are cloned from GitHub at runtime.')
