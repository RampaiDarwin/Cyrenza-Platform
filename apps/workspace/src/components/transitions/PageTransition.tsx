import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { DotLoader } from '@/components/ui/feedback/dot-loader';

interface PageTransitionProps {
  children: React.ReactNode;
}

// Animation variants for different types of transitions
const pageVariants = {
  initial: {
    opacity: 0,
    y: 10,
    scale: 0.99,
  },
  in: {
    opacity: 1,
    y: 0,
    scale: 1,
  },
  out: {
    opacity: 0,
    y: -10,
    scale: 1.01,
  },
};

const pageTransition = {
  type: 'tween' as const,
  ease: 'easeOut' as const,
  duration: 0.3,
};

// More dramatic transition for major page changes
const slideVariants = {
  initial: {
    opacity: 0,
    x: 30,
    scale: 0.98,
  },
  in: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  out: {
    opacity: 0,
    x: -30,
    scale: 1.01,
  },
};

const slideTransition = {
  type: 'tween' as const,
  ease: [0.4, 0.0, 0.2, 1] as const,
  duration: 0.4,
};

// Fade transition for subtle changes
const fadeVariants = {
  initial: {
    opacity: 0,
  },
  in: {
    opacity: 1,
  },
  out: {
    opacity: 0,
  },
};

const fadeTransition = {
  type: 'tween' as const,
  ease: 'easeInOut' as const,
  duration: 0.25,
};

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
  const location = useLocation();
  
  // Skip transitions for workspace routes to prevent animation conflicts
  if (location.pathname === '/' || location.pathname === '') {
    return <div className="w-full min-h-screen">{children}</div>;
  }
  
  // Determine transition type based on route
  const getTransitionType = (pathname: string) => {
    // Use slide transition for major page changes
    if (pathname.includes('/dashboard') || 
        pathname.includes('/ai-employees') ||
        pathname.includes('/analytics') ||
        pathname.includes('/meet-ai-employees')) {
      return { variants: slideVariants, transition: slideTransition };
    }
    
    // Use fade for auth pages
    if (pathname.includes('/login') || 
        pathname.includes('/contact') ||
        pathname.includes('/onboarding')) {
      return { variants: fadeVariants, transition: fadeTransition };
    }
    
    // Default smooth transition
    return { variants: pageVariants, transition: pageTransition };
  };

  const { variants, transition } = getTransitionType(location.pathname);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={false}
        animate="in"
        exit="out"
        variants={variants}
        transition={transition}
        className="w-full min-h-screen"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// Loading transition component for async operations
export const LoadingTransition: React.FC<{ isLoading: boolean; children: React.ReactNode }> = ({ 
  isLoading, 
  children 
}) => {
  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div
          key="loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex items-center justify-center min-h-screen"
        >
          <div className="flex flex-col items-center gap-4">
            <DotLoader 
              frames={[
                [24], // Center
                [17, 23, 25, 31], // Cross
                [10, 16, 18, 30, 32, 38], // Expand
                [3, 9, 11, 23, 25, 37, 39, 45], // Full expand
                [10, 16, 18, 30, 32, 38], // Contract
                [17, 23, 25, 31], // Cross
              ]}
              isPlaying={true}
              duration={200}
              className="mx-auto"
              dotClassName="bg-gray-300 [&.active]:bg-primary"
            />
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, ease: 'easeOut' }}
              className="text-sm text-muted-foreground"
            >
              Loading...
            </motion.p>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
