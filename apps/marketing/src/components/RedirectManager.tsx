"use client";

import { useEffect } from 'react';
import { useLocation, useNavigate } from '@/lib/navigation';
import { checkForRedirect } from '@/config/redirects';

export const RedirectManager: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const redirectTo = checkForRedirect(location.pathname);
    if (redirectTo) {
      // Use replace to avoid adding to browser history
      navigate(redirectTo, { replace: true });
    }
  }, [location.pathname, navigate]);

  return null; // This component doesn't render anything
};
