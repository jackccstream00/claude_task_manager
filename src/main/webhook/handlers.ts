import { BrowserWindow } from 'electron'
import { AuditService } from '../services/audit.service'
import { NotificationService } from '../services/notification.service'
import { DataStore } from '../services/data-store'
import { getProjectsDir, getProjectFilePath } from '../utils/paths'
import type { HookPayload } from './types'
import type { ProjectData } from '../services/project.service'
import fs from 'fs-extra'

const auditService = new AuditService()
const notificationService = new NotificationService()
const store = new DataStore()

// List projects directly (avoiding circular dep through ProjectService -> HookService -> server)
async function listProjects(): Promise<ProjectData[]> {
  const projectsDir = getProjectsDir()
  await fs.ensureDir(projectsDir)
  const dirs = await fs.readdir(projectsDir)
  const projects: ProjectData[] = []
  for (const dir of dirs) {
    const filePath = getProjectFilePath(dir)
    if (await store.exists(filePath)) {
      const data = await store.read<ProjectData>(filePath)
      if (data.id) projects.push(data)
    }
  }
  return projects
}

export async function handleHookEvent(payload: HookPayload): Promise<void> {
  // Find which project this cwd belongs to
  const projects = await listProjects()
  const project = projects.find((p) => payload.cwd.startsWith(p.repoPath))

  // Forward event to renderer
  const windows = BrowserWindow.getAllWindows()
  for (const win of windows) {
    win.webContents.send('hook:event', {
      ...payload,
      projectId: project?.id,
      projectName: project?.name
    })
  }

  // Log to audit
  if (project) {
    await auditService.log(project.id, {
      type: payload.type,
      sessionId: payload.session_id,
      toolName: payload.tool_name,
      message: payload.message,
      timestamp: payload.timestamp || new Date().toISOString()
    })
  }

  // Handle specific event types
  switch (payload.type) {
    case 'Notification':
      if (project) {
        notificationService.notify(project, {
          type: 'input-needed',
          title: 'Input Needed',
          message: payload.message || 'Claude needs your attention'
        })
      }
      break

    case 'Stop':
      if (project) {
        notificationService.notify(project, {
          type: 'session-complete',
          title: 'Session Complete',
          message: payload.stop_reason || 'Claude has finished'
        })
      }
      break
  }
}
