import React, { useState } from 'react';
import { 
  ChevronDownIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  SunIcon
} from '@heroicons/react/24/outline';
import { BellAlertIcon } from '@heroicons/react/24/solid';
import { Layout } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DashboardSearch } from '@/components/ui/DashboardSearch';
import { useLayout } from './MainLayout';

export const Header: React.FC = () => {
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isNotificationDropdownOpen, setIsNotificationDropdownOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { sidebarOpen, setSidebarOpen } = useLayout();

  const notifications = [
    { id: 1, title: 'New task assigned', message: 'Content Writer AI has been assigned a new task', time: '2m ago', unread: true },
    { id: 2, title: 'Task completed', message: 'Research Assistant completed market analysis', time: '15m ago', unread: true },
    { id: 3, title: 'System update', message: 'Platform maintenance scheduled for tonight', time: '1h ago', unread: false },
  ];

  const unreadCount = notifications.filter(n => n.unread).length;

  return (
    <header className="h-14 bg-white flex items-center justify-between px-4 border-0">
      {/* Left Section - Sidebar Toggle */}
      <div className="flex items-center">
        <Button 
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="mr-2"
        >
          <Layout className="h-5 w-5" />
        </Button>
      </div>

      {/* Right Section - Search, Notifications, Profile */}
      <div className="flex items-center space-x-3">
        {/* Search */}
        <DashboardSearch 
          open={isSearchOpen}
          onOpenChange={setIsSearchOpen}
        />

        {/* Notifications */}
        <div className="relative">
          <Button 
            variant="ghost"
            size="icon"
            onClick={() => setIsNotificationDropdownOpen(!isNotificationDropdownOpen)}
            className="relative"
          >
            <BellAlertIcon className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-500 flex items-center justify-center">
                <span className="text-xs font-medium text-white">{unreadCount}</span>
              </span>
            )}
          </Button>

          {/* Notifications Dropdown */}
          {isNotificationDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg border border-gray-200 z-50">
              <div className="p-3 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold tracking-tight text-gray-900">Notifications</h3>
                  <span className="text-sm text-gray-500">{unreadCount} unread</span>
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.map((notification) => (
                  <div key={notification.id} className={`p-3 border-b border-gray-100 hover:bg-gray-50 ${notification.unread ? 'bg-gray-50' : ''}`}>
                    <div className="flex items-start space-x-3">
                      <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${notification.unread ? 'bg-gray-500' : 'bg-gray-300'}`}></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{notification.title}</p>
                        <p className="text-xs text-gray-500 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-gray-200">
                <Button variant="ghost" className="w-full text-center h-auto py-2">
                  View all notifications
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <Button 
            variant="ghost"
            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            className="flex items-center space-x-2 h-auto p-1.5"
          >
            <div className="h-7 w-7 rounded-full bg-gray-600 flex items-center justify-center">
              <span className="text-sm font-medium text-white">JD</span>
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-900">John Doe</p>
              <p className="text-xs text-gray-500">Administrator</p>
            </div>
            <ChevronDownIcon className="h-4 w-4 text-gray-400" />
          </Button>

          {/* Profile Dropdown */}
          {isProfileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-50">
              <div className="p-3 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-full bg-gray-600 flex items-center justify-center">
                    <span className="text-sm font-medium text-white">JD</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">John Doe</p>
                    <p className="text-xs text-gray-500">john@cyrenza.com</p>
                  </div>
                </div>
              </div>
              <div className="py-1">
                <Button variant="ghost" className="w-full justify-start px-3 py-2 h-auto" asChild>
                  <a href="/app/profile">
                    <UserCircleIcon className="h-4 w-4 mr-3 text-gray-400" />
                    View Profile
                  </a>
                </Button>
                <Button variant="ghost" className="w-full justify-start px-3 py-2 h-auto" asChild>
                  <a href="/app/settings">
                    <Cog6ToothIcon className="h-4 w-4 mr-3 text-gray-400" />
                    Settings
                  </a>
                </Button>
                <Button variant="ghost" className="w-full justify-start px-3 py-2 h-auto">
                  <SunIcon className="h-4 w-4 mr-3 text-gray-400" />
                  Switch Theme
                </Button>
              </div>
              <div className="border-t border-gray-200 py-1">
                <Button variant="ghost" className="w-full justify-start px-3 py-2 h-auto text-red-600 hover:bg-red-50 hover:text-red-600">
                  <ArrowRightOnRectangleIcon className="h-4 w-4 mr-3 text-red-500" />
                  Sign Out
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(isProfileDropdownOpen || isNotificationDropdownOpen) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setIsProfileDropdownOpen(false);
            setIsNotificationDropdownOpen(false);
          }}
        ></div>
      )}
    </header>
  );
};
