import { useTerminalStore } from '@/store/terminalStore'
import { useProjectStore } from '@/store/projectStore'
import TerminalPanel from './TerminalPanel'

export default function TerminalGrid(): React.ReactElement {
  const terminals = useTerminalStore((s) => s.terminals)
  const maximizedTerminal = useTerminalStore((s) => s.maximizedTerminal)
  const setMaximized = useTerminalStore((s) => s.setMaximized)
  const removeTerminal = useTerminalStore((s) => s.removeTerminal)
  const addTerminal = useTerminalStore((s) => s.addTerminal)
  const selectedProject = useProjectStore((s) => s.selectedProject)

  const handleNewTerminal = (): void => {
    if (!selectedProject) return
    addTerminal(selectedProject.id, selectedProject.name, selectedProject.repoPath)
  }

  const gridCols =
    terminals.length <= 1
      ? 'grid-cols-1'
      : terminals.length <= 4
        ? 'grid-cols-2'
        : 'grid-cols-3'

  if (terminals.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 text-zinc-500">
        <svg className="h-12 w-12 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1}
            d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <p>No terminals open</p>
        <button
          onClick={handleNewTerminal}
          disabled={!selectedProject}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:opacity-50"
        >
          Open Terminal
        </button>
      </div>
    )
  }

  return (
    <div className="relative h-full p-2">
      <div className={`grid h-full gap-2 ${gridCols}`}>
        {terminals.map((terminal) => {
          if (maximizedTerminal && maximizedTerminal !== terminal.id) return null
          return (
            <TerminalPanel
              key={terminal.id}
              terminal={terminal}
              maximized={maximizedTerminal === terminal.id}
              onMaximize={() =>
                setMaximized(maximizedTerminal === terminal.id ? null : terminal.id)
              }
              onClose={() => removeTerminal(terminal.id)}
            />
          )
        })}
      </div>

      {!maximizedTerminal && (
        <button
          onClick={handleNewTerminal}
          disabled={!selectedProject}
          className="absolute bottom-4 right-4 rounded-full bg-accent p-3 text-white shadow-lg hover:bg-accent-hover disabled:opacity-50"
          title="New terminal"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      )}
    </div>
  )
}
