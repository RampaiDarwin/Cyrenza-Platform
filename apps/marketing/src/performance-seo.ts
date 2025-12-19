/**
 * Performance & SEO Enhancement Exports
 * 
 * Centralized exports for all performance and SEO components
 */

// Image Optimization
export { OptimizedImage, BackgroundImage } from './components/ui/OptimizedImage';

// Navigation
export { Breadcrumbs, BreadcrumbsCompact } from './components/ui/Breadcrumbs';

// SEO
export { SEO } from './components/SEO';

// Rich Snippets & Structured Data
export {
  generateOrganizationSchema,
  generateWebSiteSchema,
  generateProductSchema,
  generateFAQSchema,
  generateArticleSchema,
  generateSoftwareApplicationSchema,
  generateBreadcrumbSchema,
  generateLocalBusinessSchema,
  generateReviewSchema,
  generateHowToSchema,
} from './utils/richSnippets';

// Performance Utilities
export {
  preloadCriticalResources,
  setupLazyLoading,
  debounce,
  throttle,
  useIntersectionObserver,
  prefetchRoute,
  measureWebVitals,
  getOptimizedImageProps,
  getAspectRatioPadding,
  usePerformanceMonitoring,
  registerServiceWorker,
} from './utils/performance';

// SEO Config
export { seoConfig, getPageSEO } from './config/seoConfig';
