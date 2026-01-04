import React from 'react';
import { Link } from 'react-router-dom';
import LandingHeader from '@/components/layout/LandingHeader';
import Footer from '@/components/layout/Footer';

export const KnowledgeWorkers: React.FC = () => {
  React.useEffect(() => {
    document.title = 'Coming Soon - Knowledge Workers | Cyrenza';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', "AI Knowledge Workers catalog coming soon. Return to Cyrenza.");
    }
  }, []);

  return (
    <div className="bg-white flex flex-col">
      {/* Navbar */}
      <LandingHeader />
      
      {/* Main Content - Full viewport height minus navbar, centered */}
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4">
        <div className="max-w-3xl">
          {/* Message with Coming Soon badge */}
          <div className="relative">
            <span className="absolute -top-8 left-0 text-xs font-normal tracking-tighter text-gray-400">
              Coming Soon
            </span>
            <h1 className="text-4xl md:text-5xl font-normal tracking-tighter text-black mb-6">
              Knowledge Workers
            </h1>
            <p className="text-2xl md:text-3xl font-normal tracking-tighter text-gray-500 mb-10">
              Our AI Knowledge Workers catalog is currently being built.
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
