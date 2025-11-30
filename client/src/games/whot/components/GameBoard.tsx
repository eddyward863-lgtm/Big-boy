import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { WhotCard as WhotCardType, Player, Shape } from '../types';
import { WhotCard } from './WhotCard';
import { SPECIAL_CARDS, SHAPE_COLORS, SHAPE_ICONS } from '../constants';
import { getCardDisplayNumber } from '../engine/rules';

interface GameBoardProps {
  topCard: WhotCardType | undefined;
  deckCount: number;
  aiCardCount: number;
  calledShape: Shape | null;
  pendingPickUp: number;
  onDrawCard: () => void;
  canDraw: boolean;
}

export function GameBoard({
  topCard,
  deckCount,
  aiCardCount,
  calledShape,
  pendingPickUp,
  onDrawCard,
  canDraw,
}: GameBoardProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-muted-foreground">AI Hand</span>
        {aiCardCount === 1 && (
          <Badge className="bg-orange-500 animate-pulse">Last Card!</Badge>
        )}
      </div>
      
      <div className="flex justify-center mb-4">
        <div className="flex gap-1">
          {Array.from({ length: Math.min(aiCardCount, 8) }).map((_, i) => (
            <motion.div
              key={i}
              className="w-10 h-14 rounded bg-gradient-to-br from-green-700 to-green-900 border border-green-500 shadow"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            />
          ))}
          {aiCardCount > 8 && (
            <div className="w-10 h-14 rounded bg-green-800 border border-green-600 flex items-center justify-center text-white text-xs">
              +{aiCardCount - 8}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-8 my-6">
        <motion.div
          className="relative cursor-pointer"
          whileHover={canDraw ? { scale: 1.05 } : {}}
          whileTap={canDraw ? { scale: 0.95 } : {}}
          onClick={canDraw ? onDrawCard : undefined}
          data-testid="button-draw-card"
        >
          <div className="w-20 h-28 rounded-lg bg-gradient-to-br from-green-700 via-green-600 to-green-800 border-2 border-green-500 flex items-center justify-center shadow-xl">
            <span className="text-2xl font-bold text-white">W</span>
          </div>
          <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold shadow">
            {deckCount}
          </div>
          {pendingPickUp > 0 && (
            <motion.div 
              className="absolute -bottom-3 left-1/2 -translate-x-1/2"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <Badge variant="destructive" className="text-xs">
                Draw {pendingPickUp}
              </Badge>
            </motion.div>
          )}
        </motion.div>

        {topCard && (
          <PlayPile topCard={topCard} calledShape={calledShape} />
        )}
      </div>
    </Card>
  );
}

interface PlayPileProps {
  topCard: WhotCardType;
  calledShape: Shape | null;
}

function PlayPile({ topCard, calledShape }: PlayPileProps) {
  const colors = SHAPE_COLORS[topCard.shape];
  const ShapeIcon = SHAPE_ICONS[topCard.shape];
  const specialInfo = SPECIAL_CARDS[topCard.number];

  return (
    <div className="relative">
      <WhotCard card={topCard} size="large" />
      
      {specialInfo && (
        <motion.div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Badge variant="secondary" className="text-xs">
            {specialInfo.name}
          </Badge>
        </motion.div>
      )}
      
      {calledShape && (
        <motion.div
          className={`absolute -top-3 -right-3 flex items-center justify-center w-8 h-8 rounded-full ${SHAPE_COLORS[calledShape].bg} text-white shadow-lg`}
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: [0, 360] }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          {(() => {
            const CalledIcon = SHAPE_ICONS[calledShape];
            return <CalledIcon className="h-4 w-4" />;
          })()}
        </motion.div>
      )}
    </div>
  );
}
