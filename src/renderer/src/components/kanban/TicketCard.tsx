import { useDraggable } from '@dnd-kit/core'
import { useTicketStore } from '@/store/ticketStore'
import type { Ticket } from '@/types/ticket'

interface Props {
  ticket: Ticket
  overlay?: boolean
}

export default function TicketCard({ ticket, overlay }: Props): React.ReactElement {
  const openDetail = useTicketStore((s) => s.openDetail)
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: ticket.id
  })

  const completedSubtasks = ticket.subtasks.filter((s) => s.completed).length
  const totalSubtasks = ticket.subtasks.length

  return (
    <div
      ref={!overlay ? setNodeRef : undefined}
      {...(!overlay ? { ...attributes, ...listeners } : {})}
      onClick={() => !overlay && openDetail(ticket)}
      className={`cursor-pointer rounded-lg border border-zinc-800 bg-zinc-900 p-3 transition-all hover:border-zinc-700 ${
        isDragging ? 'opacity-30' : ''
      } ${overlay ? 'rotate-2 shadow-xl ring-1 ring-accent/40' : ''}`}
    >
      <p className="text-sm text-zinc-200">{ticket.title}</p>
      {totalSubtasks > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-zinc-800">
            <div
              className="h-1.5 rounded-full bg-accent transition-all"
              style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%` }}
            />
          </div>
          <span className="text-xs text-zinc-500">
            {completedSubtasks}/{totalSubtasks}
          </span>
        </div>
      )}
      {ticket.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-zinc-500">{ticket.description}</p>
      )}
    </div>
  )
}
