import React from 'react';
import { Link } from 'react-router-dom';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

export const DashboardFooter: React.FC = () => {
  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6">
      <div className="flex items-center justify-between">
        {/* Logo and Name */}
        <div className="flex items-center space-x-2">
          <img 
            src={cyrenzaLogo} 
            alt="Cyrenza" 
            className="h-5 w-5"
          />
          <span className="text-sm font-medium text-gray-900">Cyrenza</span>
        </div>

        {/* Minimal Links */}
        <div className="flex items-center space-x-6 text-xs text-gray-500">
          <span>© 2025 Cyrenza. All rights reserved.</span>
          <Link 
            to="/privacy" 
            className="hover:text-gray-700 transition-colors"
          >
            Privacy
          </Link>
          <Link 
            to="/terms" 
            className="hover:text-gray-700 transition-colors"
          >
            Terms
          </Link>
          <Link 
            to="/help" 
            className="hover:text-gray-700 transition-colors"
          >
            Help
          </Link>
        </div>
      </div>
    </footer>
  );
};
