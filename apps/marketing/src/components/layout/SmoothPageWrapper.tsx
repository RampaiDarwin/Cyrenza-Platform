"use client";

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface SmoothPageWrapperProps {
  children: React.ReactNode;
}

export const SmoothPageWrapper: React.FC<SmoothPageWrapperProps> = ({ children }) => {
  useEffect(() => {
    // Ensure app is marked as loaded
    document.documentElement.classList.add('app-loaded');
    document.body.classList.add('app-loaded');
    
    // Force immediate white background
    document.body.style.backgroundColor = 'white';
    document.documentElement.style.backgroundColor = 'white';
    
    // Ensure root is visible
    const root = document.getElementById('root');
    if (root) {
      root.style.backgroundColor = 'white';
      root.style.visibility = 'visible';
      root.style.opacity = '1';
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1, backgroundColor: 'white' }}
      animate={{ opacity: 1, backgroundColor: 'white' }}
      style={{
        minHeight: '100vh',
        backgroundColor: 'white',
        visibility: 'visible',
        opacity: 1
      }}
      transition={{
        duration: 0
      }}
    >
      {children}
    </motion.div>
  );
};
