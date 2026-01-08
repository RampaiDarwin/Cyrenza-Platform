"use client";

import React from 'react';
import { Link } from '@/lib/navigation';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  className?: string;
}

/**
 * Breadcrumbs component for navigation and SEO
 * Automatically generates structured data for search engines
 */
export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items = [], className = '' }) => {
  // If no items provided, don't render anything
  if (!items || items.length === 0) {
    return null;
  }

  // Always include home as first item
  const allItems: BreadcrumbItem[] = [
    { name: 'Home', url: '/' },
    ...items
  ];

  return (
    <nav 
      aria-label="Breadcrumb" 
      className={`flex items-center space-x-2 text-sm ${className}`}
      itemScope 
      itemType="https://schema.org/BreadcrumbList"
    >
      {allItems.map((item, index) => {
        const isLast = index === allItems.length - 1;
        
        return (
          <React.Fragment key={item.url}>
            {index > 0 && (
              <ChevronRight className="w-4 h-4 text-gray-400" aria-hidden="true" />
            )}
            <div
              itemProp="itemListElement"
              itemScope
              itemType="https://schema.org/ListItem"
              className="flex items-center"
            >
              {index === 0 ? (
                <Link
                  to={item.url}
                  className="flex items-center text-gray-600 hover:text-black transition-colors"
                  itemProp="item"
                  aria-label={item.name}
                >
                  <Home className="w-4 h-4" />
                  <meta itemProp="name" content={item.name} />
                </Link>
              ) : isLast ? (
                <span 
                  className="text-black font-medium"
                  itemProp="name"
                  aria-current="page"
                >
                  {item.name}
                </span>
              ) : (
                <Link
                  to={item.url}
                  className="text-gray-600 hover:text-black transition-colors"
                  itemProp="item"
                >
                  <span itemProp="name">{item.name}</span>
                </Link>
              )}
              <meta itemProp="position" content={String(index + 1)} />
            </div>
          </React.Fragment>
        );
      })}
    </nav>
  );
};

/**
 * Hook to generate breadcrumbs from current path
 */
export const useBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const segments = pathname.split('/').filter(Boolean);
  
  if (segments.length === 0) {
    return [];
  }

  const breadcrumbs: BreadcrumbItem[] = [];
  let currentPath = '';

  segments.forEach((segment) => {
    currentPath += `/${segment}`;
    
    // Convert URL segment to readable name
    const name = segment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    breadcrumbs.push({
      name,
      url: currentPath
    });
  });

  return breadcrumbs;
};

export default Breadcrumbs;
