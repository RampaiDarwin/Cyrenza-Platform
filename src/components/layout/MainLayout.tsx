import React, { createContext, useContext, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { DashboardFooter } from './DashboardFooter';

// Layout Context for shared sidebar state
interface LayoutContextType {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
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

  return (
    <LayoutContext.Provider value={{ sidebarOpen, setSidebarOpen }}>
      {children}
    </LayoutContext.Provider>
  );
};

export const MainLayout: React.FC = () => {
  return (
    <LayoutProvider>
      <div className="flex h-screen bg-gray-50">
        {/* Sidebar - will animate width and push content */}
        <Sidebar />
        
        {/* Main Content - will move with sidebar */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Header */}
          <Header />
          
          {/* Page Content */}
          <main className="flex-1 overflow-auto">
            <div className="p-6">
              <Outlet />
            </div>
          </main>
          
          {/* Footer */}
          <DashboardFooter />
        </div>
      </div>
    </LayoutProvider>
  );
};
