import { create } from 'zustand';
import { notificationApi } from '../api/notification';
import { Notification } from '../types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  total: number;
  loadNotifications: (page?: number, pageSize?: number) => Promise<void>;
  loadUnreadCount: () => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  startPolling: () => void;
  stopPolling: () => void;
}

let pollTimer: ReturnType<typeof setInterval> | null = null;

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  total: 0,

  loadNotifications: async (page = 1, pageSize = 20) => {
    set({ loading: true });
    const result = await notificationApi.list(page, pageSize);
    set({
      notifications: result.items,
      total: result.total,
      loading: false
    });
  },

  loadUnreadCount: async () => {
    try {
      const result = await notificationApi.unreadCount();
      set({ unreadCount: result.count });
    } catch {
      // ignore
    }
  },

  markAsRead: async (id: number) => {
    await notificationApi.markAsRead(id);
    const { notifications, unreadCount } = get();
    set({
      notifications: notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(0, unreadCount - 1)
    });
  },

  markAllAsRead: async () => {
    await notificationApi.markAllAsRead();
    const { notifications } = get();
    set({
      notifications: notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0
    });
  },

  startPolling: () => {
    if (pollTimer) return;
    pollTimer = setInterval(() => {
      void get().loadUnreadCount();
    }, 30000);
  },

  stopPolling: () => {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }
}));
