import { create } from 'zustand'

export type View = 'dashboard' | 'terminals'

interface UiState {
  view: View
  setView: (view: View) => void
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  activityFeedOpen: boolean
  toggleActivityFeed: () => void
  terminalStripOpen: boolean
  toggleTerminalStrip: () => void
  projectSettingsOpen: boolean
  openProjectSettings: () => void
  closeProjectSettings: () => void
  searchQuery: string
  setSearchQuery: (query: string) => void
}

export const useUiStore = create<UiState>((set) => ({
  view: 'dashboard',
  setView: (view) => set({ view }),
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  activityFeedOpen: false,
  toggleActivityFeed: () => set((s) => ({ activityFeedOpen: !s.activityFeedOpen })),
  terminalStripOpen: true,
  toggleTerminalStrip: () => set((s) => ({ terminalStripOpen: !s.terminalStripOpen })),
  projectSettingsOpen: false,
  openProjectSettings: () => set({ projectSettingsOpen: true }),
  closeProjectSettings: () => set({ projectSettingsOpen: false }),
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query })
}))
