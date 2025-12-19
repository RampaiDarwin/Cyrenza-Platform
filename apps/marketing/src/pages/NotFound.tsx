import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  React.useEffect(() => {
    document.title = '404 - Page Not Found | Cyrenza';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', "The page you're looking for doesn't exist. Return to Cyrenza home page.");
    }
  }, []);

  return (
    <>
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-lg text-center">
          {/* 404 Graphic - More compact */}
          <div className="mb-6">
            <h1 className="text-6xl md:text-7xl text-black mb-3 tracking-tighter font-normal">404</h1>
            <div className="w-16 h-0.5 bg-black mx-auto mb-6"></div>
          </div>
          
          {/* Message */}
          <h2 className="heading-secondary text-black mb-3">
            Page Not Found
          </h2>
          <p className="text-body-medium text-muted-foreground mb-6 max-w-md mx-auto">
            Sorry, we couldn't find the page you're looking for. It might have been moved, deleted, or never existed.
          </p>
          
          {/* Action Buttons - More compact */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 bg-black text-white px-6 py-2.5 rounded-lg text-button hover:bg-gray-900 transition-colors"
            >
              <Home className="w-4 h-4" />
              Return to Home
            </Link>
            
            <button
              onClick={() => window.history.back()}
              className="inline-flex items-center justify-center gap-2 bg-white text-black border border-black px-6 py-2.5 rounded-lg text-button hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </button>
          </div>
          
          {/* Help Links - More compact */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-body-small text-muted-foreground mb-3">Looking for something specific?</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/solutions" className="text-link text-black hover:underline">
                Solutions
              </Link>
              <Link to="/knowledge-workers" className="text-link text-black hover:underline">
                AI Employees
              </Link>
              <Link to="/pricing" className="text-link text-black hover:underline">
                Pricing
              </Link>
              <Link to="/about" className="text-link text-black hover:underline">
                About Us
              </Link>
                            <Link to="/contact/sales" className="text-link text-black hover:underline">
                Talk to Sales
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NotFound;
