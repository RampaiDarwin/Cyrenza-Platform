import React from 'react';
import { PolicyLayout } from '@/components/layout/PolicyLayout';
import { Link } from 'react-router-dom';

export const FutureAILeadership: React.FC = () => {
  return (
    <PolicyLayout title="The Future of AI Leadership in Business" lastUpdated="Coming Soon">
      <div className="mb-6">
        <Link 
          to="/company/blog" 
          className="text-sm text-gray-600 hover:text-black transition-colors"
        >
          ← Back to Blog
        </Link>
      </div>
      
      <section className="text-center py-12">
        <h2 className="heading-secondary text-black mb-4">Coming Soon</h2>
        <p className="text-body-medium text-gray-600 mb-6">
          This article is currently being written. Check back soon for insights about AI leadership and management strategies.
        </p>
        <Link 
          to="/company/blog" 
          className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors"
        >
          Browse Other Articles
        </Link>
      </section>
    </PolicyLayout>
  );
};
