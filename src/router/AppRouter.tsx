import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from './routes';
import { MainLayout } from '@/components/layout/MainLayout';
import { PageTransition } from '@/components/transitions/PageTransition';
import { ScrollToTop } from '@/components/utils/ScrollToTop';
import {
  Landing,
  DemoLanding,
  TalkToSales,
  MeetAIEmployees,
  Login,
  Register,
  Onboarding,
  ProductTour,
  Dashboard,
  AIEmployees,
  Tasks,
  TaskDetail,
  Conversations,
  Analytics,
  AIActivityDashboard,
  TaskManagement,
  Integrations,
  FilesDocuments,
  Workflows,
  Calendar,
  Messages,
  Archive,
  Settings,
  Profile,
} from './pages';
import { UploadTestPage } from '../pages/UploadTestPage';

export const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <PageTransition>
        <Routes>
          {/* Root shows landing page */}
          <Route path={ROUTES.HOME} element={<Landing />} />
          <Route path={ROUTES.LANDING} element={<Landing />} />
          
          {/* Demo landing - standalone page */}
          <Route path={ROUTES.DEMO} element={<DemoLanding />} />
          
          {/* Talk to Sales - standalone page */}
          <Route path={ROUTES.TALK_TO_SALES} element={<TalkToSales />} />
          
          {/* Meet AI Employees - landing page showcase */}
          <Route path={ROUTES.MEET_AI_EMPLOYEES} element={<MeetAIEmployees />} />
          
          {/* Login - standalone page */}
          <Route path={ROUTES.LOGIN} element={<Login />} />
          
          {/* Register - standalone page */}
          <Route path={ROUTES.REGISTER} element={<Register />} />
          
          {/* Onboarding - standalone page */}
          <Route path={ROUTES.ONBOARDING} element={<Onboarding />} />
          
          {/* Product Tour - standalone page */}
          <Route path={ROUTES.PRODUCT_TOUR} element={<ProductTour />} />
          
          {/* Upload Test Page - development only */}
          <Route path={ROUTES.UPLOAD_TEST} element={<UploadTestPage />} />
          
          {/* AI Employees with its own specialized workspace layout */}
          <Route path={ROUTES.AI_EMPLOYEES} element={<AIEmployees />} />
          
          {/* All other routes with consistent main layout */}
          <Route element={<MainLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
            <Route path={ROUTES.ANALYTICS} element={<Analytics />} />
            <Route path={ROUTES.AI_ACTIVITY} element={<AIActivityDashboard />} />
            <Route path={ROUTES.TASK_MANAGEMENT} element={<TaskManagement />} />
            <Route path={ROUTES.INTEGRATIONS} element={<Integrations />} />
            <Route path={ROUTES.FILES_DOCUMENTS} element={<FilesDocuments />} />
            <Route path={ROUTES.WORKFLOWS} element={<Workflows />} />
            <Route path={ROUTES.CALENDAR} element={<Calendar />} />
            <Route path={ROUTES.MESSAGES} element={<Messages />} />
            <Route path={ROUTES.ARCHIVE} element={<Archive />} />
            
            {/* Legacy routes */}
            <Route path={ROUTES.TASKS} element={<Tasks />} />
            <Route path={ROUTES.TASK_DETAIL} element={<TaskDetail />} />
            <Route path={ROUTES.CONVERSATIONS} element={<Conversations />} />
            <Route path={ROUTES.SETTINGS} element={<Settings />} />
            <Route path={ROUTES.PROFILE} element={<Profile />} />
          </Route>
          
          {/* Catch all - redirect to landing */}
          <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
        </Routes>
      </PageTransition>
    </BrowserRouter>
  );
};
