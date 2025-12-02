import { useHealthCheck } from '@/hooks/useHealthCheck';

export function OfflineIndicator() {
  useHealthCheck({ pollInterval: 15000 });
  
  return null;
}
