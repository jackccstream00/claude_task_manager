import { useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { useProjectStore } from '@/store/projectStore'
import { useTicketStore } from '@/store/ticketStore'
import { useUiStore } from '@/store/uiStore'
import KanbanColumn from './KanbanColumn'
import TicketCard from './TicketCard'
import TicketDetail from './TicketDetail'
import ActivityFeed from './ActivityFeed'
import TerminalStrip from './TerminalStrip'
import type { Ticket } from '@/types/ticket'

export default function KanbanBoard(): React.ReactElement {
  const selectedProject = useProjectStore((s) => s.selectedProject)
  const tickets = useTicketStore((s) => s.tickets)
  const fetchTickets = useTicketStore((s) => s.fetchTickets)
  const moveTicket = useTicketStore((s) => s.moveTicket)
  const detailOpen = useTicketStore((s) => s.detailOpen)
  const activityFeedOpen = useUiStore((s) => s.activityFeedOpen)
  const terminalStripOpen = useUiStore((s) => s.terminalStripOpen)
  const searchQuery = useUiStore((s) => s.searchQuery)

  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null)

  const columns = selectedProject?.columns ?? ['Backlog', 'In Progress', 'Review', 'Done']

  useEffect(() => {
    if (selectedProject) {
      fetchTickets(selectedProject.id)
    }
  }, [selectedProject, fetchTickets])

  const filteredTickets = useMemo(() => {
    if (!searchQuery.trim()) return tickets
    const q = searchQuery.toLowerCase()
    return tickets.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    )
  }, [tickets, searchQuery])

  const ticketsByColumn = useMemo(() => {
    const map: Record<string, Ticket[]> = {}
    for (const col of columns) {
      map[col] = filteredTickets.filter((t) => t.column === col)
    }
    return map
  }, [filteredTickets, columns])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragStart = (event: DragStartEvent): void => {
    const ticket = tickets.find((t) => t.id === event.active.id)
    setActiveTicket(ticket ?? null)
  }

  const handleDragOver = (_event: DragOverEvent): void => {
    // Could implement preview here
  }

  const handleDragEnd = (event: DragEndEvent): void => {
    setActiveTicket(null)
    const { active, over } = event
    if (!over || !selectedProject) return

    const ticketId = active.id as string
    const targetColumn = over.id as string

    // Only move if it's a column
    if (columns.includes(targetColumn)) {
      const ticket = tickets.find((t) => t.id === ticketId)
      if (ticket && ticket.column !== targetColumn) {
        moveTicket(selectedProject.id, ticketId, targetColumn)
      }
    }
  }

  if (!selectedProject) {
    return (
      <div className="flex h-full items-center justify-center text-zinc-500">
        <div className="text-center">
          <p className="text-lg">No project selected</p>
          <p className="mt-1 text-sm">Select a project from the sidebar or add a new one</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 gap-4 overflow-x-auto p-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            {columns.map((column) => (
              <KanbanColumn
                key={column}
                column={column}
                tickets={ticketsByColumn[column] ?? []}
                projectId={selectedProject.id}
              />
            ))}
            <DragOverlay>
              {activeTicket ? <TicketCard ticket={activeTicket} overlay /> : null}
            </DragOverlay>
          </DndContext>
        </div>

        {activityFeedOpen && (
          <div className="w-72 border-l border-zinc-800">
            <ActivityFeed projectId={selectedProject.id} />
          </div>
        )}
      </div>

      {terminalStripOpen && <TerminalStrip />}
      {detailOpen && <TicketDetail />}
    </div>
  )
}
