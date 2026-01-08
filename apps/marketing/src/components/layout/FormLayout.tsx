"use client";

import React from 'react';
import LandingHeader from './LandingHeader';
import Footer from './Footer';

interface FormLayoutProps {
  children: React.ReactNode;
}

export const FormLayout: React.FC<FormLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background">
      {/* Landing Page Header */}
      <LandingHeader />

      {/* Form Content */}
      {children}

      {/* Landing Page Footer */}
      <Footer />
    </div>
  );
};
