'use client';

import LearnHeader from '@/components/layout/LearnHeader';
import LearnFooter from '@/components/layout/LearnFooter';
import Link from 'next/link';

export default function CampusPage() {
  const categories = [
    {
      title: 'Getting Started',
      description: 'Begin your journey with Cyrenza',
      articles: [
        { title: 'What is Cyrenza?', slug: 'what-is-cyrenza' },
        { title: 'Creating Your Account', slug: 'creating-account' },
        { title: 'Platform Overview', slug: 'platform-overview' },
      ],
    },
    {
      title: 'AI Knowledge Workers',
      description: 'Master your AI team',
      articles: [
        { title: 'Understanding AI Employees', slug: 'understanding-ai-employees' },
        { title: 'Configuring Agents', slug: 'configuring-agents' },
        { title: 'Industry Specialists', slug: 'industry-specialists' },
      ],
    },
    {
      title: 'Workflows & Automation',
      description: 'Build powerful automations',
      articles: [
        { title: 'Creating Workflows', slug: 'creating-workflows' },
        { title: 'Task Automation', slug: 'task-automation' },
        { title: 'Multi-Agent Pipelines', slug: 'multi-agent-pipelines' },
      ],
    },
    {
      title: 'Integrations',
      description: 'Connect your tools',
      articles: [
        { title: 'Available Integrations', slug: 'available-integrations' },
        { title: 'API Documentation', slug: 'api-documentation' },
        { title: 'Custom Connections', slug: 'custom-connections' },
      ],
    },
  ];

  return (
    <div className="bg-white flex flex-col min-h-screen">
      <LearnHeader />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="heading-primary text-black mb-4">
              Campus
            </h1>
            <p className="text-body-medium text-gray-500 max-w-xl mx-auto">
              Browse our complete learning library.
            </p>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {categories.map((category) => (
              <div
                key={category.title}
                className="bg-white rounded-xl p-6 border border-gray-200"
              >
                <h2 className="heading-secondary text-black mb-1">{category.title}</h2>
                <p className="text-body-small text-gray-500 mb-4">{category.description}</p>
                
                <ul className="space-y-2">
                  {category.articles.map((article) => (
                    <li key={article.slug}>
                      <Link
                        href={`/campus/${article.slug}`}
                        className="text-sm font-normal tracking-tighter text-gray-600 hover:text-black transition-colors"
                      >
                        {article.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </main>

      <LearnFooter />
    </div>
  );
}
