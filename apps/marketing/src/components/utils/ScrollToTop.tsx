"use client";

import { useEffect } from 'react';
import { useLocation } from '@/lib/navigation';

// Component that automatically scrolls to top on route changes
export const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top when route changes
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth' // Use smooth scrolling for better UX
    });
  }, [pathname]);

  return null;
};

// Hook for manual scroll control
export const useScrollToTop = () => {
  const scrollToTop = (behavior: ScrollBehavior = 'smooth') => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior
    });
  };

  const scrollToElement = (elementId: string, behavior: ScrollBehavior = 'smooth') => {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({
        behavior,
        block: 'start',
        inline: 'nearest'
      });
    }
  };

  return {
    scrollToTop,
    scrollToElement
  };
};

// Higher-order component that wraps navigation with scroll-to-top
export const withScrollToTop = <T extends object>(
  WrappedComponent: React.ComponentType<T>
): React.ComponentType<T> => {
  return (props: T) => {
    return (
      <>
        <ScrollToTop />
        <WrappedComponent {...props} />
      </>
    );
  };
};

// Utility function for immediate scroll (can be used anywhere)
export const scrollToTop = (behavior: ScrollBehavior = 'smooth') => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior
  });
};
