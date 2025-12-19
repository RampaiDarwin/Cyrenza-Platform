import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTES } from './routes';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageTransition } from '@/components/transitions/PageTransition';
import { ScrollToTop } from '@/components/utils/ScrollToTop';
import { RedirectHandler } from '@/components/seo/RedirectHandler';
import { SEOHead } from '@/components/seo/SEOHead';
import { RedirectManager } from '@/components/RedirectManager';
import { CookieConsentProvider } from '@/contexts/CookieConsentContext';
import { CookieConsentBanner } from '@/components/ui/CookieConsentBanner';

import { NotFound } from '@/pages/NotFound';

import {
  LoginNew as Login,
  RegisterNew as Register,
  ForgotPassword,
  ResetPassword,
  VerifyEmail,
  AuthCallback,
  Workspace,
  AIEmployees,
  AIEmployeeDetail,
  Conversations,
  Analytics,
  AIActivityDashboard,
  TaskManagement,
  FilesDocuments,
  Messages,
  Archive,
} from '@/pages';

export const AppRouter: React.FC = () => {
  return (
      <div className="min-h-screen bg-white workspace-root h-screen overflow-hidden overscroll-none">
        <CookieConsentProvider>
          <BrowserRouter>
            <RedirectHandler>
              <SEOHead />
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
              
              {/* Reset Password - standalone page with token parameter */}
              <Route path="/reset-password" element={<ResetPassword />} />
              
              {/* App Routes - All product functionality under /app */}
              <Route path="/app/*" element={
                <Routes>
                  {/* AI Employees with its own specialized workspace layout */}
                  <Route path="ai/employees" element={<AIEmployees />} />
                  
                  {/* New Workspace - standalone full workspace */}
                  <Route path="workspace" element={<Workspace />} />
                  
                  {/* AI Employee Detail Pages */}
                  <Route path="ai/employees/:id" element={<AIEmployeeDetail />} />
                  
                  {/* All other routes with consistent main layout */}
                  <Route element={<MainLayout />}>
                    <Route path="data/analytics" element={<Analytics />} />
                    <Route path="ai/activity" element={<AIActivityDashboard />} />
                    <Route path="workspace/task-management" element={<TaskManagement />} />
                    <Route path="tools/files-documents" element={<FilesDocuments />} />
                    <Route path="data/messages" element={<Messages />} />
                    <Route path="data/archive" element={<Archive />} />
                    <Route path="profile" element={<div>Profile Page</div>} />
                    <Route path="settings" element={<div>Settings Page</div>} />
                    
                    {/* Legacy routes - direct render for SEO */}
                    <Route path="workspace/tasks" element={<TaskManagement />} />
                    <Route path="data/conversations" element={<Conversations />} />
                  </Route>
                  
                  {/* Default app route - show workspace directly */}
                  <Route path="" element={<Workspace />} />
                </Routes>
              } />
              
              {/* Catch all - show 404 page instead of redirect */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
          </RedirectHandler>
          
          {/* Cookie Consent Banner */}
          <CookieConsentBanner />
        </BrowserRouter>
      </CookieConsentProvider>
    </div>
  );
};
