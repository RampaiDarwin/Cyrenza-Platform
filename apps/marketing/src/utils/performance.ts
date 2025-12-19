/**
 * Performance Optimization Utilities
 * 
 * Tools and helpers to improve Core Web Vitals:
 * - LCP (Largest Contentful Paint) - < 2.5s
 * - FID (First Input Delay) - < 100ms
 * - CLS (Cumulative Layout Shift) - < 0.1
 */

import { useEffect, useState } from 'react';

/**
 * Preload critical resources
 * Call this in your main entry point or App component
 */
export const preloadCriticalResources = () => {
  // Preload fonts
  const fonts = [
    '/fonts/inter-var.woff2',
    // Add your critical fonts here
  ];

  fonts.forEach((font) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    link.href = font;
    document.head.appendChild(link);
  });

  // Preload hero image
  const heroImage = '/images/hero-image.jpg';
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = heroImage;
  document.head.appendChild(link);
};

/**
 * Lazy load components
 * Use with React.lazy for code splitting
 * 
 * @example
 * const HeavyComponent = React.lazy(() => import('./HeavyComponent'));
 */
export const setupLazyLoading = () => {
  // Code splitting is handled by React.lazy and Suspense
  // This is a placeholder for any additional lazy loading setup
  return true;
};

/**
 * Debounce function for performance
 * Useful for resize, scroll, and input handlers
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Throttle function for performance
 * Useful for scroll and resize events
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Intersection Observer hook for lazy loading
 * Returns whether element is in viewport
 */
export const useIntersectionObserver = (
  ref: { current: Element | null },
  options: IntersectionObserverInit = {}
): boolean => {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      {
        rootMargin: '50px',
        ...options,
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [ref, options]);

  return isIntersecting;
};

/**
 * Prefetch routes for faster navigation
 * Call this on hover/focus of links
 */
export const prefetchRoute = (path: string) => {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = path;
  document.head.appendChild(link);
};

/**
 * Measure Core Web Vitals
 * Reports metrics to console (can be sent to analytics)
 */
export const measureWebVitals = () => {
  if (typeof window === 'undefined') return;

  // Largest Contentful Paint (LCP)
  if ('PerformanceObserver' in window) {
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
      });
      lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

      // First Input Delay (FID)
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach((entry: any) => {
          console.log('FID:', entry.processingStart - entry.startTime);
        });
      });
      fidObserver.observe({ entryTypes: ['first-input'] });

      // Cumulative Layout Shift (CLS)
      let clsScore = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any[]) {
          if (!entry.hadRecentInput) {
            clsScore += entry.value;
            console.log('CLS:', clsScore);
          }
        }
      });
      clsObserver.observe({ entryTypes: ['layout-shift'] });
    } catch (e) {
      // PerformanceObserver not supported
      console.warn('Performance monitoring not supported');
    }
  }
};

/**
 * Optimize images for better LCP
 * Returns optimized image props
 */
export const getOptimizedImageProps = (
  src: string,
  width: number,
  _quality: number = 75
) => {
  return {
    src,
    loading: 'lazy' as const,
    decoding: 'async' as const,
    width,
    // Add srcset for responsive images
    srcSet: `${src}?w=${width} ${width}w, ${src}?w=${width * 2} ${width * 2}w`,
    sizes: `(max-width: ${width}px) 100vw, ${width}px`,
  };
};

/**
 * Reduce CLS by reserving space for images
 * Calculate aspect ratio padding
 */
export const getAspectRatioPadding = (width: number, height: number): string => {
  return `${(height / width) * 100}%`;
};

/**
 * Performance monitoring hook
 * Tracks page load time and navigation timing
 */
export const usePerformanceMonitoring = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reportPerformance = () => {
      const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (perfData) {
        console.log('Performance Metrics:', {
          DNS: perfData.domainLookupEnd - perfData.domainLookupStart,
          TCP: perfData.connectEnd - perfData.connectStart,
          Request: perfData.responseStart - perfData.requestStart,
          Response: perfData.responseEnd - perfData.responseStart,
          DOM: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
          Load: perfData.loadEventEnd - perfData.loadEventStart,
          Total: perfData.loadEventEnd - perfData.fetchStart,
        });
      }
    };

    // Wait for page load
    if (document.readyState === 'complete') {
      reportPerformance();
    } else {
      window.addEventListener('load', reportPerformance);
      return () => window.removeEventListener('load', reportPerformance);
    }
  }, []);
};

/**
 * Service Worker registration for PWA
 * Improves repeat visit performance
 */
export const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', registration);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }
};
