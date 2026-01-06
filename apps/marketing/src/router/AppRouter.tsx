import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTES } from './routes';
import { PageTransition } from '@/components/transitions/PageTransition';
import { ScrollToTop } from '@/components/utils/ScrollToTop';
import { RedirectHandler } from '@/components/seo/RedirectHandler';
import { SEOHead } from '@/components/seo/SEOHead';
import { RedirectManager } from '@/components/RedirectManager';
import { CookieConsentProvider } from '@/contexts/CookieConsentContext';
import { CookieConsentBanner } from '@/components/ui/CookieConsentBanner';

import { NotFound } from '@/pages/NotFound';

// Marketing pages only - no app/workspace functionality
import {
  Landing,
  LoginNew as Login,
  RegisterNew as Register,
  ForgotPassword,
  VerifyEmail,
  TalkToSales,
  AuthCallback,
  KnowledgeWorkers,
  MeetAIEmployees,
  TermsOfUse,
  PrivacyPolicy,
  CookiePolicy,
  SecurityPolicy,
  Documentation,
  About,
  Pricing,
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
  BusinessSolutions,
  ConsultingSolutions,
  InsuranceSolutions,
  FinanceSolutions,
  LegalSolutions,
  RealEstateSolutions,
  CommercialRealEstateSolutions,
  MarketingSolutions,
} from '@/pages';

// Platform pages
import SessionsPage from '@/pages/platform/Sessions';
import IntegrationsPage from '@/pages/platform/Integrations';
import ModelsPage from '@/pages/platform/Models';
import VaultPage from '@/pages/platform/records/Vault';
import ArtifactsPage from '@/pages/platform/records/Artifacts';
import EncyclopediaPage from '@/pages/platform/records/Encyclopedia';
import SourcesPage from '@/pages/platform/records/Sources';

// Resources pages
import BlogPage from '@/pages/resources/Blog';
import TrainingPage from '@/pages/resources/Training';
import GuidesPage from '@/pages/resources/Guides';
import WhitepapersPage from '@/pages/resources/Whitepapers';
import ArchitecturePage from '@/pages/resources/Architecture';
import GovernancePage from '@/pages/resources/Governance';
import IndustryNotesPage from '@/pages/resources/IndustryNotes';
import DownloadsPage from '@/pages/resources/Downloads';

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
              {/* <Route path={ROUTES.FEATURES} element={<Features />} /> */}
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
              <Route path={ROUTES.BUSINESS_SOLUTIONS} element={<BusinessSolutions />} />
              <Route path={ROUTES.CONSULTING_SOLUTIONS} element={<ConsultingSolutions />} />
              <Route path={ROUTES.INSURANCE_SOLUTIONS} element={<InsuranceSolutions />} />
              <Route path={ROUTES.FINANCE_SOLUTIONS} element={<FinanceSolutions />} />
              <Route path={ROUTES.LEGAL_SOLUTIONS} element={<LegalSolutions />} />
              <Route path={ROUTES.REAL_ESTATE_SOLUTIONS} element={<RealEstateSolutions />} />
              <Route path={ROUTES.COMMERCIAL_REAL_ESTATE_SOLUTIONS} element={<CommercialRealEstateSolutions />} />
              <Route path={ROUTES.MARKETING_SOLUTIONS} element={<MarketingSolutions />} />

              {/* Platform pages */}
              <Route path={ROUTES.PLATFORM_CHAT} element={<SessionsPage />} />
              <Route path={ROUTES.PLATFORM_VAULT} element={<VaultPage />} />
              <Route path={ROUTES.PLATFORM_ARTIFACTS} element={<ArtifactsPage />} />
              <Route path={ROUTES.PLATFORM_ENCYCLOPEDIA} element={<EncyclopediaPage />} />
              <Route path={ROUTES.PLATFORM_SOURCES} element={<SourcesPage />} />
              <Route path={ROUTES.PLATFORM_INTEGRATIONS} element={<IntegrationsPage />} />
              <Route path={ROUTES.PLATFORM_MODELS} element={<ModelsPage />} />

              {/* Resources pages */}
              <Route path={ROUTES.RESOURCES_BLOG} element={<BlogPage />} />
              <Route path={ROUTES.RESOURCES_TRAINING} element={<TrainingPage />} />
              <Route path={ROUTES.RESOURCES_GUIDES} element={<GuidesPage />} />
              <Route path={ROUTES.RESOURCES_WHITEPAPERS} element={<WhitepapersPage />} />
              <Route path={ROUTES.RESOURCES_ARCHITECTURE} element={<ArchitecturePage />} />
              <Route path={ROUTES.RESOURCES_GOVERNANCE} element={<GovernancePage />} />
              <Route path={ROUTES.RESOURCES_INDUSTRY_NOTES} element={<IndustryNotesPage />} />
              <Route path={ROUTES.RESOURCES_DOWNLOADS} element={<DownloadsPage />} />
              
              {/* AI Marketing Pages - public facing showcases */}
              <Route path={ROUTES.KNOWLEDGE_WORKERS} element={<KnowledgeWorkers />} />
              <Route path={ROUTES.MEET_AI_EMPLOYEES} element={<MeetAIEmployees />} />
              
              {/* Redirect /app/* to workspace app */}
              <Route path="/app/*" element={<AppRedirect />} />
              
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

// Redirect component for /app/* routes - points users to the workspace app
const AppRedirect: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="text-center max-w-md mx-auto px-6">
        <h1 className="text-2xl font-semibold text-gray-900 mb-4">
          Redirecting to Workspace
        </h1>
        <p className="text-gray-600 mb-6">
          The application has moved. Please access the Cyrenza Workspace directly.
        </p>
        <a 
          href="https://app.cyrenza.com" 
          className="inline-block px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          Go to Workspace
        </a>
      </div>
    </div>
  );
};
