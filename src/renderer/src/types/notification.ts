export type NotificationType = 'input-needed' | 'session-complete' | 'error' | 'info'

export interface AppNotification {
  id: string
  type: NotificationType
  projectId: string
  projectName: string
  title: string
  message: string
  timestamp: string
  read: boolean
}
