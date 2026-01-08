"use client";

import React, { useEffect } from 'react';
import { useNavigate, useLocation } from '@/lib/navigation';
import { checkForRedirect } from '@/config/redirects';

/**
 * Component that handles redirects from legacy URLs to new SEO-optimized URLs
 * Should be placed early in the Router tree to catch redirects before rendering
 * 
 * Uses centralized redirect configuration from /config/redirects.ts
 */
export const RedirectHandler: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const redirectTarget = checkForRedirect(location.pathname);
    if (redirectTarget) {
      // Use replace to avoid adding to browser history (301 redirect behavior)
      navigate(redirectTarget, { replace: true });
    }
  }, [location.pathname, navigate]);

  // If we're redirecting, don't render children to avoid flash of wrong content
  const redirectTarget = checkForRedirect(location.pathname);
  if (redirectTarget) {
    return null;
  }

  return <>{children}</>;
};

/**
 * DEPRECATED: Server-side redirect map generation
 * Now handled by /config/redirects.ts getRedirectMap()
 * 
 * For Express.js or Vercel config, import from redirects.ts instead:
 * import { getRedirectMap } from '@/config/redirects';
 */
export const generateRedirectMap = () => {
  console.warn('generateRedirectMap is deprecated. Use getRedirectMap from @/config/redirects instead.');
  return {};
};
