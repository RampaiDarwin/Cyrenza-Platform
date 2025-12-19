import React from 'react';
import MinimalHeader from '@/components/layout/MinimalHeader';
import Footer from '@/components/layout/Footer';

interface PolicyLayoutProps {
  title: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export const PolicyLayout: React.FC<PolicyLayoutProps> = ({ title, lastUpdated, children }) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Minimal Header - Logo Only */}
      <MinimalHeader />

      {/* Main Content - Takes up available space */}
      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 pb-32 lg:pb-40">
        <div className="max-w-3xl mx-auto">
          {/* Page Header */}
          <div className="mb-16">
            <h1 className="text-4xl lg:text-5xl font-normal text-black mb-2 tracking-tighter">
              {title}
            </h1>
            {lastUpdated && (
              <p className="text-gray-600 tracking-tight">
                Last updated: {lastUpdated}
              </p>
            )}
          </div>

          {/* Content */}
          <div className="prose prose-lg max-w-none">
            <div className="text-gray-800 leading-relaxed tracking-tight space-y-6">
              {children}
            </div>
          </div>
        </div>
      </main>

      {/* Landing Page Footer - Pushed to bottom */}
      <Footer />
    </div>
  );
};
