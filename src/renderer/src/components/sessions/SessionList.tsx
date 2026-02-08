import { useEffect, useState } from 'react'
import { useProjectStore } from '@/store/projectStore'
import { useTerminalStore } from '@/store/terminalStore'
import SessionItem from './SessionItem'
import type { Session } from '@/types/session'

export default function SessionList(): React.ReactElement {
  const selectedProject = useProjectStore((s) => s.selectedProject)
  const addTerminal = useTerminalStore((s) => s.addTerminal)
  const [sessions, setSessions] = useState<Session[]>([])

  useEffect(() => {
    if (selectedProject) {
      window.api.sessions.list(selectedProject.id).then(setSessions)
    }
  }, [selectedProject])

  const handleResume = (sessionId: string): void => {
    if (!selectedProject) return
    const termId = addTerminal(selectedProject.id, selectedProject.name, selectedProject.repoPath)
    window.api.sessions.resume(termId, sessionId, selectedProject.repoPath)
  }

  const handleDelete = async (sessionId: string): Promise<void> => {
    if (!selectedProject) return
    try {
      await window.api.sessions.remove(selectedProject.id, sessionId)
      setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    } catch (err) {
      console.error('Failed to delete session:', err)
    }
  }

  if (!selectedProject) return <div />

  if (sessions.length === 0) {
    return <p className="text-xs text-zinc-600">No sessions found</p>
  }

  return (
    <div className="flex flex-col gap-1.5">
      {sessions.map((session) => (
        <SessionItem
          key={session.id}
          session={session}
          onResume={handleResume}
          onDelete={handleDelete}
        />
      ))}
    </div>
  )
}
