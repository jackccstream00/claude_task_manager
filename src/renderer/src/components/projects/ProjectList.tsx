import { useEffect } from 'react'
import { useProjectStore } from '@/store/projectStore'
import { useTerminalStore } from '@/store/terminalStore'
import type { Project } from '@/types/project'

interface Props {
  onSelect: (project: Project | null) => void
}

function useProjectStatus(projectId: string): 'input-needed' | 'running' | 'idle' {
  const terminals = useTerminalStore((s) => s.terminals)
  const projectTerminals = terminals.filter((t) => t.projectId === projectId)

  if (projectTerminals.length === 0) return 'idle'
  if (projectTerminals.some((t) => t.status === 'input-needed')) return 'input-needed'
  if (projectTerminals.some((t) => t.status === 'running')) return 'running'
  return 'idle'
}

const statusColors: Record<string, string> = {
  'input-needed': 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]',
  running: 'bg-emerald-500 shadow-[0_0_6px_rgba(34,197,94,0.6)]',
  idle: 'bg-zinc-600'
}

function ProjectItem({
  project,
  selected,
  onSelect
}: {
  project: Project
  selected: boolean
  onSelect: () => void
}): React.ReactElement {
  const status = useProjectStatus(project.id)

  return (
    <button
      onClick={onSelect}
      className={`flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
        selected
          ? 'bg-zinc-800 text-zinc-100'
          : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300'
      }`}
    >
      <div className={`h-2 w-2 shrink-0 rounded-full transition-all ${statusColors[status]}`} />
      <span className="truncate">{project.name}</span>
    </button>
  )
}

export default function ProjectList({ onSelect }: Props): React.ReactElement {
  const projects = useProjectStore((s) => s.projects)
  const selectedProject = useProjectStore((s) => s.selectedProject)
  const fetchProjects = useProjectStore((s) => s.fetchProjects)

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  if (projects.length === 0) {
    return (
      <div className="px-2 py-8 text-center text-xs text-zinc-600">
        No projects yet. Click &quot;Add Project&quot; to get started.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-0.5">
      {projects.map((project) => (
        <ProjectItem
          key={project.id}
          project={project}
          selected={selectedProject?.id === project.id}
          onSelect={() => onSelect(project)}
        />
      ))}
    </div>
  )
}
