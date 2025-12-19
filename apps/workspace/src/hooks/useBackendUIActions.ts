/**
 * React Hook for Backend UI Actions
 * 
 * Provides access to backend UI action service in components
 */

import { useEffect, useState } from 'react';
import { backendUIActionService } from '@/services/backend-ui-actions';

export function useBackendUIActions() {
  const [isConnected, setIsConnected] = useState(false);
  const [sessionId, setSessionId] = useState('');
  
  useEffect(() => {
    // Check connection status on mount
    setIsConnected(backendUIActionService.isConnected());
    setSessionId(backendUIActionService.getSessionId());
    
    // Poll connection status every 5 seconds
    const interval = setInterval(() => {
      setIsConnected(backendUIActionService.isConnected());
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  return {
    isConnected,
    sessionId,
    service: backendUIActionService
  };
}
