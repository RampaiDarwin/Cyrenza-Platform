"use client";

import React from 'react';
import { Link, useLocation } from '@/lib/navigation';
import { Home, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  label: string;
  href: string;
}

interface BreadcrumbsProps {
  items?: BreadcrumbItem[];
  className?: string;
  showHome?: boolean;
}

/**
 * Breadcrumbs Component
 * 
 * SEO-optimized breadcrumb navigation with schema.org structured data
 * Automatically generates breadcrumbs from URL path if items not provided
 * 
 * Features:
 * - Schema.org BreadcrumbList markup
 * - Automatic path-based generation
 * - Mobile responsive
 * - Accessible navigation
 * 
 * @example
 * <Breadcrumbs />
 * 
 * @example
 * <Breadcrumbs items={[
 *   { label: 'Solutions', href: '/solutions' },
 *   { label: 'Enterprise', href: '/solutions/enterprises' }
 * ]} />
 */
export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  items: customItems,
  className,
  showHome = true,
}) => {
  const location = useLocation();

  // Generate breadcrumbs from URL path if not provided
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    if (customItems) return customItems;

    const pathSegments = location.pathname
      .split('/')
      .filter((segment) => segment && segment !== 'app');

    const breadcrumbs: BreadcrumbItem[] = [];
    let currentPath = '';

    pathSegments.forEach((segment) => {
      currentPath += `/${segment}`;
      
      // Format the label (capitalize and replace hyphens)
      const label = segment
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      breadcrumbs.push({
        label,
        href: currentPath,
      });
    });

    return breadcrumbs;
  };

  const breadcrumbs = generateBreadcrumbs();

  // Don't show breadcrumbs on home page
  if (breadcrumbs.length === 0 && !customItems) {
    return null;
  }

  // Generate structured data for SEO
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...(showHome
        ? [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://www.cyrenza.com',
            },
          ]
        : []),
      ...breadcrumbs.map((item, index) => ({
        '@type': 'ListItem',
        position: showHome ? index + 2 : index + 1,
        name: item.label,
        item: `https://www.cyrenza.com${item.href}`,
      })),
    ],
  };

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className={cn('py-3', className)}
      >
        <ol className="flex items-center flex-wrap gap-2 text-sm">
          {/* Home link */}
          {showHome && (
            <li className="flex items-center gap-2">
              <Link
                to="/"
                className="flex items-center gap-1 text-gray-600 hover:text-gray-900 transition-colors"
                aria-label="Home"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Home</span>
              </Link>
              {breadcrumbs.length > 0 && (
                <ChevronRight className="w-4 h-4 text-gray-400" aria-hidden="true" />
              )}
            </li>
          )}

          {/* Breadcrumb items */}
          {breadcrumbs.map((item, index) => {
            const isLast = index === breadcrumbs.length - 1;

            return (
              <li key={item.href} className="flex items-center gap-2">
                {isLast ? (
                  <span
                    className="text-gray-900 font-normal tracking-[-0.025em]"
                    aria-current="page"
                  >
                    {item.label}
                  </span>
                ) : (
                  <>
                    <Link
                      to={item.href}
                      className="text-gray-600 hover:text-gray-900 transition-colors font-normal tracking-[-0.025em]"
                    >
                      {item.label}
                    </Link>
                    <ChevronRight className="w-4 h-4 text-gray-400" aria-hidden="true" />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
};

/**
 * Compact Breadcrumbs Component
 * 
 * Minimal breadcrumb display for space-constrained areas
 */
export const BreadcrumbsCompact: React.FC<BreadcrumbsProps> = ({
  items,
  className,
}) => {
  return (
    <Breadcrumbs
      items={items}
      className={cn('py-2', className)}
      showHome={false}
    />
  );
};
