export interface Session {
  id: string
  projectPath: string
  title: string
  summary: string
  timestamp: string
  messageCount: number
  totalTokens: number
  gitBranch?: string
}
