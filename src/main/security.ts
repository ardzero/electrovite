const externalOrigins = new Set([
	'https://electron-vite.org',
	'https://www.electronjs.org',
	'https://github.com',
	'https://ardastroid.com',
	'https://ui.shadcn.com'
])

export const isAllowedExternalUrl = (value: string): boolean => {
	try {
		const url = new URL(value)
		return (
			url.protocol === 'https:' && !url.username && !url.password && externalOrigins.has(url.origin)
		)
	} catch {
		return false
	}
}

export const isLocalDevelopmentUrl = (value: string): boolean => {
	try {
		const url = new URL(value)
		return (
			url.protocol === 'http:' &&
			['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
			!url.username &&
			!url.password
		)
	} catch {
		return false
	}
}

export const isTrustedRendererUrl = (value: string, expected: string): boolean => {
	try {
		const actualUrl = new URL(value)
		const expectedUrl = new URL(expected)
		actualUrl.hash = ''
		expectedUrl.hash = ''
		return actualUrl.href === expectedUrl.href
	} catch {
		return false
	}
}
