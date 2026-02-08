import { useEffect } from 'react'
import { useTerminalStore } from '@/store/terminalStore'
import { useNotificationStore } from '@/store/notificationStore'
import { useProjectStore } from '@/store/projectStore'
import { playInputNeededSound, playCompletionSound } from '@/utils/sound'

interface HookEvent {
  type: string
  projectId?: string
  projectName?: string
  message?: string
  session_id?: string
  cwd?: string
}

export default function HookEventListener(): null {
  const terminals = useTerminalStore((s) => s.terminals)
  const setTerminalStatus = useTerminalStore((s) => s.setTerminalStatus)
  const addNotification = useNotificationStore((s) => s.addNotification)
  const projects = useProjectStore((s) => s.projects)

  useEffect(() => {
    const cleanup = window.api.hooks.onEvent((raw: unknown) => {
      const event = raw as HookEvent
      if (!event.projectId) return

      // Find project config for sound setting
      const project = projects.find((p) => p.id === event.projectId)
      const soundEnabled = project?.notificationConfig?.sound ?? true

      // Find terminals belonging to this project
      const projectTerminals = terminals.filter((t) => t.projectId === event.projectId)

      switch (event.type) {
        case 'Notification':
          // Mark all project terminals as input-needed
          for (const t of projectTerminals) {
            setTerminalStatus(t.id, 'input-needed')
          }
          addNotification({
            type: 'input-needed',
            projectId: event.projectId,
            projectName: event.projectName || 'Unknown',
            title: 'Input Needed',
            message: event.message || 'Claude needs your attention'
          })
          if (soundEnabled) playInputNeededSound()
          break

        case 'Stop':
          // Mark all project terminals as idle (finished)
          for (const t of projectTerminals) {
            setTerminalStatus(t.id, 'idle')
          }
          addNotification({
            type: 'session-complete',
            projectId: event.projectId,
            projectName: event.projectName || 'Unknown',
            title: 'Session Complete',
            message: 'Claude has finished'
          })
          if (soundEnabled) playCompletionSound()
          break

        case 'SessionStart':
          // Mark terminals as running
          for (const t of projectTerminals) {
            setTerminalStatus(t.id, 'running')
          }
          break

        case 'PostToolUse':
          // Keep terminals marked as running
          for (const t of projectTerminals) {
            if (t.status !== 'running') {
              setTerminalStatus(t.id, 'running')
            }
          }
          break
      }
    })

    return cleanup
  }, [terminals, projects, setTerminalStatus, addNotification])

  return null
}
