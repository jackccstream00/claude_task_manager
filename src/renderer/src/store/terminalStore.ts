import { create } from 'zustand'
import type { TerminalInfo, TerminalStatus } from '@/types/terminal'
import { v4 as uuid } from 'uuid'

// Track which ptys have been spawned (survives React re-renders)
const spawnedPtys = new Set<string>()

interface TerminalState {
  terminals: TerminalInfo[]
  maximizedTerminal: string | null
  addTerminal: (projectId: string, projectName: string, cwd: string) => string
  removeTerminal: (id: string) => void
  setTerminalStatus: (id: string, status: TerminalStatus) => void
  setMaximized: (id: string | null) => void
  isSpawned: (id: string) => boolean
  markSpawned: (id: string) => void
}

export const useTerminalStore = create<TerminalState>((set, get) => ({
  terminals: [],
  maximizedTerminal: null,

  addTerminal: (projectId, projectName, cwd) => {
    const id = uuid()
    const info: TerminalInfo = {
      id,
      projectId,
      projectName,
      cwd,
      status: 'running',
      createdAt: new Date().toISOString()
    }
    set((s) => ({ terminals: [...s.terminals, info] }))

    // Spawn the pty immediately — this is the ONE place it gets created
    spawnedPtys.add(id)
    window.api.terminals.spawn(id, cwd)

    return id
  },

  removeTerminal: (id) => {
    // Destroy the pty — this is the ONE place it gets destroyed
    spawnedPtys.delete(id)
    window.api.terminals.destroy(id)

    set((s) => ({
      terminals: s.terminals.filter((t) => t.id !== id),
      maximizedTerminal: get().maximizedTerminal === id ? null : get().maximizedTerminal
    }))
  },

  setTerminalStatus: (id, status) => {
    set((s) => ({
      terminals: s.terminals.map((t) => (t.id === id ? { ...t, status } : t))
    }))
  },

  setMaximized: (id) => set({ maximizedTerminal: id }),

  isSpawned: (id) => spawnedPtys.has(id),
  markSpawned: (id) => spawnedPtys.add(id)
}))
