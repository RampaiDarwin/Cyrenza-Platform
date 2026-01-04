import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  React.useEffect(() => {
    document.title = '404 - Page Not Found | Cyrenza';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', "The page you're looking for doesn't exist. Return to Cyrenza.");
    }
  }, []);

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      {/* Cyrenza Logo */}
      <div className="mb-12">
        <img 
          src="/cyrenza-logo.svg" 
          alt="Cyrenza" 
          className="h-16 w-16"
        />
      </div>
      
      {/* Minimal 404 Message */}
      <div className="text-center max-w-md">
        <p className="text-sm font-normal tracking-tighter text-gray-400 mb-2">404</p>
        <h1 className="text-2xl font-normal tracking-tighter text-black mb-3">
          Page not found
        </h1>
        <p className="text-sm font-normal tracking-tighter text-gray-500 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        {/* Single Action */}
        <div className="flex flex-col items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-normal tracking-tighter text-black hover:text-gray-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Cyrenza
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
