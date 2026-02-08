import { ipcMain, dialog } from 'electron'
import { ProjectService } from '../services/project.service'

export function registerProjectHandlers(): void {
  const service = new ProjectService()

  ipcMain.handle('projects:list', async () => {
    return service.list()
  })

  ipcMain.handle('projects:get', async (_event, id: string) => {
    return service.get(id)
  })

  ipcMain.handle('projects:create', async (_event, data) => {
    return service.create(data)
  })

  ipcMain.handle('projects:update', async (_event, id: string, data) => {
    return service.update(id, data)
  })

  ipcMain.handle('projects:remove', async (_event, id: string) => {
    return service.remove(id)
  })

  ipcMain.handle('dialog:openDirectory', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })
}
