import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { useTicketStore } from '@/store/ticketStore'
import TicketCard from './TicketCard'
import type { Ticket } from '@/types/ticket'

interface Props {
  column: string
  tickets: Ticket[]
  projectId: string
}

export default function KanbanColumn({ column, tickets, projectId }: Props): React.ReactElement {
  const createTicket = useTicketStore((s) => s.createTicket)
  const [adding, setAdding] = useState(false)
  const [newTitle, setNewTitle] = useState('')

  const { setNodeRef, isOver } = useDroppable({ id: column })

  const handleAdd = async (): Promise<void> => {
    if (!newTitle.trim()) return
    await createTicket(projectId, { title: newTitle.trim(), column })
    setNewTitle('')
    setAdding(false)
  }

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 flex-shrink-0 flex-col rounded-xl bg-zinc-900/50 transition-colors ${
        isOver ? 'bg-zinc-800/50 ring-1 ring-accent/30' : ''
      }`}
    >
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium text-zinc-300">{column}</h3>
          <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-500">
            {tickets.length}
          </span>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="rounded p-1 text-zinc-600 hover:bg-zinc-800 hover:text-zinc-400"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-2 pb-2">
        {tickets.map((ticket) => (
          <TicketCard key={ticket.id} ticket={ticket} />
        ))}

        {adding && (
          <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-2">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd()
                if (e.key === 'Escape') {
                  setAdding(false)
                  setNewTitle('')
                }
              }}
              placeholder="Ticket title..."
              className="mb-2 w-full rounded bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100 placeholder-zinc-600 outline-none"
              autoFocus
            />
            <div className="flex gap-1">
              <button
                onClick={handleAdd}
                className="rounded bg-accent px-2.5 py-1 text-xs font-medium text-white hover:bg-accent-hover"
              >
                Add
              </button>
              <button
                onClick={() => {
                  setAdding(false)
                  setNewTitle('')
                }}
                className="rounded px-2.5 py-1 text-xs text-zinc-500 hover:bg-zinc-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
