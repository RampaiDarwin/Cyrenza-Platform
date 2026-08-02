"use client";

import React from 'react';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

interface PolicyLayoutProps {
  title: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export const PolicyLayout: React.FC<PolicyLayoutProps> = ({ title, lastUpdated, children }) => {
  return (
    <div className="min-h-screen bg-background">
      {/* Landing Page Header */}
      <LandingHeader />

      {/* Main Content */}
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="max-w-3xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-normal tracking-[-0.025em] text-black leading-tight">
              {title}
            </h1>
            {lastUpdated && (
              <p className="mt-4 text-base font-normal tracking-[-0.025em] text-gray-500">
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

      {/* Landing Page Footer */}
      <Footer />
    </div>
  );
};
