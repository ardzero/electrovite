import { contextBridge, ipcRenderer } from 'electron'

// Expose a single fixed action, never the IPC transport or arbitrary clipboard access.
contextBridge.exposeInMainWorld('electrovite', {
	copyDevelopmentCommand: (): Promise<void> => ipcRenderer.invoke('copy-development-command'),
	versions: {
		electron: process.versions.electron,
		chrome: process.versions.chrome,
		node: process.versions.node
	}
})
