import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Bell,
  Check
} from 'lucide-react';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'notifications' | 'settings'>('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: '1', title: 'Task Completed', message: 'Website redesign task completed successfully', time: '2 min ago', read: false, type: 'success' },
    { id: '2', title: 'New Assignment', message: 'You have been assigned a new task', time: '1 hour ago', read: false, type: 'info' },
    { id: '3', title: 'System Update', message: 'Platform will be updated tonight', time: '3 hours ago', read: true, type: 'warning' },
    { id: '4', title: 'Connection Lost', message: 'Lost connection to Slack integration', time: '1 day ago', read: true, type: 'error' }
  ]);

  const [notificationSettings, setNotificationSettings] = useState({
    taskUpdates: true,
    systemAlerts: true,
    integrationStatus: false,
    weeklyReports: true
  });

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(notif => 
      notif.id === id ? { ...notif, read: true } : notif
    ));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
  };

  const getTypeColor = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'info': return 'bg-blue-100 text-blue-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-normal tracking-tighter">
            <Bell className="w-4 h-4" />
            Notifications
            {unreadCount > 0 && (
              <Badge className="bg-red-100 text-red-800 text-xs font-normal tracking-tighter">{unreadCount}</Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('notifications')}
              className={`flex-1 py-2 text-sm font-normal tracking-tighter transition-colors ${
                activeTab === 'notifications'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Notifications
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-2 text-sm font-normal tracking-tighter transition-colors ${
                activeTab === 'settings'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Settings
            </button>
          </div>

          {/* Content */}
          {activeTab === 'notifications' ? (
            <div className="space-y-3">
              {/* Mark All as Read */}
              {unreadCount > 0 && (
                <Button variant="outline" size="sm" onClick={markAllAsRead} className="w-full font-normal tracking-tighter">
                  <Check className="w-4 h-4 mr-2" />
                  Mark all as read
                </Button>
              )}

              {/* Notification List */}
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      notification.read ? 'bg-gray-50 border-gray-200' : 'bg-white border-blue-200'
                    }`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <h4 className={`text-sm font-normal tracking-tighter ${notification.read ? 'text-gray-700' : 'text-gray-900'}`}>
                        {notification.title}
                      </h4>
                      <Badge className={`text-xs font-normal tracking-tighter ${getTypeColor(notification.type)}`}>
                        {notification.type}
                      </Badge>
                    </div>
                    <p className={`text-xs font-normal tracking-tighter ${notification.read ? 'text-gray-500' : 'text-gray-600'} mb-1`}>
                      {notification.message}
                    </p>
                    <span className="text-xs text-gray-400 font-normal tracking-tighter">{notification.time}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h4 className="text-sm font-normal text-gray-900 tracking-tighter">Notification Preferences</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="taskUpdates"
                    checked={notificationSettings.taskUpdates}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, taskUpdates: checked === true }))}
                  />
                  <label htmlFor="taskUpdates" className="text-sm text-gray-700 font-normal tracking-tighter">
                    Task updates
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="systemAlerts"
                    checked={notificationSettings.systemAlerts}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, systemAlerts: checked === true }))}
                  />
                  <label htmlFor="systemAlerts" className="text-sm text-gray-700 font-normal tracking-tighter">
                    System alerts
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="integrationStatus"
                    checked={notificationSettings.integrationStatus}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, integrationStatus: checked === true }))}
                  />
                  <label htmlFor="integrationStatus" className="text-sm text-gray-700 font-normal tracking-tighter">
                    Integration status
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="weeklyReports"
                    checked={notificationSettings.weeklyReports}
                    onCheckedChange={(checked) => setNotificationSettings(prev => ({ ...prev, weeklyReports: checked === true }))}
                  />
                  <label htmlFor="weeklyReports" className="text-sm text-gray-700 font-normal tracking-tighter">
                    Weekly reports
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <Button variant="outline" onClick={onClose} className="flex-1 font-normal tracking-tighter">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
