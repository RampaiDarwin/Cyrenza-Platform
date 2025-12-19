import React from 'react';
import { motion } from 'framer-motion';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

interface AIChatFloatingButtonProps {
  onClick: () => void;
}

export const AIChatFloatingButton: React.FC<AIChatFloatingButtonProps> = ({ onClick }) => {
  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-6 right-6 w-14 h-14 bg-white rounded-full shadow-lg flex items-center justify-center z-30 border border-gray-200"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <img 
        src={CyrenzaLogo} 
        alt="Cyrenza" 
        className="w-8 h-8"
      />
    </motion.button>
  );
};
