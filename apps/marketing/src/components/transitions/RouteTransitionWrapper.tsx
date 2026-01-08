"use client";

import React from 'react';
import { motion } from 'framer-motion';

interface RouteTransitionWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export const RouteTransitionWrapper: React.FC<RouteTransitionWrapperProps> = ({ 
  children, 
  className = '' 
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{
        type: 'tween',
        ease: 'easeOut',
        duration: 0.25,
      }}
      className={`w-full ${className}`}
    >
      {children}
    </motion.div>
  );
};
