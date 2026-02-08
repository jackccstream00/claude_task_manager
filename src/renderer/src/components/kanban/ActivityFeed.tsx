import { useEffect, useState } from 'react'
import { formatDistanceToNow } from 'date-fns'

interface AuditEntry {
  type: string
  sessionId: string
  toolName?: string
  message?: string
  timestamp: string
}

interface Props {
  projectId: string
}

export default function ActivityFeed({ projectId }: Props): React.ReactElement {
  const [entries, setEntries] = useState<AuditEntry[]>([])

  useEffect(() => {
    window.api.audit.list(projectId).then(setEntries)

    // Also listen for live events
    const cleanup = window.api.hooks.onEvent((event: unknown) => {
      const ev = event as { projectId?: string; type?: string }
      if (ev.projectId === projectId) {
        // Refresh on new events
        window.api.audit.list(projectId).then(setEntries)
      }
    })
    return cleanup
  }, [projectId])

  const getIcon = (type: string): string => {
    switch (type) {
      case 'Notification':
        return 'bell'
      case 'Stop':
        return 'check'
      case 'PostToolUse':
        return 'tool'
      case 'SessionStart':
        return 'play'
      default:
        return 'info'
    }
  }

  const getLabel = (entry: AuditEntry): string => {
    switch (entry.type) {
      case 'Notification':
        return entry.message || 'Input needed'
      case 'Stop':
        return 'Session complete'
      case 'PostToolUse':
        return `Used ${entry.toolName || 'tool'}`
      case 'SessionStart':
        return 'Session started'
      default:
        return entry.type
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-800 px-3 py-2.5">
        <h3 className="text-sm font-medium text-zinc-300">Activity</h3>
      </div>
      <div className="flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="flex h-32 items-center justify-center p-4">
            <p className="text-center text-xs text-zinc-600">
              Activity will appear here when hooks are configured
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {[...entries].reverse().map((entry, i) => (
              <div key={i} className="flex items-start gap-2 border-b border-zinc-800/50 px-3 py-2">
                <span className="mt-0.5 text-xs text-zinc-600">{getIcon(entry.type) === 'bell' ? '\u25CF' : '\u25CB'}</span>
                <div className="flex-1">
                  <p className="text-xs text-zinc-400">{getLabel(entry)}</p>
                  <p className="text-xs text-zinc-600">
                    {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
