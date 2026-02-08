import { useUiStore, type View } from '@/store/uiStore'
import { useProjectStore } from '@/store/projectStore'
import NotificationBadge from '../notifications/NotificationBadge'

export default function TopBar(): React.ReactElement {
  const view = useUiStore((s) => s.view)
  const setView = useUiStore((s) => s.setView)
  const toggleActivityFeed = useUiStore((s) => s.toggleActivityFeed)
  const searchQuery = useUiStore((s) => s.searchQuery)
  const setSearchQuery = useUiStore((s) => s.setSearchQuery)
  const selectedProject = useProjectStore((s) => s.selectedProject)

  const viewOptions: { value: View; label: string }[] = [
    { value: 'dashboard', label: 'Dashboard' },
    { value: 'terminals', label: 'Terminals' }
  ]

  return (
    <header className="flex h-12 items-center justify-between border-b border-zinc-800 bg-zinc-925 px-4 app-drag">
      <div className="flex items-center gap-3 app-no-drag">
        <h1 className="text-sm font-medium text-zinc-300">
          {selectedProject?.name ?? 'Claude Task Manager'}
        </h1>
        {view === 'dashboard' && selectedProject && (
          <div className="relative">
            <svg className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tickets..."
              className="w-48 rounded-md border border-zinc-800 bg-zinc-900 py-1 pl-8 pr-3 text-xs text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 app-no-drag">
        <NotificationBadge />

        <button
          onClick={toggleActivityFeed}
          className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300"
          title="Toggle activity feed"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </button>

        <div className="flex rounded-md bg-zinc-800 p-0.5">
          {viewOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setView(opt.value)}
              className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                view === opt.value
                  ? 'bg-zinc-700 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
