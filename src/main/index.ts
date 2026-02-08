import { app, BrowserWindow, shell } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { registerAllHandlers } from './ipc'
import { startWebhookServer, stopWebhookServer } from './webhook/server'
import { TerminalService } from './services/terminal.service'
import { ProjectService } from './services/project.service'
import { HookService } from './services/hook.service'
import { DEFAULT_WEBHOOK_PORT } from './utils/constants'

let mainWindow: BrowserWindow | null = null
const terminalService = new TerminalService()

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    show: false,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    backgroundColor: '#09090b',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(async () => {
  registerAllHandlers()
  await startWebhookServer(DEFAULT_WEBHOOK_PORT)

  // Re-inject hooks for all existing projects on startup
  const projectService = new ProjectService()
  const hookService = new HookService()
  try {
    const projects = await projectService.list()
    for (const project of projects) {
      if (project.hookConfig?.enabled !== false) {
        await hookService.inject(project.repoPath)
      }
    }
    console.log(`[startup] Hooks injected for ${projects.length} project(s)`)
  } catch (err) {
    console.error('[startup] Failed to inject hooks:', err)
  }

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('before-quit', () => {
  terminalService.destroyAll()
  stopWebhookServer()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

export { mainWindow }
