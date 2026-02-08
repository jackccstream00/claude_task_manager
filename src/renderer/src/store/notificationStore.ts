import { create } from 'zustand'
import type { AppNotification } from '@/types/notification'
import { v4 as uuid } from 'uuid'

interface NotificationState {
  notifications: AppNotification[]
  unreadCount: number
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void
  markRead: (id: string) => void
  markAllRead: () => void
  clearAll: () => void
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,

  addNotification: (n) => {
    const notification: AppNotification = {
      ...n,
      id: uuid(),
      timestamp: new Date().toISOString(),
      read: false
    }
    set((s) => ({
      notifications: [notification, ...s.notifications].slice(0, 100),
      unreadCount: s.unreadCount + 1
    }))
  },

  markRead: (id) => {
    const n = get().notifications.find((n) => n.id === id)
    if (n && !n.read) {
      set((s) => ({
        notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        unreadCount: Math.max(0, s.unreadCount - 1)
      }))
    }
  },

  markAllRead: () => {
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0
    }))
  },

  clearAll: () => set({ notifications: [], unreadCount: 0 })
}))
