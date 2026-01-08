"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

export const NotFound: React.FC = () => {
  React.useEffect(() => {
    document.title = '404 - Page Not Found | Cyrenza';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', "The page you're looking for doesn't exist. Return to Cyrenza.");
    }
  }, []);

  return (
    <div className="bg-white flex flex-col">
      {/* Navbar */}
      <LandingHeader />
      
      {/* Main Content - Full viewport height minus navbar, centered */}
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="max-w-3xl">
          {/* Message with 404 badge */}
          <div className="relative">
            <span className="absolute -top-8 left-0 text-xs font-normal tracking-tighter text-gray-400">
              404
            </span>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black mb-6">
              Page not found
            </h1>
            <p className="text-2xl md:text-3xl font-normal tracking-tighter text-gray-500 mb-10">
              The page you're looking for doesn't exist or has been moved.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center px-6 py-3 text-sm font-normal tracking-tighter text-white bg-black hover:bg-gray-800 transition-colors"
            >
              Go to homepage
            </Link>
          </div>
        </div>
      </div>
      
      {/* Footer - Below the fold */}
      <Footer />
    </div>
  );
};

export default NotFound;
