import { Notification, BrowserWindow } from 'electron'
import type { ProjectData } from './project.service'

interface NotifyOptions {
  type: 'input-needed' | 'session-complete' | 'error' | 'info'
  title: string
  message: string
}

export class NotificationService {
  notify(project: ProjectData, options: NotifyOptions): void {
    const { notificationConfig } = project

    // System notification
    if (notificationConfig.system && Notification.isSupported()) {
      const notification = new Notification({
        title: `${project.name}: ${options.title}`,
        body: options.message,
        silent: !notificationConfig.sound
      })
      notification.show()
    }

    // Forward to renderer for visual notifications
    const windows = BrowserWindow.getAllWindows()
    for (const win of windows) {
      win.webContents.send('hook:event', {
        type: 'notification',
        projectId: project.id,
        projectName: project.name,
        notificationType: options.type,
        title: options.title,
        message: options.message,
        timestamp: new Date().toISOString()
      })
    }
  }
}
