"use client";

import React from 'react';
import { Link as RouterLink } from '@/lib/navigation';
import type { ComponentProps } from 'react';
import { motion } from 'framer-motion';

type LinkProps = ComponentProps<typeof RouterLink>;

interface AnimatedLinkProps extends LinkProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'button' | 'nav';
}

export const AnimatedLink: React.FC<AnimatedLinkProps> = ({ 
  children, 
  className = '', 
  variant = 'default',
  ...props 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'button':
        return {
          whileHover: { scale: 1.02, y: -1 },
          whileTap: { scale: 0.98 },
          transition: { type: 'tween' as const, ease: 'easeOut' as const, duration: 0.2 },
        };
      case 'nav':
        return {
          whileHover: { x: 3 },
          whileTap: { scale: 0.99 },
          transition: { type: 'tween' as const, ease: 'easeOut' as const, duration: 0.2 },
        };
      default:
        return {
          whileHover: { scale: 1.01 },
          whileTap: { scale: 0.99 },
          transition: { type: 'tween' as const, ease: 'easeOut' as const, duration: 0.2 },
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <motion.div 
      whileHover={variantStyles.whileHover}
      whileTap={variantStyles.whileTap}
      transition={variantStyles.transition}
    >
      <RouterLink className={className} {...props}>
        {children}
      </RouterLink>
    </motion.div>
  );
};
