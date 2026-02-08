import type { TerminalInfo } from '@/types/terminal'

interface Props {
  terminal: TerminalInfo
  maximized: boolean
  onMaximize: () => void
  onClose: () => void
}

export default function TerminalHeader({
  terminal,
  maximized,
  onMaximize,
  onClose
}: Props): React.ReactElement {
  const statusColor =
    terminal.status === 'running'
      ? 'bg-green-500'
      : terminal.status === 'input-needed'
        ? 'bg-orange-500'
        : terminal.status === 'idle'
          ? 'bg-zinc-500'
          : 'bg-zinc-700'

  return (
    <div className="flex items-center justify-between bg-zinc-900 px-3 py-1.5">
      <div className="flex items-center gap-2">
        <div className={`h-2 w-2 rounded-full ${statusColor}`} />
        <span className="text-xs font-medium text-zinc-400">{terminal.projectName}</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={onMaximize}
          className="rounded p-1 text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
          title={maximized ? 'Restore' : 'Maximize'}
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {maximized ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
            )}
          </svg>
        </button>
        <button
          onClick={onClose}
          className="rounded p-1 text-zinc-600 hover:bg-zinc-800 hover:text-red-400"
          title="Close terminal"
        >
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
