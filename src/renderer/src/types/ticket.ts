export interface Subtask {
  id: string
  title: string
  completed: boolean
}

export interface Ticket {
  id: string
  projectId: string
  title: string
  description: string
  column: string
  subtasks: Subtask[]
  createdAt: string
  updatedAt: string
}

export interface CreateTicketInput {
  title: string
  description?: string
  column?: string
}
