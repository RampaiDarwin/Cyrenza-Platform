"use client";

import React from 'react';
import { Settings } from 'lucide-react';
import { useCookieConsent } from '@/contexts/CookieConsentContext';

interface CookieSettingsLinkProps {
  className?: string;
  showIcon?: boolean;
  children?: React.ReactNode;
}

export const CookieSettingsLink: React.FC<CookieSettingsLinkProps> = ({ 
  className = '',
  showIcon = false,
  children = 'Cookie Settings'
}) => {
  const { resetConsent } = useCookieConsent();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    resetConsent(); // This will show the banner again
  };

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center gap-2 text-link hover:underline transition-colors ${className}`}
    >
      {showIcon && <Settings className="w-4 h-4" />}
      {children}
    </button>
  );
};
