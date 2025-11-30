import { History, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import type { MoveHistoryItem, Shape } from '../types';
import { SHAPE_COLORS, SHAPE_ICONS } from '../constants';
import { getCardDisplayNumber } from '../engine/rules';

interface HistoryPanelProps {
  history: MoveHistoryItem[];
  isOpen: boolean;
  onToggle: () => void;
}

export function HistoryPanel({ history, isOpen, onToggle }: HistoryPanelProps) {
  const recentHistory = history.slice(-8).reverse();
  
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger className="flex items-center gap-2 w-full p-2 rounded-lg hover:bg-muted transition-colors" data-testid="button-toggle-history">
        <History className="h-4 w-4" />
        <span className="text-sm font-medium">Move History ({history.length})</span>
        <ChevronDown className={`h-4 w-4 ml-auto transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 space-y-1">
        {recentHistory.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-2">
            No moves yet
          </p>
        ) : (
          recentHistory.map((move, index) => (
            <HistoryItem key={`${move.timestamp}-${index}`} move={move} />
          ))
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

function HistoryItem({ move }: { move: MoveHistoryItem }) {
  if (move.action === 'checkup') {
    return (
      <div className="flex items-center gap-2 text-xs p-1.5 rounded bg-green-500/10">
        <Badge variant="outline" className="text-xs">
          {move.player === 'player' ? 'You' : 'AI'}
        </Badge>
        <span className="text-green-600 font-medium">Check Up!</span>
      </div>
    );
  }

  if (move.action === 'draw') {
    return (
      <div className="flex items-center gap-2 text-xs p-1.5 rounded bg-muted/50">
        <Badge variant="outline" className="text-xs">
          {move.player === 'player' ? 'You' : 'AI'}
        </Badge>
        <span>Drew a card</span>
      </div>
    );
  }

  const shape = move.cardShape as Shape;
  const colors = SHAPE_COLORS[shape];
  const ShapeIcon = SHAPE_ICONS[shape];

  return (
    <div className="flex items-center gap-2 text-xs p-1.5 rounded bg-muted/50">
      <Badge variant="outline" className="text-xs">
        {move.player === 'player' ? 'You' : 'AI'}
      </Badge>
      <span>Played</span>
      <div className={`flex items-center gap-1 ${colors.text}`}>
        <ShapeIcon className="h-3 w-3" />
        <span className="font-medium">
          {getCardDisplayNumber(move.cardNumber)}
        </span>
      </div>
    </div>
  );
}
