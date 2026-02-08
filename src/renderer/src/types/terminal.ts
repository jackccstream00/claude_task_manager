export type TerminalStatus = 'running' | 'input-needed' | 'idle' | 'exited'

export interface TerminalInfo {
  id: string
  projectId: string
  projectName: string
  cwd: string
  status: TerminalStatus
  createdAt: string
}
