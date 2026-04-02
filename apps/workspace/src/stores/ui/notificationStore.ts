/**
 * Notification & Toast Store
 *
 * Extracted from UIStore to isolate high-frequency toast/notification
 * mutations from the rest of the UI state tree.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Notification, NotificationType, Toast } from './types';

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

interface NotificationState {
  notifications: Notification[];
  toasts: Toast[];
}

interface NotificationActions {
  addNotification: (notification: Omit<Notification, 'id'>) => string;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
  showToast: (message: string, type?: NotificationType, duration?: number) => string;
  hideToast: (id: string) => void;
}

type NotificationStore = NotificationState & NotificationActions;

export const useNotificationStore = create<NotificationStore>()(
  devtools(
    (set, get) => ({
      notifications: [],
      toasts: [],

      addNotification: (notification) => {
        const id = generateId();
        const { notifications } = get();

        const newNotification: Notification = {
          ...notification,
          id,
          duration: notification.duration ?? 5000,
        };

        set({ notifications: [...notifications, newNotification] });

        if (newNotification.duration && newNotification.duration > 0) {
          setTimeout(() => {
            get().removeNotification(id);
          }, newNotification.duration);
        }

        return id;
      },

      removeNotification: (id) => {
        const { notifications } = get();
        set({ notifications: notifications.filter((n) => n.id !== id) });
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },

      showToast: (message, type = 'info', duration = 3000) => {
        const id = generateId();
        const { toasts } = get();

        const toast: Toast = { id, message, type, duration };
        set({ toasts: [...toasts, toast] });

        setTimeout(() => {
          get().hideToast(id);
        }, duration);

        return id;
      },

      hideToast: (id) => {
        const { toasts } = get();
        set({ toasts: toasts.filter((t) => t.id !== id) });
      },
    }),
    { name: 'NotificationStore' }
  )
);

// Selectors
export const selectNotifications = (state: NotificationStore) => state.notifications;
export const selectToasts = (state: NotificationStore) => state.toasts;
