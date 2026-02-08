import { useTerminalStore } from '@/store/terminalStore'
import { useProjectStore } from '@/store/projectStore'
import { useUiStore } from '@/store/uiStore'

export default function TerminalStrip(): React.ReactElement {
  const terminals = useTerminalStore((s) => s.terminals)
  const addTerminal = useTerminalStore((s) => s.addTerminal)
  const toggleTerminalStrip = useUiStore((s) => s.toggleTerminalStrip)
  const setView = useUiStore((s) => s.setView)
  const selectedProject = useProjectStore((s) => s.selectedProject)

  const handleNewTerminal = (): void => {
    if (!selectedProject) return
    addTerminal(selectedProject.id, selectedProject.name, selectedProject.repoPath)
    setView('terminals')
  }

  return (
    <div className="border-t border-zinc-800 bg-zinc-925">
      <div className="flex items-center justify-between px-3 py-1.5">
        <div className="flex items-center gap-2">
          <h4 className="text-xs font-medium text-zinc-500">Terminals</h4>
          <span className="rounded-full bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-600">
            {terminals.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleNewTerminal}
            disabled={!selectedProject}
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300 disabled:opacity-50"
            title="Open new terminal"
          >
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>New</span>
          </button>
          <button
            onClick={() => setView('terminals')}
            className="rounded p-1 text-xs text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
            title="Open terminal grid"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={toggleTerminalStrip}
            className="rounded p-1 text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {terminals.length > 0 && (
        <div className="flex gap-2 overflow-x-auto px-3 pb-2">
          {terminals.map((t) => (
            <div
              key={t.id}
              className={`flex-shrink-0 rounded-md border px-3 py-1.5 text-xs ${
                t.status === 'running'
                  ? 'border-green-800/50 bg-green-950/30 text-green-400'
                  : t.status === 'input-needed'
                    ? 'border-orange-800/50 bg-orange-950/30 text-orange-400'
                    : 'border-zinc-800 bg-zinc-900 text-zinc-500'
              }`}
            >
              {t.projectName}
            </div>
          ))}
        </div>
      )}

      {terminals.length === 0 && (
        <div className="px-3 pb-2">
          <p className="text-xs text-zinc-700">No active terminals</p>
        </div>
      )}
    </div>
  )
}
