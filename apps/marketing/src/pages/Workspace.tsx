import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { WorkspaceLayout } from '@/components/workspace/WorkspaceLayout';

function Workspace() {
  const { isAuthenticated, loading } = useAuthStore();
  
  console.log('🏠 Workspace page rendering:', { isAuthenticated, loading });
  
  // Check for auth token directly as fallback
  const hasToken = typeof window !== 'undefined' && localStorage.getItem('demo_auth_token');
  
  // Skip loading state for smooth refresh experience
  // if (loading) {
  //   console.log('⏳ Auth loading...');
  //   return (
  //     <div className="h-screen flex items-center justify-center bg-white">
  //       <div className="text-center">
  //         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
  //         <p className="text-gray-600 font-normal tracking-tighter">Loading...</p>
  //       </div>
  //     </div>
  //   );
  // }
  
  // Redirect to login if not authenticated and no token
  if (!isAuthenticated && !hasToken) {
    console.log('🚫 Not authenticated, redirecting to login');
    return <Navigate to="/auth/login" replace />;
  }
  
  // If we have authentication OR a token, show the workspace immediately
  console.log(' Authenticated or has token, rendering workspace layout');
  return <WorkspaceLayout />;
}

export default Workspace;
