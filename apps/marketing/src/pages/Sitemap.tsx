import React from 'react';
import { SITEMAP_ENTRIES } from '@/utils/sitemap';
import { ROUTES } from '@/router/routes';
import { SEOMeta, createWebPageSchema } from '@/components/utils/SEOMeta';

interface SitemapEntry {
  url: string;
  title?: string;
  description?: string;
  priority?: string;
}

const Sitemap: React.FC = () => {
  // Group entries by category for better organization
  const groupedEntries = SITEMAP_ENTRIES
    .filter(entry => !entry.url.includes(':')) // Exclude parameterized routes
    .reduce((groups, entry) => {
      let category = 'Other';
      
      if ([ROUTES.ROOT, ROUTES.DEMO, ROUTES.MEET_AI_EMPLOYEES, ROUTES.TALK_TO_SALES].includes(entry.url as any)) {
        category = 'Marketing & Info';
      } else if ([ROUTES.WORKSPACE, ROUTES.AI_EMPLOYEES, ROUTES.DASHBOARD].includes(entry.url as any)) {
        category = 'Core Platform';
      } else if ([ROUTES.TASK_MANAGEMENT_NEW, ROUTES.ANALYTICS, ROUTES.AI_ACTIVITY_DASHBOARD, ROUTES.INTEGRATIONS].includes(entry.url as any)) {
        category = 'Features';
      } else if ([ROUTES.DEMO_ONBOARDING, ROUTES.DEMO_LANDING, ROUTES.LOGIN, ROUTES.REGISTER].includes(entry.url as any)) {
        category = 'Account & Setup';
      } else if ([ROUTES.ARCHIVE, ROUTES.FILES_DOCUMENTS, ROUTES.MESSAGES].includes(entry.url as any)) {
        category = 'Account Management';
      } else {
        category = 'Tools & Utilities';
      }
      
      if (!groups[category]) groups[category] = [];
      groups[category].push(entry);
      return groups;
    }, {} as Record<string, SitemapEntry[]>);

  return (
    <div className="min-h-screen bg-white">
      <SEOMeta
        title="Sitemap - Cyrenza Platform"
        description="Complete sitemap of Cyrenza AI platform pages and features. Navigate directly to any section of our AI workforce platform."
        keywords="sitemap, cyrenza pages, AI platform navigation, site directory"
        canonical="https://cyrenza.com/sitemap"
        structuredData={createWebPageSchema(
          'Sitemap - Cyrenza Platform',
          'Complete sitemap of Cyrenza AI platform pages and features',
          'https://cyrenza.com/sitemap'
        )}
      />
      
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="heading-primary text-black mb-4">
              Cyrenza Platform Sitemap
            </h1>
            <p className="text-body-large text-secondary-content max-w-3xl mx-auto">
              Complete directory of all pages and features available in the Cyrenza AI platform. 
              Navigate directly to any section or use this as a comprehensive overview.
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid gap-12 lg:gap-16">
          {Object.entries(groupedEntries).map(([category, entries]) => (
            <section key={category} className="sitemap-section">
              <h2 className="heading-secondary text-black mb-6 pb-2 border-b-2 border-gray-900">
                {category}
              </h2>
              
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {entries.map((entry) => (
                  <div
                    key={entry.url}
                    className="group bg-gray-50 hover:bg-gray-100 rounded-lg p-6 border border-gray-200 hover:border-gray-300 transition-all duration-200 hover:shadow-md"
                  >
                    <a
                      href={entry.url}
                      className="block text-decoration-none"
                      title={entry.description || entry.title}
                    >
                      <h3 className="heading-quaternary text-black group-hover:text-black mb-2">
                        {entry.title || entry.url}
                      </h3>
                      {entry.description && (
                        <p className="text-body-small text-secondary-content line-clamp-3">
                          {entry.description}
                        </p>
                      )}
                      <div className="mt-3 flex items-center text-xs text-gray-500">
                        <span className="bg-gray-200 px-2 py-1 rounded-full">
                          Priority: {entry.priority || '0.5'}
                        </span>
                        <span className="ml-2 font-mono text-gray-400">
                          {entry.url}
                        </span>
                      </div>
                    </a>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Statistics */}
        <div className="mt-16 pt-12 border-t border-gray-200">
          <div className="bg-gray-50 rounded-lg p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Sitemap Statistics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {SITEMAP_ENTRIES.filter(e => !e.url.includes(':')).length}
                </div>
                <div className="text-sm text-gray-600">Total Pages</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {Object.keys(groupedEntries).length}
                </div>
                <div className="text-sm text-gray-600">Categories</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {SITEMAP_ENTRIES.filter(e => parseFloat(e.priority || '0') >= 0.8).length}
                </div>
                <div className="text-sm text-gray-600">High Priority</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {new Date().toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-600">Last Updated</div>
              </div>
            </div>
          </div>
        </div>

        {/* SEO Information */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="text-center text-gray-600">
            <p className="mb-2">
              This sitemap is automatically generated and updated to help search engines 
              and users navigate the Cyrenza platform efficiently.
            </p>
            <p className="text-sm">
              XML Sitemap available at: <code className="bg-gray-100 px-2 py-1 rounded">/sitemap.xml</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sitemap;
