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

// Track timer IDs for cleanup
const timerRegistry = new Map<string, ReturnType<typeof setTimeout>>();

function registerTimer(id: string, timerId: ReturnType<typeof setTimeout>) {
  timerRegistry.set(id, timerId);
}

function clearTimerFor(id: string) {
  const timerId = timerRegistry.get(id);
  if (timerId !== undefined) {
    clearTimeout(timerId);
    timerRegistry.delete(id);
  }
}

function clearAllTimers() {
  timerRegistry.forEach(timerId => clearTimeout(timerId));
  timerRegistry.clear();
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
          const timerId = setTimeout(() => {
            timerRegistry.delete(id);
            get().removeNotification(id);
          }, newNotification.duration);
          registerTimer(id, timerId);
        }

        return id;
      },

      removeNotification: (id) => {
        clearTimerFor(id);
        const { notifications } = get();
        set({ notifications: notifications.filter((n) => n.id !== id) });
      },

      clearNotifications: () => {
        clearAllTimers();
        set({ notifications: [], toasts: [] });
      },

      showToast: (message, type = 'info', duration = 3000) => {
        const id = generateId();
        const { toasts } = get();

        const toast: Toast = { id, message, type, duration };
        set({ toasts: [...toasts, toast] });

        const timerId = setTimeout(() => {
          timerRegistry.delete(id);
          get().hideToast(id);
        }, duration);
        registerTimer(id, timerId);

        return id;
      },

      hideToast: (id) => {
        clearTimerFor(id);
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
