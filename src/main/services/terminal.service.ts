import * as pty from 'node-pty'
import { platform } from 'os'

interface TerminalCallbacks {
  onData: (data: string) => void
  onExit: (code: number) => void
}

export class TerminalService {
  private terminals = new Map<string, pty.IPty>()

  spawn(id: string, cwd: string, callbacks: TerminalCallbacks): void {
    if (this.terminals.has(id)) {
      this.destroy(id)
    }

    const shell = platform() === 'win32' ? 'powershell.exe' : process.env.SHELL || '/bin/zsh'
    const args = platform() === 'win32' ? [] : ['-l']

    const terminal = pty.spawn(shell, args, {
      name: 'xterm-256color',
      cols: 80,
      rows: 24,
      cwd,
      env: {
        ...process.env,
        TERM: 'xterm-256color'
      } as Record<string, string>
    })

    terminal.onData((data) => callbacks.onData(data))
    terminal.onExit(({ exitCode }) => {
      callbacks.onExit(exitCode)
      this.terminals.delete(id)
    })

    this.terminals.set(id, terminal)
  }

  write(id: string, data: string): void {
    this.terminals.get(id)?.write(data)
  }

  resize(id: string, cols: number, rows: number): void {
    this.terminals.get(id)?.resize(cols, rows)
  }

  destroy(id: string): void {
    const terminal = this.terminals.get(id)
    if (terminal) {
      terminal.kill()
      this.terminals.delete(id)
    }
  }

  destroyAll(): void {
    for (const [id] of this.terminals) {
      this.destroy(id)
    }
  }

  getIds(): string[] {
    return Array.from(this.terminals.keys())
  }
}
