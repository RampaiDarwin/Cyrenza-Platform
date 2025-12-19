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

import DocumentAnalysisDemo from '@/pages/DocumentAnalysisDemo';
import { NotFound } from '@/pages/NotFound';

import {
  Landing,
  DemoLanding,
  LoginNew as Login,
  RegisterNew as Register,
  ForgotPassword,
  TalkToSales,
  AuthCallback,
  VerifyEmail,
  Workspace,
  AIEmployees,
  AIEmployeeDetail,
  KnowledgeWorkers,
  Conversations,
  Analytics,
  AIActivityDashboard,
  SEODashboard,
  TaskManagement,
  FilesDocuments,
  Messages,
  Archive,
  TermsOfUse,
  PrivacyPolicy,
  CookiePolicy,
  SecurityPolicy,
  Documentation,
  About,
  Pricing,
  Features,
  Blogs,
  CyrenzaPlatform,
  WhyBusinessesReplaceTeams,
  HowAIEmployeesTransformWork,
  AIInFinance,
  FutureOfWork,
  AIEthics,
  WhatIsCyrenza,
  BiggestAIGaps,
  FiveSignsReady,
  FutureAILeadership,
  PrepareBusinessAI,
  Solutions,
  StartupSolutions,
  EnterpriseSolutions,
  AgencySolutions,
  EcommerceSolutions,
} from '@/pages';

export const AppRouter: React.FC = () => {
  return (
      <div className="min-h-screen bg-white">
        <CookieConsentProvider>
          <BrowserRouter>
            <RedirectHandler>
              <SEOHead />
              <RedirectManager />
              <ScrollToTop />
              <PageTransition>
            <Routes>
              {/* Root shows landing page */}
              <Route path={ROUTES.ROOT} element={<Landing />} />
              <Route path={ROUTES.LANDING} element={<Landing />} />
              
              {/* Demo landing - direct route (no redirect for SEO) */}
              <Route path={ROUTES.DEMO} element={<DemoLanding />} />
              <Route path={ROUTES.DEMO_LANDING} element={<DemoLanding />} />

              
              {/* Document Analysis Demo - showcasing AI Employee document analysis */}
              <Route path="/document-analysis-demo" element={<DocumentAnalysisDemo />} />
              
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
              
              {/* Talk to Sales - standalone page */}
              <Route path={ROUTES.TALK_TO_SALES} element={<TalkToSales />} />
              
              {/* Policy pages - standalone pages */}
              <Route path={ROUTES.DOCS} element={<Documentation />} />
              <Route path={ROUTES.TERMS} element={<TermsOfUse />} />
              <Route path={ROUTES.PRIVACY} element={<PrivacyPolicy />} />
              <Route path={ROUTES.COOKIES} element={<CookiePolicy />} />
              <Route path={ROUTES.SECURITY} element={<SecurityPolicy />} />
              
              {/* About Us pages - standalone pages */}
              <Route path={ROUTES.ABOUT} element={<About />} />
              <Route path={ROUTES.PRICING} element={<Pricing />} />
              <Route path={ROUTES.FEATURES} element={<Features />} />
              <Route path={ROUTES.BLOGS} element={<Blogs />} />
              
              {/* Blog article pages - standalone pages */}
              <Route path={ROUTES.BLOG_CYRENZA_PLATFORM} element={<CyrenzaPlatform />} />
              <Route path={ROUTES.BLOG_WHY_BUSINESSES_REPLACE_TEAMS} element={<WhyBusinessesReplaceTeams />} />
              <Route path={ROUTES.BLOG_HOW_AI_EMPLOYEES_TRANSFORM_WORK} element={<HowAIEmployeesTransformWork />} />
              <Route path={ROUTES.BLOG_AI_IN_FINANCE} element={<AIInFinance />} />
              <Route path={ROUTES.BLOG_FUTURE_OF_WORK} element={<FutureOfWork />} />
              <Route path={ROUTES.BLOG_AI_ETHICS} element={<AIEthics />} />
              
              {/* Additional blog pages - placeholder/coming soon */}
              <Route path={ROUTES.BLOG_WHAT_IS_CYRENZA} element={<WhatIsCyrenza />} />
              <Route path={ROUTES.BLOG_BIGGEST_AI_GAPS} element={<BiggestAIGaps />} />
              <Route path={ROUTES.BLOG_FIVE_SIGNS_READY} element={<FiveSignsReady />} />
              <Route path={ROUTES.BLOG_FUTURE_AI_LEADERSHIP} element={<FutureAILeadership />} />
              <Route path={ROUTES.BLOG_PREPARE_BUSINESS_AI} element={<PrepareBusinessAI />} />
              
              {/* Solutions - unified page and individual solutions */}
              <Route path={ROUTES.SOLUTIONS} element={<Solutions />} />
              <Route path={ROUTES.STARTUP_SOLUTIONS} element={<StartupSolutions />} />
              <Route path={ROUTES.ENTERPRISE_SOLUTIONS} element={<EnterpriseSolutions />} />
              <Route path={ROUTES.AGENCY_SOLUTIONS} element={<AgencySolutions />} />
              <Route path={ROUTES.ECOMMERCE_SOLUTIONS} element={<EcommerceSolutions />} />
              
              {/* AI Marketing Pages - public facing showcases */}
              <Route path={ROUTES.KNOWLEDGE_WORKERS} element={<KnowledgeWorkers />} />
              <Route path={ROUTES.MEET_AI_EMPLOYEES} element={<div>Meet AI Employees</div>} />
              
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
                    <Route path="admin/seo" element={<SEODashboard />} />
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
