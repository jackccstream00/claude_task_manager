import { ipcMain, BrowserWindow } from 'electron'
import { SessionService } from '../services/session.service'
import { TerminalService } from '../services/terminal.service'
import { AuditService } from '../services/audit.service'

export function registerSessionHandlers(): void {
  const sessionService = new SessionService()
  const terminalService = new TerminalService()
  const auditService = new AuditService()

  ipcMain.handle('sessions:list', async (_event, projectId: string) => {
    return sessionService.list(projectId)
  })

  ipcMain.handle(
    'sessions:resume',
    async (event, terminalId: string, sessionId: string, cwd: string) => {
      const win = BrowserWindow.fromWebContents(event.sender)
      if (!win) return

      terminalService.spawn(terminalId, cwd, {
        onData: (data) => {
          win.webContents.send(`terminal:data:${terminalId}`, data)
        },
        onExit: (code) => {
          win.webContents.send(`terminal:exit:${terminalId}`, code)
        }
      })

      // Send the resume command
      terminalService.write(terminalId, `claude --resume ${sessionId}\n`)
    }
  )

  ipcMain.handle(
    'sessions:remove',
    async (_event, projectId: string, sessionId: string) => {
      return sessionService.remove(projectId, sessionId)
    }
  )

  ipcMain.handle('audit:list', async (_event, projectId: string) => {
    return auditService.getLog(projectId)
  })
}
