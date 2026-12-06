import { resolve } from 'path'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
	main: {},
	preload: {},
	renderer: {
		server: { host: '127.0.0.1' },
		resolve: {
			alias: {
				'@': resolve('src/renderer/src'),
				'@renderer': resolve('src/renderer/src')
			}
		},
		plugins: [
			tailwindcss(),
			react(),
			{
				name: 'production-csp',
				apply: 'build',
				transformIndexHtml: (html) => html.replace(' ws://127.0.0.1:* ws://localhost:*', '')
			}
		]
	}
})
