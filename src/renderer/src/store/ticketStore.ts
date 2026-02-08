import { create } from 'zustand'
import type { Ticket, CreateTicketInput } from '@/types/ticket'

interface TicketState {
  tickets: Ticket[]
  selectedTicket: Ticket | null
  detailOpen: boolean
  loading: boolean
  setTickets: (tickets: Ticket[]) => void
  setSelectedTicket: (ticket: Ticket | null) => void
  openDetail: (ticket: Ticket) => void
  closeDetail: () => void
  fetchTickets: (projectId: string) => Promise<void>
  createTicket: (projectId: string, input: CreateTicketInput) => Promise<Ticket>
  updateTicket: (projectId: string, id: string, data: Partial<Ticket>) => Promise<void>
  removeTicket: (projectId: string, id: string) => Promise<void>
  moveTicket: (projectId: string, id: string, column: string) => Promise<void>
}

export const useTicketStore = create<TicketState>((set, get) => ({
  tickets: [],
  selectedTicket: null,
  detailOpen: false,
  loading: false,

  setTickets: (tickets) => set({ tickets }),
  setSelectedTicket: (ticket) => set({ selectedTicket: ticket }),
  openDetail: (ticket) => set({ selectedTicket: ticket, detailOpen: true }),
  closeDetail: () => set({ detailOpen: false }),

  fetchTickets: async (projectId) => {
    set({ loading: true })
    const tickets = await window.api.tickets.list(projectId)
    set({ tickets, loading: false })
  },

  createTicket: async (projectId, input) => {
    const ticket = await window.api.tickets.create(projectId, input)
    await get().fetchTickets(projectId)
    return ticket
  },

  updateTicket: async (projectId, id, data) => {
    await window.api.tickets.update(projectId, id, data)
    await get().fetchTickets(projectId)
    // Update selected ticket if it's the one being edited
    const selected = get().selectedTicket
    if (selected?.id === id) {
      const updated = await window.api.tickets.get(projectId, id)
      set({ selectedTicket: updated })
    }
  },

  removeTicket: async (projectId, id) => {
    await window.api.tickets.remove(projectId, id)
    await get().fetchTickets(projectId)
    if (get().selectedTicket?.id === id) {
      set({ selectedTicket: null, detailOpen: false })
    }
  },

  moveTicket: async (projectId, id, column) => {
    await window.api.tickets.move(projectId, id, column)
    await get().fetchTickets(projectId)
  }
}))
