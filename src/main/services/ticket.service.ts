import { v4 as uuid } from 'uuid'
import { DataStore } from './data-store'
import { getTicketsDir, getTicketFilePath } from '../utils/paths'
import fs from 'fs-extra'

export interface SubtaskData {
  id: string
  title: string
  completed: boolean
}

export interface TicketData {
  id: string
  projectId: string
  title: string
  description: string
  column: string
  subtasks: SubtaskData[]
  createdAt: string
  updatedAt: string
}

interface CreateTicketInput {
  title: string
  description?: string
  column?: string
}

export class TicketService {
  private store = new DataStore()

  async list(projectId: string): Promise<TicketData[]> {
    const dir = getTicketsDir(projectId)
    await this.store.ensureDir(dir)
    const files = await fs.readdir(dir)
    const tickets: TicketData[] = []

    for (const file of files) {
      if (!file.endsWith('.yaml')) continue
      const id = file.replace('.yaml', '')
      const data = await this.store.read<TicketData>(getTicketFilePath(projectId, id))
      if (data.id) tickets.push(data)
    }

    return tickets.sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
  }

  async get(projectId: string, id: string): Promise<TicketData | null> {
    const filePath = getTicketFilePath(projectId, id)
    if (!(await this.store.exists(filePath))) return null
    return this.store.read<TicketData>(filePath)
  }

  async create(projectId: string, input: CreateTicketInput): Promise<TicketData> {
    const id = uuid()
    const now = new Date().toISOString()

    const ticket: TicketData = {
      id,
      projectId,
      title: input.title,
      description: input.description ?? '',
      column: input.column ?? 'Backlog',
      subtasks: [],
      createdAt: now,
      updatedAt: now
    }

    await this.store.ensureDir(getTicketsDir(projectId))
    await this.store.write(getTicketFilePath(projectId, id), ticket)
    return ticket
  }

  async update(projectId: string, id: string, data: Partial<TicketData>): Promise<TicketData | null> {
    const existing = await this.get(projectId, id)
    if (!existing) return null

    const updated = {
      ...existing,
      ...data,
      id,
      projectId,
      updatedAt: new Date().toISOString()
    }

    await this.store.write(getTicketFilePath(projectId, id), updated)
    return updated
  }

  async remove(projectId: string, id: string): Promise<void> {
    await this.store.remove(getTicketFilePath(projectId, id))
  }

  async move(projectId: string, id: string, column: string): Promise<TicketData | null> {
    return this.update(projectId, id, { column })
  }
}
