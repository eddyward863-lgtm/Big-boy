import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';

interface UseSessionKeepAliveOptions {
  intervalMs?: number;
  enabled?: boolean;
  onSessionExpired?: () => void;
}

export function useSessionKeepAlive(options: UseSessionKeepAliveOptions = {}) {
  const { 
    intervalMs = 60000,
    enabled = true,
    onSessionExpired 
  } = options;
  
  const { isAuthenticated } = useAuth();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const failureCountRef = useRef(0);
  const maxFailures = 3;

  const sendHeartbeat = useCallback(async () => {
    if (!isAuthenticated) return;
    
    try {
      const response = await fetch('/api/auth/heartbeat', {
        method: 'GET',
        credentials: 'include',
      });
      
      if (response.ok) {
        failureCountRef.current = 0;
      } else if (response.status === 401) {
        failureCountRef.current++;
        
        if (failureCountRef.current >= maxFailures) {
          onSessionExpired?.();
        }
      }
    } catch (error) {
      console.warn('Session heartbeat failed:', error);
      failureCountRef.current++;
      
      if (failureCountRef.current >= maxFailures) {
        onSessionExpired?.();
      }
    }
  }, [isAuthenticated, onSessionExpired]);

  useEffect(() => {
    if (!enabled || !isAuthenticated) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    sendHeartbeat();
    
    intervalRef.current = setInterval(sendHeartbeat, intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, isAuthenticated, intervalMs, sendHeartbeat]);

  return { sendHeartbeat };
}
