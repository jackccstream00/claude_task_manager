export interface Project {
  id: string
  name: string
  repoPath: string
  columns: string[]
  hookConfig: {
    enabled: boolean
    webhookPort: number
  }
  notificationConfig: {
    visual: boolean
    sound: boolean
    system: boolean
  }
  createdAt: string
  updatedAt: string
}

export interface CreateProjectInput {
  name: string
  repoPath: string
  initGit?: boolean
  remoteUrl?: string
}
