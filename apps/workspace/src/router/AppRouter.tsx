import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTES } from './routes';
import { PageTransition } from '@/components/transitions/PageTransition';
import { ScrollToTop } from '@/utils/scroll-to-top';
import { RedirectManager } from '@/components/RedirectManager';
import { useAuthStore } from '@/stores/auth/authStore';
import { getAccessToken } from '@/lib/api/interceptors';

import { NotFound } from '@/pages/NotFound';

import {
  LoginNew as Login,
  RegisterNew as Register,
  ForgotPassword,
  VerifyEmail,
  AuthCallback,
  Workspace,
  Admin,
  ComponentDemo,
} from '@/pages';

export const AppRouter: React.FC = () => {
  const { isAuthenticated, devLogin, fetchUser } = useAuthStore();
  const [isInitializing, setIsInitializing] = useState(true);

  // Auto-initialize auth on app startup
  useEffect(() => {
    const initAuth = async () => {
      try {
        // In dev mode, ALWAYS fetch fresh dev token for seamless testing
        if (import.meta.env.DEV) {
          console.log('🔧 [AppRouter] Dev mode: Fetching fresh dev token...');
          const success = await devLogin();
          if (success) {
            console.log('✅ [AppRouter] Dev auth initialized successfully');
          } else {
            console.warn('⚠️ [AppRouter] Dev login failed - backend may not be running');
          }
          setIsInitializing(false);
          return;
        }

        // Production: Check existing auth state
        const hasToken = !!getAccessToken();
        if (isAuthenticated && hasToken) {
          await fetchUser().catch(() => {
            // Ignore fetch errors, user may be offline
          });
        }
      } catch (error) {
        console.error('[AppRouter] Auth init error:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initAuth();
  }, []); // Only run once on mount

  // Show minimal loading state during auth init
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500 text-sm">Initializing...</div>
      </div>
    );
  }

  return (
      <div className="min-h-screen bg-white workspace-root h-screen overflow-hidden overscroll-none">
        <BrowserRouter>
          <RedirectManager />
          <ScrollToTop />
          <PageTransition>
            <Routes>
              {/* Root redirects to workspace */}
              <Route path={ROUTES.ROOT} element={<Workspace />} />
              
              {/* Login - standalone page */}
              <Route path={ROUTES.LOGIN} element={<Login />} />
              
              {/* OAuth Callback - handles redirect from backend after OAuth authentication */}
              <Route path="/auth/callback" element={<AuthCallback />} />
              
              {/* Email Verification - handles email verification from link in email */}
              <Route path="/auth/verify-email" element={<VerifyEmail />} />
              
              {/* Register - standalone page */}
              <Route path={ROUTES.REGISTER} element={<Register />} />
              
              {/* Forgot Password - standalone page */}
              <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
              
              {/* App Routes - All product functionality under /app */}
              <Route path="/app/*" element={
                <Routes>
                  {/* AI Employees - redirect to workspace */}
                  <Route path="ai/employees" element={<Workspace />} />
                  
                  {/* New Workspace - standalone full workspace */}
                  <Route path="workspace" element={<Workspace />} />
                  
                  {/* Admin - standalone admin control page */}
                  <Route path="admin" element={<Admin />} />
                  
                  {/* Component Demo - preview UI components */}
                  <Route path="demo" element={<ComponentDemo />} />
                  
                  {/* All routes render directly without MainLayout wrapper */}
                  <Route path="workspace/task-management" element={<Workspace />} />
                  <Route path="profile" element={<Workspace />} />
                  <Route path="settings" element={<Workspace />} />
                  
                  {/* Legacy routes - redirect to workspace */}
                  <Route path="workspace/tasks" element={<Workspace />} />
                  
                  {/* Default app route - show workspace directly */}
                  <Route path="" element={<Workspace />} />
                </Routes>
              } />
              
              {/* Catch all - show 404 page instead of redirect */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
        </BrowserRouter>
    </div>
  );
};
