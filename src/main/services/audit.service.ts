import { DataStore } from './data-store'
import { getActivityPath } from '../utils/paths'
import { ACTIVITY_LOG_CAP } from '../utils/constants'

export interface AuditEntry {
  type: string
  sessionId: string
  toolName?: string
  message?: string
  timestamp: string
}

interface ActivityLog {
  entries: AuditEntry[]
}

export class AuditService {
  private store = new DataStore()

  async log(projectId: string, entry: AuditEntry): Promise<void> {
    const path = getActivityPath(projectId)
    const data = await this.store.read<ActivityLog>(path)
    const entries = data.entries ?? []

    entries.push(entry)

    // FIFO cap
    while (entries.length > ACTIVITY_LOG_CAP) {
      entries.shift()
    }

    await this.store.write(path, { entries })
  }

  async getLog(projectId: string): Promise<AuditEntry[]> {
    const path = getActivityPath(projectId)
    const data = await this.store.read<ActivityLog>(path)
    return data.entries ?? []
  }
}
