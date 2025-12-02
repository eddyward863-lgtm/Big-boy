import { useState, useEffect, useCallback } from 'react';
import { WifiOff, RefreshCw, Server, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useHealthCheck } from '@/hooks/useHealthCheck';

type IndicatorState = 'offline' | 'reconnecting' | 'server-issue' | 'healthy';

export function OfflineIndicator() {
  const { 
    isOnline, 
    serverHealthState, 
    reconnectAttempts, 
    forceReconnect,
    webSocketState 
  } = useHealthCheck({ pollInterval: 15000 });
  
  const [state, setState] = useState<IndicatorState>('healthy');
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setState('offline');
    } else if (serverHealthState === 'unhealthy' || serverHealthState === 'checking') {
      setState(serverHealthState === 'checking' ? 'reconnecting' : 'server-issue');
    } else if (webSocketState === 'connecting') {
      setState('reconnecting');
    } else {
      setState('healthy');
    }
  }, [isOnline, serverHealthState, webSocketState]);

  const handleRetry = useCallback(() => {
    forceReconnect();
  }, [forceReconnect]);

  const getIndicatorContent = () => {
    switch (state) {
      case 'offline':
        return {
          icon: <WifiOff className="w-4 h-4" />,
          message: 'No internet connection',
          bgClass: 'bg-destructive text-destructive-foreground',
          showRetry: true,
        };
      case 'reconnecting':
        return {
          icon: <RefreshCw className="w-4 h-4 animate-spin" />,
          message: reconnectAttempts > 0 
            ? `Reconnecting... (attempt ${reconnectAttempts})` 
            : 'Connecting...',
          bgClass: 'bg-yellow-500 text-yellow-950 dark:bg-yellow-600 dark:text-yellow-50',
          showRetry: false,
        };
      case 'server-issue':
        return {
          icon: <Server className="w-4 h-4" />,
          message: 'Server connection issue',
          bgClass: 'bg-yellow-500 text-yellow-950 dark:bg-yellow-600 dark:text-yellow-50',
          showRetry: true,
        };
      default:
        return null;
    }
  };

  const content = getIndicatorContent();
  const shouldShow = state !== 'healthy';

  return (
    <AnimatePresence>
      {shouldShow && content && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className={`fixed top-0 left-0 right-0 z-[100] ${content.bgClass} py-2 px-4`}
          data-testid="offline-indicator"
        >
          <div className="flex items-center justify-center gap-2">
            <div className="flex items-center gap-2">
              {content.icon}
              <span className="text-sm font-medium">{content.message}</span>
            </div>
            
            {content.showRetry && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleRetry}
                className="h-6 px-2 ml-2 text-xs bg-white/20 hover:bg-white/30"
                data-testid="button-retry-connection"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Retry
              </Button>
            )}

            {reconnectAttempts > 2 && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowDetails(!showDetails)}
                className="h-6 px-2 ml-1 text-xs bg-white/20 hover:bg-white/30"
                data-testid="button-show-details"
              >
                <AlertTriangle className="w-3 h-3" />
              </Button>
            )}
          </div>

          <AnimatePresence>
            {showDetails && reconnectAttempts > 2 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-2 text-xs text-center opacity-80"
              >
                <p>Connection attempts: {reconnectAttempts}</p>
                <p className="mt-1">
                  If the issue persists, try refreshing the page or check your network.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
