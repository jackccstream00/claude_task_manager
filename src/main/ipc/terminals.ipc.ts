import { ipcMain, BrowserWindow } from 'electron'
import { TerminalService } from '../services/terminal.service'

export function registerTerminalHandlers(): void {
  const service = new TerminalService()

  ipcMain.handle('terminals:spawn', async (event, id: string, cwd: string) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return

    service.spawn(id, cwd, {
      onData: (data) => {
        win.webContents.send(`terminal:data:${id}`, data)
      },
      onExit: (code) => {
        win.webContents.send(`terminal:exit:${id}`, code)
      }
    })
  })

  ipcMain.handle('terminals:write', async (_event, id: string, data: string) => {
    service.write(id, data)
  })

  ipcMain.handle('terminals:resize', async (_event, id: string, cols: number, rows: number) => {
    service.resize(id, cols, rows)
  })

  ipcMain.handle('terminals:destroy', async (_event, id: string) => {
    service.destroy(id)
  })
}
