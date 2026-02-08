import { ipcMain } from 'electron'
import { TicketService } from '../services/ticket.service'

export function registerTicketHandlers(): void {
  const service = new TicketService()

  ipcMain.handle('tickets:list', async (_event, projectId: string) => {
    return service.list(projectId)
  })

  ipcMain.handle('tickets:get', async (_event, projectId: string, id: string) => {
    return service.get(projectId, id)
  })

  ipcMain.handle('tickets:create', async (_event, projectId: string, data) => {
    return service.create(projectId, data)
  })

  ipcMain.handle('tickets:update', async (_event, projectId: string, id: string, data) => {
    return service.update(projectId, id, data)
  })

  ipcMain.handle('tickets:remove', async (_event, projectId: string, id: string) => {
    return service.remove(projectId, id)
  })

  ipcMain.handle('tickets:move', async (_event, projectId: string, id: string, column: string) => {
    return service.move(projectId, id, column)
  })
}
