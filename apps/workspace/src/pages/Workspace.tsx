import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';

function Workspace() {
  const { isAuthenticated, isLoading } = useAuthStore();
  
  // Show loading while auth is initializing (handled by AppRouter in dev mode)
  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="text-gray-500 text-sm">Loading...</div>
      </div>
    );
  }
  
  // Redirect to login if not authenticated
  // In dev mode, AppRouter handles devLogin before rendering this component
  if (!isAuthenticated) {
    console.log('🚫 Not authenticated, redirecting to login');
    return <Navigate to="/auth/login" replace />;
  }
  
  // Authenticated - render workspace
  return <WorkspaceLayout />;
}

export default Workspace;
