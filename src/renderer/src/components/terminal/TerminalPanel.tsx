import type { TerminalInfo } from '@/types/terminal'
import TerminalHeader from './TerminalHeader'
import TerminalInstance from './TerminalInstance'

interface Props {
  terminal: TerminalInfo
  maximized: boolean
  onMaximize: () => void
  onClose: () => void
}

export default function TerminalPanel({
  terminal,
  maximized,
  onMaximize,
  onClose
}: Props): React.ReactElement {
  const panelClass =
    terminal.status === 'running'
      ? 'terminal-panel-running'
      : terminal.status === 'input-needed'
        ? 'terminal-panel-input-needed'
        : 'terminal-panel-idle'

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-lg border ${panelClass} ${
        maximized ? 'absolute inset-0 z-10' : ''
      }`}
    >
      <TerminalHeader
        terminal={terminal}
        maximized={maximized}
        onMaximize={onMaximize}
        onClose={onClose}
      />
      <div className="flex-1 overflow-hidden bg-zinc-950">
        <TerminalInstance id={terminal.id} />
      </div>
    </div>
  )
}
