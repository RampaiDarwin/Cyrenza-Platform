import React, { createContext, useContext, useCallback, useMemo } from 'react';
import { toast, Toaster } from 'sonner';
import { Alert, AlertTitle, AlertDescription } from './alert';
import { Button } from '../primitives/button';
import { X, Check, CheckCircle, Warning as AlertTriangle, WarningCircle as CircleAlert, XCircle, Info, CircleNotch as LoaderCircle } from '@phosphor-icons/react';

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
  position = 'bottom-right',
  maxNotifications = 3,
}) => {
  const removeNotification = useCallback((id: string) => {
    toast.dismiss(id);
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const notificationId = `workspace-notification-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const options = {
      id: notificationId,
      description: notification.message,
      duration: notification.duration === 0 ? Infinity : notification.duration,
      closeButton: notification.type !== 'success',
      onDismiss: notification.onDismiss ? () => notification.onDismiss?.() : undefined,
      action: notification.action ? {
        label: notification.action.label,
        onClick: notification.action.onClick,
      } : undefined,
    };
    if (notification.type === 'success') toast.success(notification.title, options);
    else if (notification.type === 'error') toast.error(notification.title, options);
    else if (notification.type === 'warning') toast.warning(notification.title, options);
    else toast.info(notification.title, options);
    return notificationId;
  }, []);

  const clearAll = useCallback(() => {
    toast.dismiss();
  }, []);

  const context = useMemo<NotificationContextType>(() => ({
    notifications: [],
    addNotification,
    removeNotification,
    clearAll,
  }), [addNotification, clearAll, removeNotification]);

  return (
    <NotificationContext.Provider value={context}>
      {children}
      <Toaster
        position={position}
        visibleToasts={maxNotifications}
        expand={false}
        gap={8}
        offset={12}
        mobileOffset={10}
        duration={4_000}
        closeButton={false}
        containerAriaLabel="Workspace notifications"
        icons={{
          success: <Check className="h-3.5 w-3.5" />,
          error: <CircleAlert className="h-3.5 w-3.5" />,
          warning: <AlertTriangle className="h-3.5 w-3.5" />,
          info: <Info className="h-3.5 w-3.5" />,
          loading: <LoaderCircle className="h-3.5 w-3.5 animate-spin" />,
          close: <X className="h-3 w-3" />,
        }}
        toastOptions={{
          classNames: {
            toast: '!min-h-0 !w-[min(22rem,calc(100vw-1.25rem))] !rounded-lg !border !border-border/60 !bg-card !px-3 !py-2.5 !pr-9 !font-sans !text-foreground !shadow-[0_10px_30px_hsl(var(--foreground)/0.10)]',
            title: 'ui-control-copy !font-normal !text-foreground',
            description: '!mt-0.5 !text-xs !font-normal !leading-5 !tracking-[-0.025em] !text-muted-foreground',
            content: '!gap-0',
            icon: '!mr-2 !h-4 !w-4 !text-muted-foreground',
            success: '!border-border/60',
            error: '!border-destructive/35 [&_[data-icon]]:!text-destructive',
            warning: '!border-amber-500/35 [&_[data-icon]]:!text-amber-600 dark:[&_[data-icon]]:!text-amber-400',
            info: '!border-border/60',
            loading: '!border-border/60',
            closeButton: '!absolute !left-auto !right-1.5 !top-1.5 !h-6 !w-6 !translate-x-0 !translate-y-0 !rounded-md !border-0 !bg-transparent !text-muted-foreground !shadow-none hover:!bg-muted hover:!text-foreground focus:!outline-none focus-visible:!outline-none',
            actionButton: '!h-7 !rounded-md !bg-foreground !px-2.5 !font-sans !text-xs !font-normal !tracking-[-0.025em] !text-background',
            cancelButton: '!h-7 !rounded-md !bg-muted !px-2.5 !font-sans !text-xs !font-normal !tracking-[-0.025em] !text-foreground',
          },
        }}
      />
    </NotificationContext.Provider>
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
