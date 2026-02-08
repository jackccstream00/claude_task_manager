import { ipcMain } from 'electron'
import { DataStore } from '../services/data-store'
import { getConfigPath } from '../utils/paths'

export function registerConfigHandlers(): void {
  const store = new DataStore()

  ipcMain.handle('config:get', async () => {
    return store.read(getConfigPath())
  })

  ipcMain.handle('config:update', async (_event, data) => {
    const existing = await store.read(getConfigPath())
    return store.write(getConfigPath(), { ...existing, ...data })
  })
}
