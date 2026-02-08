import { useState, useEffect } from 'react'
import { useTicketStore } from '@/store/ticketStore'
import { useProjectStore } from '@/store/projectStore'
import { useTerminalStore } from '@/store/terminalStore'
import { useUiStore } from '@/store/uiStore'
import SubtaskList from './SubtaskList'
import type { Subtask } from '@/types/ticket'

export default function TicketDetail(): React.ReactElement | null {
  const ticket = useTicketStore((s) => s.selectedTicket)
  const closeDetail = useTicketStore((s) => s.closeDetail)
  const updateTicket = useTicketStore((s) => s.updateTicket)
  const removeTicket = useTicketStore((s) => s.removeTicket)
  const selectedProject = useProjectStore((s) => s.selectedProject)
  const addTerminal = useTerminalStore((s) => s.addTerminal)
  const setView = useUiStore((s) => s.setView)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (ticket) {
      setTitle(ticket.title)
      setDescription(ticket.description)
    }
  }, [ticket])

  if (!ticket || !selectedProject) return null

  const handleSave = async (): Promise<void> => {
    await updateTicket(selectedProject.id, ticket.id, {
      title: title.trim(),
      description: description.trim()
    })
  }

  const handleSubtasksChange = async (subtasks: Subtask[]): Promise<void> => {
    await updateTicket(selectedProject.id, ticket.id, { subtasks })
  }

  const handleDelete = async (): Promise<void> => {
    await removeTicket(selectedProject.id, ticket.id)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={closeDetail}>
      <div
        className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-500">
            {ticket.column}
          </span>
          <button onClick={closeDetail} className="text-zinc-500 hover:text-zinc-300">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="mb-4">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleSave}
              className="w-full bg-transparent text-lg font-semibold text-zinc-100 outline-none"
            />
          </div>
          <div className="mb-6">
            <label className="mb-1 block text-sm text-zinc-500">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleSave}
              rows={4}
              placeholder="Add a description..."
              className="w-full resize-none rounded-lg border border-zinc-800 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-700"
            />
          </div>
          <SubtaskList subtasks={ticket.subtasks} onChange={handleSubtasksChange} />
        </div>

        <div className="flex justify-between border-t border-zinc-800 px-6 py-3">
          <button
            onClick={handleDelete}
            className="rounded px-3 py-1.5 text-xs text-red-500 hover:bg-red-500/10"
          >
            Delete Ticket
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                addTerminal(selectedProject.id, selectedProject.name, selectedProject.repoPath)
                setView('terminals')
                closeDetail()
              }}
              className="flex items-center gap-1.5 rounded bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Open Terminal
            </button>
            <button
              onClick={closeDetail}
              className="rounded bg-zinc-800 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
