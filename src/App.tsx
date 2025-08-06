import { useEffect } from 'react';
import { AppRouter } from './router';
import { useAuthStore } from './store';

function App() {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    // Initialize authentication on app start
    initializeAuth();
  }, [initializeAuth]);

  return <AppRouter />;
}

export default App;
