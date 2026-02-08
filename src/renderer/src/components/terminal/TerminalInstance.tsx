import { useEffect, useRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebglAddon } from '@xterm/addon-webgl'
import '@xterm/xterm/css/xterm.css'

interface Props {
  id: string
}

export default function TerminalInstance({ id }: Props): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const term = new Terminal({
      cursorBlink: true,
      cursorStyle: 'bar',
      fontSize: 13,
      fontFamily: 'JetBrains Mono, Menlo, monospace',
      theme: {
        background: '#09090b',
        foreground: '#e4e4e7',
        cursor: '#6d5dfc',
        selectionBackground: '#6d5dfc40',
        black: '#09090b',
        red: '#ef4444',
        green: '#22c55e',
        yellow: '#eab308',
        blue: '#3b82f6',
        magenta: '#a855f7',
        cyan: '#06b6d4',
        white: '#e4e4e7'
      },
      allowProposedApi: true
    })

    const fitAddon = new FitAddon()
    term.loadAddon(fitAddon)
    term.open(container)

    try {
      const webglAddon = new WebglAddon()
      webglAddon.onContextLoss(() => webglAddon.dispose())
      term.loadAddon(webglAddon)
    } catch {
      // canvas fallback
    }

    fitAddon.fit()
    term.focus()

    // Send initial size to the already-spawned pty
    window.api.terminals.resize(id, term.cols, term.rows)

    // xterm -> pty
    term.onData((data) => {
      window.api.terminals.write(id, data)
    })

    term.onResize(({ cols, rows }) => {
      window.api.terminals.resize(id, cols, rows)
    })

    // pty -> xterm
    const removeDataListener = window.api.terminals.onData(id, (data) => {
      term.write(data)
    })

    const removeExitListener = window.api.terminals.onExit(id, () => {
      term.write('\r\n\x1b[90m[Process exited]\x1b[0m\r\n')
    })

    // Auto-fit
    const observer = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        try { fitAddon.fit() } catch { /* */ }
      })
    })
    observer.observe(container)

    // Click to focus
    const handleClick = (): void => term.focus()
    container.addEventListener('click', handleClick)

    return () => {
      observer.disconnect()
      container.removeEventListener('click', handleClick)
      removeDataListener()
      removeExitListener()
      term.dispose()
      // NOTE: we do NOT destroy the pty here — that's the store's job
    }
  }, [id])

  return <div ref={containerRef} className="h-full w-full" />
}
