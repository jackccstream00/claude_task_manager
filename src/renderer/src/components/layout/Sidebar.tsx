import { useUiStore } from '@/store/uiStore'
import { useProjectStore } from '@/store/projectStore'
import ProjectList from '../projects/ProjectList'
import SessionList from '../sessions/SessionList'

export default function Sidebar(): React.ReactElement {
  const collapsed = useUiStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)
  const setSelectedProject = useProjectStore((s) => s.setSelectedProject)
  const selectedProject = useProjectStore((s) => s.selectedProject)
  const openAddDialog = useProjectStore((s) => s.openAddDialog)
  const openSettings = useUiStore((s) => s.openProjectSettings)

  return (
    <aside
      className={`flex flex-col border-r border-zinc-800 bg-zinc-925 transition-all duration-200 ${
        collapsed ? 'w-14' : 'w-64'
      }`}
    >
      {/* macOS traffic light spacer */}
      <div className="h-10 flex-shrink-0" />

      <div className="flex h-10 flex-shrink-0 items-center justify-between px-3">
        {!collapsed && (
          <span className="text-sm font-semibold text-zinc-300">Projects</span>
        )}
        <button
          onClick={toggleSidebar}
          className="rounded p-1.5 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg
            className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {!collapsed && (
        <>
          <div className="flex-1 overflow-y-auto px-2">
            <ProjectList onSelect={setSelectedProject} />
            {selectedProject && (
              <div className="mt-4 border-t border-zinc-800 pt-3 px-1">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Sessions</span>
                  <button
                    onClick={openSettings}
                    className="rounded p-1 text-zinc-600 hover:bg-zinc-800 hover:text-zinc-300"
                    title="Project settings"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                </div>
                <SessionList />
              </div>
            )}
          </div>
          <div className="flex-shrink-0 border-t border-zinc-800 p-2">
            <button
              onClick={openAddDialog}
              className="flex w-full items-center gap-2 rounded-md bg-zinc-800/60 px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Project
            </button>
          </div>
        </>
      )}
    </aside>
  )
}
