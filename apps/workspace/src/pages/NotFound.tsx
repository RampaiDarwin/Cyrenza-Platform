import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  React.useEffect(() => {
    document.title = '404 - Page Not Found | Cyrenza Workspace';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', "The page you're looking for doesn't exist. Return to your workspace.");
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-background">
      {/* Cyrenza Logo */}
      <div className="mb-12">
        <Link to="/">
          <img 
            src="/cyrenza-logo.svg" 
            alt="Cyrenza" 
            className="h-16 w-16 dark:invert"
          />
        </Link>
      </div>
      
      {/* Minimal 404 Message */}
      <div className="text-center max-w-md">
        <p className="text-sm font-normal tracking-tighter mb-2 text-muted-foreground">404</p>
        <h1 className="text-2xl font-normal tracking-tighter mb-3 text-foreground">
          Page not found
        </h1>
        <p className="text-sm font-normal tracking-tighter mb-8 text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        
        {/* Single Action */}
        <div className="flex flex-col items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-normal tracking-tighter transition-colors text-foreground hover:text-muted-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Workspace
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
