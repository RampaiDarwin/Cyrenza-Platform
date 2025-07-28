import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  ChevronLeftIcon,
  ChevronRightIcon,
  Cog6ToothIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';
import { 
  HomeIcon,
  ChartBarIcon,
  BoltIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  LinkIcon,
  DocumentIcon,
  CommandLineIcon,
  CalendarDaysIcon,
  InboxIcon,
  ArchiveBoxIcon
} from '@heroicons/react/24/solid';
import { useUIStore } from '@/store';
import { cn } from '@/utils';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Analytics', href: '/analytics', icon: ChartBarIcon },
  { name: 'AI Activity', href: '/ai-activity', icon: BoltIcon },
  { name: 'AI Employees', href: '/ai-employees', icon: UsersIcon },
  { name: 'Task Management', href: '/task-management', icon: ClipboardDocumentListIcon },
  { name: 'Integrations', href: '/integrations', icon: LinkIcon },
  { name: 'Files & Documents', href: '/files-documents', icon: DocumentIcon },
  { name: 'Workflows', href: '/workflows', icon: CommandLineIcon },
  { name: 'Calendar', href: '/calendar', icon: CalendarDaysIcon },
  { name: 'Messages', href: '/messages', icon: InboxIcon },
  { name: 'Archive', href: '/archive', icon: ArchiveBoxIcon },
  { name: 'Settings', href: '/settings', icon: Cog6ToothIcon },
  { name: 'Profile', href: '/profile', icon: UserCircleIcon },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  return (
    <div
      className={cn(
        'fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-gray-200 transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-gray-200">
        {!sidebarCollapsed && (
          <div className="flex items-center space-x-2">
            <img 
              src={CyrenzaLogo} 
              alt="Cyrenza Logo" 
              className="h-8 w-8"
            />
            <span className="text-xl font-bold text-gray-900">Cyrenza</span>
          </div>
        )}
        {sidebarCollapsed && (
          <div className="flex items-center justify-center w-full">
            <img 
              src={CyrenzaLogo} 
              alt="Cyrenza Logo" 
              className="h-8 w-8"
            />
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRightIcon className="h-5 w-5 text-gray-500" />
          ) : (
            <ChevronLeftIcon className="h-5 w-5 text-gray-500" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href || 
                          (item.href !== '/dashboard' && location.pathname.startsWith(item.href));
          
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={cn(
                'group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700 border border-primary-200'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <item.icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600'
                )}
              />
              {!sidebarCollapsed && (
                <span className="ml-3 truncate">{item.name}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 flex items-center justify-center">
            <span className="text-sm font-medium text-white">JD</span>
          </div>
          {!sidebarCollapsed && (
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">John Doe</p>
              <p className="text-xs text-gray-500">Admin</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
