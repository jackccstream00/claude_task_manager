import { useUiStore } from '@/store/uiStore'
import { useProjectStore } from '@/store/projectStore'
import NotificationSettings from '../notifications/NotificationSettings'

export default function ProjectSettings(): React.ReactElement | null {
  const project = useProjectStore((s) => s.selectedProject)
  const isOpen = useUiStore((s) => s.projectSettingsOpen)
  const close = useUiStore((s) => s.closeProjectSettings)

  if (!isOpen || !project) return null

  const handleNotificationChange = async (
    key: 'visual' | 'sound' | 'system',
    value: boolean
  ): Promise<void> => {
    await window.api.projects.update(project.id, {
      notificationConfig: {
        ...project.notificationConfig,
        [key]: value
      }
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={close}>
      <div
        className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <h2 className="text-lg font-semibold text-zinc-100">{project.name} Settings</h2>
          <button onClick={close} className="text-zinc-500 hover:text-zinc-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-6 px-6 py-5">
          <div>
            <label className="mb-1 block text-sm text-zinc-400">Repository Path</label>
            <p className="text-sm text-zinc-300">{project.repoPath}</p>
          </div>

          <NotificationSettings
            visual={project.notificationConfig.visual}
            sound={project.notificationConfig.sound}
            system={project.notificationConfig.system}
            onChange={handleNotificationChange}
          />
        </div>

        <div className="flex justify-end border-t border-zinc-800 px-6 py-3">
          <button
            onClick={close}
            className="rounded bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
