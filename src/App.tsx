import { useEffect } from 'react';
import { AppRouter } from './router';
import { useAuthStore } from './store';
import { ThemeProvider } from './contexts/ThemeContext';

function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    // Initialize authentication on app start
    initializeAuth();
  }, [initializeAuth]);

  return (
    <ThemeProvider>
      <AppRouter />
    </ThemeProvider>
  );
}

export default App;
