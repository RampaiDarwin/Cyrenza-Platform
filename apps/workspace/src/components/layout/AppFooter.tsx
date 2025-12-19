import React from 'react';
import { Link } from 'react-router-dom';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';
import { useThemeStore } from '@/store/theme';

export const AppFooter: React.FC = () => {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  return (
    <footer className={`py-4 px-6 transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className="flex items-center justify-between">
        {/* Logo and Name */}
        <div className="flex items-center space-x-2">
          <img 
            src={cyrenzaLogo} 
            alt="Cyrenza" 
            className="h-5 w-5"
          />
          <span className={`text-sm font-medium ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>Cyrenza</span>
        </div>

        {/* Minimal Links */}
        <div className={`flex items-center space-x-6 text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
          <span>© 2025 Cyrenza. All rights reserved.</span>
          <Link 
            to="/privacy" 
            className={`transition-colors ${isDark ? 'hover:text-gray-300' : 'hover:text-gray-700'}`}
          >
            Privacy
          </Link>
          <Link 
            to="/terms" 
            className={`transition-colors ${isDark ? 'hover:text-gray-300' : 'hover:text-gray-700'}`}
          >
            Terms
          </Link>
          <Link 
            to="/help" 
            className={`transition-colors ${isDark ? 'hover:text-gray-300' : 'hover:text-gray-700'}`}
          >
            Help
          </Link>
        </div>
      </div>
    </footer>
  );
};
