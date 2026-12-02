export interface ElectroviteAPI {
	copyDevelopmentCommand: () => Promise<void>
	readonly versions: Readonly<{ electron: string; chrome: string; node: string }>
}
declare global {
	interface Window {
		readonly electrovite: ElectroviteAPI
	}
}
