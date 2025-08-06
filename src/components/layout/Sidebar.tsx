import React, { useState, useContext, createContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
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
import { cn } from '@/utils';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

// Import layout context
// We'll define a simple internal context since we only need it for the sidebar component
interface SidebarContextType {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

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

// Desktop Sidebar Component
const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen, animate } = useSidebar();
  
  return (
    <motion.div
      className={cn(
        "h-full hidden md:flex md:flex-col bg-white border-r border-gray-200 flex-shrink-0 relative z-10",
        className
      )}
      animate={{
        width: animate ? (open ? "256px" : "64px") : "256px",
      }}
      transition={{ 
        duration: 0.3, 
        ease: "easeInOut" 
      }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Sidebar Link Component
const SidebarLink = ({
  item,
  className,
  ...props
}: {
  item: { name: string; href: string; icon: any };
  className?: string;
}) => {
  const { open, animate } = useSidebar();
  const location = useLocation();
  
  const isActive = location.pathname === item.href || 
                  (item.href !== '/dashboard' && location.pathname.startsWith(item.href));

  return (
    <NavLink
      to={item.href}
      className={cn(
        "flex items-center justify-start gap-3 py-2 px-3 rounded-md transition-all duration-200 group",
        isActive
          ? 'bg-gray-100 text-gray-900'
          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900',
        "w-full text-left",
        className
      )}
      {...props}
    >
      <div className="flex-shrink-0">
        <item.icon
          className={cn(
            'h-5 w-5 shrink-0',
            isActive ? 'text-gray-600' : 'text-gray-400 group-hover:text-gray-600'
          )}
        />
      </div>
      <motion.span
        animate={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        className="text-sm font-medium group-hover/sidebar:translate-x-1 transition duration-150 whitespace-pre inline-block !p-0 !m-0"
      >
        {item.name}
      </motion.span>
    </NavLink>
  );
};

export const Sidebar: React.FC = () => {
  return (
    <SidebarProvider>
      <DesktopSidebar>
        <SidebarContent />
      </DesktopSidebar>
    </SidebarProvider>
  );
};

const SidebarContent = () => {
  const { open, animate } = useSidebar();
  
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex h-16 items-center justify-center px-4">
        <div className="flex items-center justify-center w-full">
          <img 
            src={CyrenzaLogo} 
            alt="Cyrenza Logo" 
            className="h-8 w-8"
          />
          <motion.span
            animate={{
              display: animate ? (open ? "inline-block" : "none") : "inline-block",
              opacity: animate ? (open ? 1 : 0) : 1,
            }}
            className="ml-2 text-xl font-bold text-gray-900 whitespace-nowrap"
          >
            Cyrenza
          </motion.span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navigation.map((item) => (
          <SidebarLink key={item.name} item={item} />
        ))}
      </nav>

      {/* User Info */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-center">
          <div className="h-8 w-8 rounded-full bg-gradient-to-r from-gray-500 to-gray-700 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-medium text-white">JD</span>
          </div>
          <motion.div
            animate={{
              display: animate ? (open ? "block" : "none") : "block",
              opacity: animate ? (open ? 1 : 0) : 1,
            }}
            className="ml-3"
          >
            <p className="text-sm font-medium text-gray-900">John Doe</p>
            <p className="text-xs text-gray-500">Admin</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
