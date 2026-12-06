import { app, shell, BrowserWindow, session, ipcMain, clipboard } from 'electron'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import appInfo from '../shared/app-info.json'
import { isAllowedExternalUrl, isLocalDevelopmentUrl, isTrustedRendererUrl } from './security'
import icon from '../../resources/icon.png?asset'

app.setName(appInfo.name)
const rendererFile = join(__dirname, '../renderer/index.html')
const developmentUrl = is.dev ? process.env.ELECTRON_RENDERER_URL : undefined
const rendererUrl = developmentUrl ?? pathToFileURL(rendererFile).href

const createWindow = (): void => {
	const mainWindow = new BrowserWindow({
		title: appInfo.name,
		width: 1100,
		height: 800,
		minWidth: 360,
		minHeight: 560,
		backgroundColor: '#09090b',
		show: false,
		autoHideMenuBar: true,
		...(process.platform === 'linux' ? { icon } : {}),
		webPreferences: {
			preload: join(__dirname, '../preload/index.js'),
			sandbox: true,
			contextIsolation: true,
			nodeIntegration: false,
			webviewTag: false,
			webSecurity: true
		}
	})
	mainWindow.on('ready-to-show', () => mainWindow.show())
	mainWindow.webContents.on('will-navigate', (event) => event.preventDefault())
	mainWindow.webContents.on('will-redirect', (event) => event.preventDefault())
	mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault())
	mainWindow.webContents.setWindowOpenHandler(({ url }) => {
		if (isAllowedExternalUrl(url)) {
			void shell
				.openExternal(url)
				.catch((error: unknown) => console.error('Cannot open link:', error))
		}
		return { action: 'deny' }
	})
	if (is.dev && developmentUrl) {
		if (!isLocalDevelopmentUrl(developmentUrl))
			throw new Error('Development renderer must use a loopback HTTP URL.')
		void mainWindow.loadURL(developmentUrl)
		return
	}
	void mainWindow.loadFile(rendererFile)
}

void app
	.whenReady()
	.then(() => {
		electronApp.setAppUserModelId(appInfo.appId)
		session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) =>
			callback(false)
		)
		session.defaultSession.setPermissionCheckHandler(() => false)
		session.defaultSession.on('will-download', (event) => event.preventDefault())
		app.on('browser-window-created', (_, window) => optimizer.watchWindowShortcuts(window))
		ipcMain.handle('copy-development-command', (event) => {
			if (
				!BrowserWindow.fromWebContents(event.sender) ||
				event.senderFrame !== event.sender.mainFrame ||
				!isTrustedRendererUrl(event.senderFrame.url, rendererUrl)
			) {
				throw new Error('Untrusted IPC sender')
			}
			return clipboard.writeText('bun run dev')
		})
		createWindow()
		app.on('activate', () => {
			if (BrowserWindow.getAllWindows().length === 0) createWindow()
		})
	})
	.catch((error: unknown) => {
		console.error(error)
		app.quit()
	})

app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') app.quit()
})
