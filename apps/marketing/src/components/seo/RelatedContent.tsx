"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import { ArrowRight, FileText, Sparkles, Users, Zap } from 'lucide-react';

interface RelatedArticle {
  title: string;
  description: string;
  url: string;
  category?: string;
  icon?: 'article' | 'ai' | 'team' | 'feature';
  readTime?: string;
}

interface RelatedContentProps {
  currentPath?: string;
  articles?: RelatedArticle[];
  title?: string;
  className?: string;
}

/**
 * RelatedContent component for improving internal linking and SEO
 * Displays contextually relevant content based on current page
 */
export const RelatedContent: React.FC<RelatedContentProps> = ({
  currentPath = '',
  articles,
  title = 'Related Content',
  className = ''
}) => {
  // Default related content if none provided
  const defaultArticles: RelatedArticle[] = [
    {
      title: 'Meet Our Knowledge Workers',
      description: 'Discover the AI knowledge workers transforming business operations',
      url: '/meet-ai-employees',
      category: 'Knowledge Workers',
      icon: 'ai',
      readTime: '5 min read'
    },
    {
      title: 'Knowledge Workers Revolution',
      description: 'How AI is reshaping the future of knowledge work',
      url: '/knowledge-workers',
      category: 'Platform',
      icon: 'team',
      readTime: '7 min read'
    },
    {
      title: 'Platform Features',
      description: 'Explore the powerful capabilities of Cyrenza',
      url: '/features',
      category: 'Features',
      icon: 'feature',
      readTime: '4 min read'
    },
    {
      title: 'Getting Started',
      description: 'Quick start guide to using Cyrenza AI platform',
      url: '/company/resources',
      category: 'Resources',
      icon: 'article',
      readTime: '3 min read'
    }
  ];

  const contentToDisplay = articles || defaultArticles;
  
  // Filter out current page from related content
  const filteredContent = contentToDisplay.filter(
    article => article.url !== currentPath
  ).slice(0, 4);

  if (filteredContent.length === 0) {
    return null;
  }

  const getIcon = (iconType?: string) => {
    switch (iconType) {
      case 'ai':
        return <Sparkles className="w-5 h-5" />;
      case 'team':
        return <Users className="w-5 h-5" />;
      case 'feature':
        return <Zap className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  return (
    <section className={`py-12 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold mb-8 tracking-tight">{title}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredContent.map((article, index) => (
            <Link
              key={index}
              to={article.url}
              className="group bg-white border border-gray-200 rounded-lg p-6 hover:border-black transition-colors duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-black group-hover:text-white transition-colors">
                  {getIcon(article.icon)}
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all" />
              </div>
              
              {article.category && (
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {article.category}
                </span>
              )}
              
              <h3 className="text-lg font-semibold mt-2 mb-2 group-hover:text-black transition-colors tracking-tight">
                {article.title}
              </h3>
              
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {article.description}
              </p>
              
              {article.readTime && (
                <span className="text-xs text-gray-500">
                  {article.readTime}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

/**
 * Hook to get related content based on current path
 */
export const useRelatedContent = (pathname: string): RelatedArticle[] => {
  // Define related content mappings based on path
  const contentMap: Record<string, RelatedArticle[]> = {
    '/meet-ai-employees': [
      {
        title: 'Knowledge Workers Revolution',
        description: 'Transform your business with AI knowledge workers',
        url: '/knowledge-workers',
        category: 'Platform',
        icon: 'team'
      },
      {
        title: 'Platform Features',
        description: 'Discover what makes Cyrenza unique',
        url: '/features',
        category: 'Features',
        icon: 'feature'
      },
      {
        title: 'Pricing Plans',
        description: 'Find the perfect plan for your team',
        url: '/company/pricing',
        category: 'Pricing',
        icon: 'article'
      }
    ],
    '/knowledge-workers': [
      {
        title: 'Meet Our Knowledge Workers',
        description: 'See our AI knowledge workers in action',
        url: '/meet-ai-employees',
        category: 'Knowledge Workers',
        icon: 'ai'
      },
      {
        title: 'Use Cases',
        description: 'Real-world applications across industries',
        url: '/use-cases',
        category: 'Solutions',
        icon: 'feature'
      },
      {
        title: 'Get Started',
        description: 'Start transforming your workflow today',
        url: '/contact',
        category: 'Contact',
        icon: 'article'
      }
    ]
  };

  // Return specific content for path, or default content
  return contentMap[pathname] || [];
};

export default RelatedContent;
