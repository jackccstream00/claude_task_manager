import { create } from 'zustand'
import type { Project, CreateProjectInput } from '@/types/project'

interface ProjectState {
  projects: Project[]
  selectedProject: Project | null
  addDialogOpen: boolean
  loading: boolean
  setProjects: (projects: Project[]) => void
  setSelectedProject: (project: Project | null) => void
  openAddDialog: () => void
  closeAddDialog: () => void
  fetchProjects: () => Promise<void>
  createProject: (input: CreateProjectInput) => Promise<Project>
  removeProject: (id: string) => Promise<void>
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  selectedProject: null,
  addDialogOpen: false,
  loading: false,

  setProjects: (projects) => set({ projects }),
  setSelectedProject: (project) => set({ selectedProject: project }),
  openAddDialog: () => set({ addDialogOpen: true }),
  closeAddDialog: () => set({ addDialogOpen: false }),

  fetchProjects: async () => {
    set({ loading: true })
    const projects = await window.api.projects.list()
    set({ projects, loading: false })
    // Auto-select first if nothing selected
    if (!get().selectedProject && projects.length > 0) {
      set({ selectedProject: projects[0] })
    }
  },

  createProject: async (input) => {
    const project = await window.api.projects.create(input)
    const projects = await window.api.projects.list()
    set({ projects, selectedProject: project, addDialogOpen: false })
    return project
  },

  removeProject: async (id) => {
    await window.api.projects.remove(id)
    const projects = await window.api.projects.list()
    const selected = get().selectedProject
    set({
      projects,
      selectedProject: selected?.id === id ? (projects[0] ?? null) : selected
    })
  }
}))
