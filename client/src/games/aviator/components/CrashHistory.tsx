import { Badge } from '@/components/ui/badge';
import { History } from 'lucide-react';
import type { CrashHistoryItem } from '../types';
import { getCrashPointColor, formatMultiplier } from '../constants';

interface CrashHistoryProps {
  history: CrashHistoryItem[];
  maxVisible?: number;
}

export function CrashHistory({ history, maxVisible = 8 }: CrashHistoryProps) {
  if (history.length === 0) return null;
  
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-medium">
        <History className="h-4 w-4 text-muted-foreground" />
        Recent Crashes
      </div>
      <div className="flex flex-wrap gap-2">
        {history.slice(0, maxVisible).map((item) => (
          <Badge
            key={item.id}
            className={getCrashPointColor(item.crashPoint)}
            data-testid={`badge-history-${item.id}`}
          >
            {formatMultiplier(item.crashPoint)}
          </Badge>
        ))}
      </div>
    </div>
  );
}

interface CrashHistoryCompactProps {
  history: CrashHistoryItem[];
}

export function CrashHistoryCompact({ history }: CrashHistoryCompactProps) {
  if (history.length === 0) return null;
  
  return (
    <div className="flex gap-1 overflow-x-auto pb-1">
      {history.slice(0, 10).map((item) => (
        <Badge
          key={item.id}
          variant="outline"
          className={`shrink-0 text-xs ${getCrashPointColor(item.crashPoint)}`}
        >
          {formatMultiplier(item.crashPoint)}
        </Badge>
      ))}
    </div>
  );
}
