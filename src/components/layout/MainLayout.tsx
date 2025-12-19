import React, { createContext, useContext, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { WorkspaceSidebar } from '@/components/workspace/WorkspaceSidebar';
import { Header } from './Header';
import { TopToolbar } from './TopToolbar';
import { AppFooter } from './AppFooter';

// Layout Context for shared sidebar state
interface LayoutContextType {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export const useLayout = () => {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayout must be used within a LayoutProvider');
  }
  return context;
};

const LayoutProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <LayoutContext.Provider value={{ sidebarOpen, setSidebarOpen, sidebarCollapsed, setSidebarCollapsed }}>
      {children}
    </LayoutContext.Provider>
  );
};

export const MainLayout: React.FC = () => {
  return (
    <LayoutProvider>
      <MainLayoutContent />
    </LayoutProvider>
  );
};

const MainLayoutContent: React.FC = () => {
  const { sidebarCollapsed, setSidebarCollapsed } = useLayout();
  
  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar - will animate width and push content */}
      <WorkspaceSidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      
      {/* Main Content - will move with sidebar */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header */}
        <Header />
        
        {/* Top Toolbar - Context-specific */}
        <TopToolbar />
        
        {/* Page Content */}
        <main className="flex-1 bg-white">
          <div className="h-full w-full overflow-y-auto overflow-x-hidden">
            <div className="p-8 max-w-full min-h-full bg-white">
              <Outlet />
            </div>
          </div>
        </main>
        
        {/* Footer */}
        <AppFooter />
      </div>
    </div>
  );
};
