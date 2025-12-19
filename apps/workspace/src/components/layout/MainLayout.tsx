import React, { createContext, useContext, useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { WorkspaceSidebar } from '@/components/workspace/WorkspaceSidebar';
import { Header } from './Header';
import { TopToolbar } from './TopToolbar';
import { AppFooter } from './AppFooter';
import { useThemeStore } from '@/store/theme';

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
  const { resolvedTheme } = useThemeStore();
  
  // Ensure the theme class is applied to documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedTheme]);
  
  return (
  <div className={`flex h-screen overscroll-none transition-colors duration-200 ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}`}>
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
        <main className={`flex-1 transition-colors duration-200 ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}`}>
          <div className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-none">
            <div className={`p-8 max-w-full min-h-full transition-colors duration-200 ${resolvedTheme === 'dark' ? 'bg-[#121212]' : 'bg-white'}`}>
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
