import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Alert, AlertTitle, AlertDescription } from './alert';
import { Button } from '../primitives/button';
import { X, CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';

// Notification types
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number; // in milliseconds, 0 = persistent
  action?: {
    label: string;
    onClick: () => void;
  };
  onDismiss?: () => void;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => string;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

// Helper hook for easy notification creation
export const useToast = () => {
  const { addNotification } = useNotifications();

  return {
    toast: {
      success: (title: string, message?: string, options?: Partial<Notification>) =>
        addNotification({ type: 'success', title, message, duration: 5000, ...options }),
      error: (title: string, message?: string, options?: Partial<Notification>) =>
        addNotification({ type: 'error', title, message, duration: 7000, ...options }),
      warning: (title: string, message?: string, options?: Partial<Notification>) =>
        addNotification({ type: 'warning', title, message, duration: 6000, ...options }),
      info: (title: string, message?: string, options?: Partial<Notification>) =>
        addNotification({ type: 'info', title, message, duration: 5000, ...options }),
    },
  };
};

interface NotificationProviderProps {
  children: React.ReactNode;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  maxNotifications?: number;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
  position = 'top-right',
  maxNotifications = 5,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      ...notification,
      id,
      duration: notification.duration ?? 5000,
    };

    setNotifications(prev => {
      const updated = [newNotification, ...prev];
      return updated.slice(0, maxNotifications);
    });

    // Auto-remove after duration
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, newNotification.duration);
    }

    return id;
  }, [maxNotifications, removeNotification]);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const getPositionClasses = () => {
    switch (position) {
      case 'top-right':
        return 'top-4 right-4';
      case 'top-left':
        return 'top-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'top-center':
        return 'top-4 left-1/2 -translate-x-1/2';
      case 'bottom-center':
        return 'bottom-4 left-1/2 -translate-x-1/2';
      default:
        return 'top-4 right-4';
    }
  };

  return (
    <NotificationContext.Provider value={{ notifications, addNotification, removeNotification, clearAll }}>
      {children}
      
      {/* Notification Container */}
      <div className={`fixed z-[9999] flex flex-col gap-2 ${getPositionClasses()}`}>
        <AnimatePresence>
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onDismiss={() => {
                removeNotification(notification.id);
                notification.onDismiss?.();
              }}
            />
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
};

interface NotificationItemProps {
  notification: Notification;
  onDismiss: () => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onDismiss }) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle size={16} className="text-emerald-600" />;
      case 'error':
        return <XCircle size={16} className="text-red-600" />;
      case 'warning':
        return <AlertTriangle size={16} className="text-amber-600" />;
      case 'info':
        return <Info size={16} className="text-muted-foreground" />;
      default:
        return <Info size={16} className="text-muted-foreground" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.9 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="w-80"
    >
      <Alert
        variant={notification.type}
        isNotification={true}
        icon={getIcon()}
        layout="complex"
        action={
          <div className="flex items-center gap-2">
            {notification.action && (
              <Button
                size="sm"
                variant="ghost"
                onClick={notification.action.onClick}
                className="h-6 px-2 "
              >
                {notification.action.label}
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={onDismiss}
              className="h-6 w-6 p-0"
            >
              <X size={12} />
            </Button>
          </div>
        }
      >
        <div className="space-y-1">
          <AlertTitle>{notification.title}</AlertTitle>
          {notification.message && (
            <AlertDescription>{notification.message}</AlertDescription>
          )}
        </div>
      </Alert>
    </motion.div>
  );
};

// Pre-built alert components for common use cases
export const SuccessAlert: React.FC<{ title: string; message?: string; onDismiss?: () => void }> = ({
  title,
  message,
  onDismiss,
}) => (
  <Alert
    variant="success"
    icon={<CheckCircle size={16} />}
    action={onDismiss && (
      <Button size="sm" variant="ghost" onClick={onDismiss} className="h-6 w-6 p-0">
        <X size={12} />
      </Button>
    )}
  >
    <div className="space-y-1">
      <AlertTitle>{title}</AlertTitle>
      {message && <AlertDescription>{message}</AlertDescription>}
    </div>
  </Alert>
);

export const ErrorAlert: React.FC<{ title: string; message?: string; onDismiss?: () => void }> = ({
  title,
  message,
  onDismiss,
}) => (
  <Alert
    variant="error"
    icon={<XCircle size={16} />}
    action={onDismiss && (
      <Button size="sm" variant="ghost" onClick={onDismiss} className="h-6 w-6 p-0">
        <X size={12} />
      </Button>
    )}
  >
    <div className="space-y-1">
      <AlertTitle>{title}</AlertTitle>
      {message && <AlertDescription>{message}</AlertDescription>}
    </div>
  </Alert>
);

export const WarningAlert: React.FC<{ title: string; message?: string; onDismiss?: () => void }> = ({
  title,
  message,
  onDismiss,
}) => (
  <Alert
    variant="warning"
    icon={<AlertTriangle size={16} />}
    action={onDismiss && (
      <Button size="sm" variant="ghost" onClick={onDismiss} className="h-6 w-6 p-0">
        <X size={12} />
      </Button>
    )}
  >
    <div className="space-y-1">
      <AlertTitle>{title}</AlertTitle>
      {message && <AlertDescription>{message}</AlertDescription>}
    </div>
  </Alert>
);

export const InfoAlert: React.FC<{ title: string; message?: string; onDismiss?: () => void }> = ({
  title,
  message,
  onDismiss,
}) => (
  <Alert
    variant="info"
    icon={<Info size={16} />}
    action={onDismiss && (
      <Button size="sm" variant="ghost" onClick={onDismiss} className="h-6 w-6 p-0">
        <X size={12} />
      </Button>
    )}
  >
    <div className="space-y-1">
      <AlertTitle>{title}</AlertTitle>
      {message && <AlertDescription>{message}</AlertDescription>}
    </div>
  </Alert>
);
