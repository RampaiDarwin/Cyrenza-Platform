import React, { createContext, useContext, useEffect } from 'react';

interface ThemeContextType {
  theme: 'light';
  setTheme: (theme: 'light') => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Force light mode only - remove any existing theme classes and set light
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    
    // Clear any theme preference from localStorage
    localStorage.removeItem('theme');
  }, []);

  const contextValue: ThemeContextType = {
    theme: 'light',
    setTheme: () => {
      // No-op since we only support light mode
    },
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
