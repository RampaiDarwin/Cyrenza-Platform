import React, { useState, createContext, useContext } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { cn } from "@/utils";
import {
  CheckSquare,
  FileText,
  Link,
  List,
  Sparkles,
  ArrowLeft,
  Menu,
  X,
  BarChart3,
} from 'lucide-react';interface SidebarItem {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  isActive?: boolean;
  isButton?: boolean;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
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

export const AIEmployeeSidebar = ({
  children,
  open,
  setOpen,
  animate,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props as React.ComponentProps<"div">)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen, animate } = useSidebar();
  
  return (
    <motion.div
      className={cn(
        "h-full px-4 py-4 hidden md:flex md:flex-col bg-white border-r border-gray-200 w-[280px] flex-shrink-0",
        className
      )}
      animate={{
        width: animate ? (open ? "280px" : "64px") : "280px",
      }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) => {
  const { open, setOpen } = useSidebar();
  
  return (
    <>
      <div
        className={cn(
          "h-16 px-4 py-4 flex flex-row md:hidden items-center justify-between bg-white border-b border-gray-200 w-full"
        )}
        {...props}
      >
        <div className="flex justify-between items-center w-full">
          <h1 className="heading-quaternary text-gray-900">AI Employee</h1>
          <Menu
            className="text-gray-600 cursor-pointer h-6 w-6"
            onClick={() => setOpen(!open)}
          />
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ x: "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{
                duration: 0.3,
                ease: "easeInOut",
              }}
              className={cn(
                "fixed h-full w-full inset-0 bg-white p-6 z-[100] flex flex-col",
                className
              )}
            >
              <div
                className="absolute right-6 top-6 z-50 text-gray-600 cursor-pointer"
                onClick={() => setOpen(!open)}
              >
                <X className="h-6 w-6" />
              </div>
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export const SidebarLink = ({
  item,
  className,
  ...props
}: {
  item: SidebarItem;
  className?: string;
}) => {
  const { open, animate } = useSidebar();
  
  const handleClick = () => {
    if (item.onClick) {
      item.onClick();
    }
  };

  if (item.isButton) {
    return (
      <button
        onClick={handleClick}
        className={cn(
          "flex items-center justify-start gap-3 group/sidebar py-2 px-2 rounded-md transition-all duration-200",
          "bg-gray-200 hover:bg-gray-300 text-gray-700",
          "w-full text-left",
          className
        )}
        {...props}
      >
        <div className="flex-shrink-0">
          {item.icon}
        </div>
        <motion.span
          animate={{
            display: animate ? (open ? "inline-block" : "none") : "inline-block",
            opacity: animate ? (open ? 1 : 0) : 1,
          }}
          className="text-sm font-medium whitespace-pre inline-block !p-0 !m-0"
        >
          {item.label}
        </motion.span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center justify-start gap-3 group/sidebar py-2 px-2 rounded-md transition-all duration-200",
        item.isActive 
          ? "bg-gray-100 text-gray-900" 
          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
        "w-full text-left",
        className
      )}
      {...props}
    >
      <div className="flex-shrink-0">
        {item.icon}
      </div>
      <motion.span
        animate={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        className="text-sm font-medium group-hover/sidebar:translate-x-1 transition duration-150 whitespace-pre inline-block !p-0 !m-0"
      >
        {item.label}
      </motion.span>
    </button>
  );
};

// Main Sidebar Component with predefined items
export const AIEmployeeSidebarContent = ({
  activeTab,
  onTabChange,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
}) => {
  const { open } = useSidebar();
  const navigate = useNavigate();

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const sidebarItems: SidebarItem[] = [
    {
      label: "Task Workspace",
      icon: <CheckSquare className="h-4 w-4" />,
      onClick: () => onTabChange("tasks"),
      isActive: activeTab === "tasks",
    },
    {
      label: "Task List", 
      icon: <List className="h-4 w-4" />,
      onClick: () => onTabChange("task-list"),
      isActive: activeTab === "task-list",
    },
    {
      label: "Files & Documents",
      icon: <FileText className="h-4 w-4" />,
      onClick: () => onTabChange("files"),
      isActive: activeTab === "files",
    },
    {
      label: "Connections",
      icon: <Link className="h-4 w-4" />,
      onClick: () => onTabChange("connections"),
      isActive: activeTab === "connections",
    },
    {
      label: "Output Results",
      icon: <Sparkles className="h-4 w-4" />,
      onClick: () => onTabChange("outputs"),
      isActive: activeTab === "outputs",
    },
    {
      label: "Analytics",
      icon: <BarChart3 className="h-4 w-4" />,
      onClick: () => onTabChange("analytics"),
      isActive: activeTab === "analytics",
    },
  ];  const backButton: SidebarItem = {
    label: "Back to Dashboard",
    icon: <ArrowLeft className="h-4 w-4" />,
    onClick: handleBackToDashboard,
  };

  return (
    <div className="flex flex-col h-full pb-32">
      {/* Back to Dashboard */}
      <div className="mb-4">
        <SidebarLink item={backButton} />
      </div>

      {/* Header */}
      <div className="mb-6">
        {/* Header content removed - keeping spacing */}
      </div>

      {/* Navigation Items */}
      <div className="flex-1 space-y-2">
        <motion.div
          animate={{
            opacity: open ? 1 : 0,
          }}
          className="mb-4"
        >
          {open && (
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-3">
              Workspace
            </h3>
          )}
        </motion.div>
        
        {sidebarItems.map((item, index) => (
          <SidebarLink key={index} item={item} />
        ))}
      </div>
    </div>
  );
};
