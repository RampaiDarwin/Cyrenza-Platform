import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from '@/lib/navigation';

export const useNavigationTransition = () => {
  const [isNavigating, setIsNavigating] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Enhanced navigation with transition states and scroll-to-top
  const navigateWithTransition = (to: string, options?: { replace?: boolean; scrollToTop?: boolean }) => {
    setIsNavigating(true);
    
    // Small delay to show loading state
    setTimeout(() => {
      navigate(to, options);
      
      // Scroll to top after navigation (default: true)
      if (options?.scrollToTop !== false) {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: 'smooth'
        });
      }
      
      setIsNavigating(false);
    }, 100);
  };

  // Manual scroll to top function
  const scrollToTop = (behavior: ScrollBehavior = 'smooth') => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior
    });
  };

  // Reset navigation state when location changes
  useEffect(() => {
    setIsNavigating(false);
  }, [location]);

  return {
    isNavigating,
    navigateWithTransition,
    scrollToTop,
    currentPath: location.pathname,
  };
};
