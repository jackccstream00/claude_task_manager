import { contextBridge, ipcRenderer } from 'electron'

const api = {
  projects: {
    list: () => ipcRenderer.invoke('projects:list'),
    get: (id: string) => ipcRenderer.invoke('projects:get', id),
    create: (data: unknown) => ipcRenderer.invoke('projects:create', data),
    update: (id: string, data: unknown) => ipcRenderer.invoke('projects:update', id, data),
    remove: (id: string) => ipcRenderer.invoke('projects:remove', id)
  },
  tickets: {
    list: (projectId: string) => ipcRenderer.invoke('tickets:list', projectId),
    get: (projectId: string, id: string) => ipcRenderer.invoke('tickets:get', projectId, id),
    create: (projectId: string, data: unknown) =>
      ipcRenderer.invoke('tickets:create', projectId, data),
    update: (projectId: string, id: string, data: unknown) =>
      ipcRenderer.invoke('tickets:update', projectId, id, data),
    remove: (projectId: string, id: string) =>
      ipcRenderer.invoke('tickets:remove', projectId, id),
    move: (projectId: string, id: string, column: string) =>
      ipcRenderer.invoke('tickets:move', projectId, id, column)
  },
  terminals: {
    spawn: (id: string, cwd: string) => ipcRenderer.invoke('terminals:spawn', id, cwd),
    write: (id: string, data: string) => ipcRenderer.invoke('terminals:write', id, data),
    resize: (id: string, cols: number, rows: number) =>
      ipcRenderer.invoke('terminals:resize', id, cols, rows),
    destroy: (id: string) => ipcRenderer.invoke('terminals:destroy', id),
    onData: (id: string, callback: (data: string) => void) => {
      const channel = `terminal:data:${id}`
      const listener = (_event: Electron.IpcRendererEvent, data: string) => callback(data)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    },
    onExit: (id: string, callback: (code: number) => void) => {
      const channel = `terminal:exit:${id}`
      const listener = (_event: Electron.IpcRendererEvent, code: number) => callback(code)
      ipcRenderer.on(channel, listener)
      return () => ipcRenderer.removeListener(channel, listener)
    }
  },
  sessions: {
    list: (projectId: string) => ipcRenderer.invoke('sessions:list', projectId),
    remove: (projectId: string, sessionId: string) =>
      ipcRenderer.invoke('sessions:remove', projectId, sessionId),
    resume: (terminalId: string, sessionId: string, cwd: string) =>
      ipcRenderer.invoke('sessions:resume', terminalId, sessionId, cwd)
  },
  audit: {
    list: (projectId: string) => ipcRenderer.invoke('audit:list', projectId)
  },
  config: {
    get: () => ipcRenderer.invoke('config:get'),
    update: (data: unknown) => ipcRenderer.invoke('config:update', data)
  },
  hooks: {
    onEvent: (callback: (event: unknown) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, data: unknown) => callback(data)
      ipcRenderer.on('hook:event', listener)
      return () => ipcRenderer.removeListener('hook:event', listener)
    }
  },
  dialog: {
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory')
  }
}

export type Api = typeof api

contextBridge.exposeInMainWorld('api', api)
