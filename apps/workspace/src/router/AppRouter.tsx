import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTES } from './routes';
import { PageTransition } from '@/components/transitions/PageTransition';
import { ScrollToTop } from '@/components/utils/ScrollToTop';
import { RedirectManager } from '@/components/RedirectManager';

import { NotFound } from '@/pages/NotFound';

import {
  LoginNew as Login,
  RegisterNew as Register,
  ForgotPassword,
  VerifyEmail,
  AuthCallback,
  Workspace,
  AIEmployeeDetail,
  Conversations,
  Analytics,
  AIActivityDashboard,
  FilesDocuments,
  Messages,
  Archive,
} from '@/pages';

export const AppRouter: React.FC = () => {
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
                  
                  {/* AI Employee Detail Pages */}
                  <Route path="ai/employees/:id" element={<AIEmployeeDetail />} />
                  
                  {/* All routes render directly without MainLayout wrapper */}
                  <Route path="data/analytics" element={<Analytics />} />
                  <Route path="ai/activity" element={<AIActivityDashboard />} />
                  <Route path="workspace/task-management" element={<Workspace />} />
                  <Route path="tools/files-documents" element={<FilesDocuments />} />
                  <Route path="data/messages" element={<Messages />} />
                  <Route path="data/archive" element={<Archive />} />
                  <Route path="profile" element={<Workspace />} />
                  <Route path="settings" element={<Workspace />} />
                  
                  {/* Legacy routes - redirect to workspace */}
                  <Route path="workspace/tasks" element={<Workspace />} />
                  <Route path="data/conversations" element={<Conversations />} />
                  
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
