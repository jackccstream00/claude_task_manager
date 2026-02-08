import { useUiStore } from '@/store/uiStore'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import AddProjectDialog from '../projects/AddProjectDialog'
import ProjectSettings from '../projects/ProjectSettings'
import KanbanBoard from '../kanban/KanbanBoard'
import TerminalGrid from '../terminal/TerminalGrid'

export default function MainLayout(): React.ReactElement {
  const view = useUiStore((s) => s.view)

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar />
        <main className="relative flex-1 overflow-hidden">
          <div className={`absolute inset-0 ${view === 'dashboard' ? '' : 'invisible pointer-events-none'}`}>
            <KanbanBoard />
          </div>
          <div className={`absolute inset-0 ${view === 'terminals' ? '' : 'invisible pointer-events-none'}`}>
            <TerminalGrid />
          </div>
        </main>
      </div>
      <AddProjectDialog />
      <ProjectSettings />
    </div>
  )
}
