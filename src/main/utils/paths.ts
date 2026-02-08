import { join } from 'path'
import { homedir } from 'os'

const BASE_DIR = join(homedir(), '.claude-taskmanager')

export function getBaseDir(): string {
  return BASE_DIR
}

export function getConfigPath(): string {
  return join(BASE_DIR, 'config.yaml')
}

export function getProjectsDir(): string {
  return join(BASE_DIR, 'projects')
}

export function getProjectDir(projectId: string): string {
  return join(BASE_DIR, 'projects', projectId)
}

export function getProjectFilePath(projectId: string): string {
  return join(BASE_DIR, 'projects', projectId, 'project.yaml')
}

export function getTicketsDir(projectId: string): string {
  return join(BASE_DIR, 'projects', projectId, 'tickets')
}

export function getTicketFilePath(projectId: string, ticketId: string): string {
  return join(BASE_DIR, 'projects', projectId, 'tickets', `${ticketId}.yaml`)
}

export function getActivityPath(projectId: string): string {
  return join(BASE_DIR, 'projects', projectId, 'activity.yaml')
}

export function getSessionsPath(projectId: string): string {
  return join(BASE_DIR, 'projects', projectId, 'sessions.yaml')
}

export function getClaudeProjectsDir(): string {
  return join(homedir(), '.claude', 'projects')
}
