import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Zap } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { WhotCard as WhotCardType, Shape } from '../types';
import { WhotCard } from './WhotCard';
import { canPlayCard, canCounterPickUp } from '../engine/rules';

interface PlayerHandProps {
  hand: WhotCardType[];
  topCard: WhotCardType | undefined;
  calledShape: Shape | null;
  pendingPickUp: number;
  isPlayerTurn: boolean;
  checkUpCalled: boolean;
  onCardClick: (card: WhotCardType) => void;
  onCheckUp: () => void;
}

export function PlayerHand({
  hand,
  topCard,
  calledShape,
  pendingPickUp,
  isPlayerTurn,
  checkUpCalled,
  onCardClick,
  onCheckUp,
}: PlayerHandProps) {
  const playableCards = useMemo(() => {
    if (!topCard) return [];
    if (pendingPickUp > 0) {
      return hand.filter(card => canCounterPickUp(card, pendingPickUp));
    }
    return hand.filter(card => canPlayCard(card, topCard, calledShape));
  }, [hand, topCard, pendingPickUp, calledShape]);

  const canPlayAnyCard = playableCards.length > 0;
  const needsCheckUp = hand.length === 2 && !checkUpCalled;

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium">Your Hand</span>
        <div className="flex items-center gap-2">
          {hand.length === 1 && (
            <Badge className="bg-orange-500 animate-pulse">Last Card!</Badge>
          )}
          {needsCheckUp && isPlayerTurn && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            >
              <Button
                size="sm"
                variant="outline"
                className="gap-1 border-green-500 text-green-600 hover:bg-green-50"
                onClick={onCheckUp}
                data-testid="button-check-up"
              >
                <Zap className="h-3 w-3" />
                Check Up!
              </Button>
            </motion.div>
          )}
        </div>
      </div>
      
      {!canPlayAnyCard && isPlayerTurn && pendingPickUp === 0 && (
        <div className="flex items-center gap-2 mb-3 p-2 rounded-lg bg-amber-500/10 text-amber-600">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span className="text-xs">No playable cards. Draw from the deck!</span>
        </div>
      )}
      
      <div className="flex flex-wrap gap-2 justify-center" data-testid="player-hand">
        {hand.map((card, index) => {
          const isPlayable = isPlayerTurn && playableCards.some(c => c.id === card.id);
          
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 30, rotateZ: -10 }}
              animate={{ 
                opacity: 1, 
                y: 0, 
                rotateZ: 0,
              }}
              transition={{ 
                delay: index * 0.05,
                type: 'spring',
                stiffness: 200
              }}
            >
              <WhotCard
                card={card}
                onClick={() => onCardClick(card)}
                isPlayable={isPlayable}
                size="normal"
              />
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}
