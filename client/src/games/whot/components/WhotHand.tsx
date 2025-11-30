import { useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Zap, Hand } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { WhotCard as WhotCardType, Shape } from '../types';
import { WhotCard } from './WhotCard';
import { canPlayCard, canCounterPickUp } from '../engine/rules';

interface WhotHandProps {
  hand: WhotCardType[];
  topCard: WhotCardType | undefined;
  calledShape: Shape | null;
  pendingPickUp: number;
  isPlayerTurn: boolean;
  checkUpCalled: boolean;
  onCardClick: (card: WhotCardType) => void;
  onCheckUp: () => void;
}

export function WhotHand({
  hand,
  topCard,
  calledShape,
  pendingPickUp,
  isPlayerTurn,
  checkUpCalled,
  onCardClick,
  onCheckUp,
}: WhotHandProps) {
  const playableCards = useMemo(() => {
    if (!topCard) return [];
    if (pendingPickUp > 0) {
      return hand.filter(card => canCounterPickUp(card, pendingPickUp));
    }
    return hand.filter(card => canPlayCard(card, topCard, calledShape));
  }, [hand, topCard, pendingPickUp, calledShape]);

  const canPlayAnyCard = playableCards.length > 0;
  const needsCheckUp = hand.length === 2 && !checkUpCalled;
  const hasLastCard = hand.length === 1;

  const getCardPosition = useCallback((index: number, total: number) => {
    const maxSpread = Math.min(total * 8, 60);
    const baseAngle = -maxSpread / 2;
    const angleStep = total > 1 ? maxSpread / (total - 1) : 0;
    const angle = baseAngle + (index * angleStep);
    
    const fanRadius = 400;
    const translateY = Math.abs(index - (total - 1) / 2) * 3;
    const translateX = (index - (total - 1) / 2) * (total > 7 ? 38 : 48);
    
    return {
      rotate: angle,
      translateX,
      translateY,
      zIndex: index,
    };
  }, []);

  return (
    <div className="relative">
      <AnimatePresence>
        {hasLastCard && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 z-50"
          >
            <Badge className="bg-orange-500 text-white animate-pulse text-sm px-3 py-1 shadow-lg">
              <Hand className="w-4 h-4 mr-1" />
              LAST CARD!
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2 mb-2">
          {needsCheckUp && isPlayerTurn && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
            >
              <Button
                size="sm"
                onClick={onCheckUp}
                className="gap-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg"
                data-testid="button-check-up"
              >
                <Zap className="h-4 w-4" />
                Check Up!
              </Button>
            </motion.div>
          )}
        </div>
        
        {!canPlayAnyCard && isPlayerTurn && pendingPickUp === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mb-2 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-200 text-sm"
          >
            <AlertCircle className="h-4 w-4" />
            <span>No playable cards - draw from deck!</span>
          </motion.div>
        )}
        
        <div 
          className="relative flex items-end justify-center"
          style={{ 
            height: 140,
            perspective: 1000,
            transformStyle: 'preserve-3d',
          }}
          data-testid="player-hand"
        >
          <AnimatePresence mode="popLayout">
            {hand.map((card, index) => {
              const isPlayable = isPlayerTurn && playableCards.some(c => c.id === card.id);
              const position = getCardPosition(index, hand.length);
              
              return (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ 
                    opacity: 0, 
                    y: 100,
                    rotate: position.rotate,
                    x: position.translateX,
                  }}
                  animate={{ 
                    opacity: 1, 
                    y: position.translateY,
                    rotate: position.rotate,
                    x: position.translateX,
                    zIndex: position.zIndex,
                    transition: { 
                      type: 'spring',
                      stiffness: 300,
                      damping: 25,
                      delay: index * 0.03,
                    }
                  }}
                  exit={{ 
                    opacity: 0, 
                    y: -100,
                    scale: 0.8,
                    transition: { duration: 0.2 }
                  }}
                  whileHover={isPlayable ? { 
                    y: -30, 
                    scale: 1.1,
                    zIndex: 100,
                    rotate: 0,
                  } : {}}
                  className="absolute origin-bottom"
                  style={{
                    transformOrigin: 'center bottom',
                  }}
                >
                  <WhotCard
                    card={card}
                    onClick={() => onCardClick(card)}
                    isPlayable={isPlayable}
                    size="normal"
                    showGlow={isPlayable}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

interface OpponentHandProps {
  cardCount: number;
  position: 'top' | 'left' | 'right';
  hasLastCard: boolean;
  isActive: boolean;
}

export function OpponentHand({ cardCount, position, hasLastCard, isActive }: OpponentHandProps) {
  const isHorizontal = position === 'top';
  
  const containerStyle = useMemo(() => {
    if (position === 'top') {
      return { 
        flexDirection: 'row' as const,
        gap: -20,
      };
    }
    return {
      flexDirection: 'column' as const,
      gap: -30,
    };
  }, [position]);

  const cardRotation = useMemo(() => {
    if (position === 'left') return 90;
    if (position === 'right') return -90;
    return 180;
  }, [position]);

  const visibleCards = Math.min(cardCount, 8);
  
  return (
    <div className="relative">
      {hasLastCard && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-6 left-1/2 -translate-x-1/2 z-10"
        >
          <Badge className="bg-orange-500 animate-pulse text-xs">Last Card!</Badge>
        </motion.div>
      )}
      
      <div 
        className={`flex items-center justify-center ${isActive ? 'opacity-100' : 'opacity-80'}`}
        style={containerStyle}
      >
        {Array.from({ length: visibleCards }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
              rotate: cardRotation,
            }}
            transition={{ delay: i * 0.05 }}
            style={{
              marginLeft: isHorizontal && i > 0 ? -20 : 0,
              marginTop: !isHorizontal && i > 0 ? -30 : 0,
            }}
          >
            <div 
              className="w-10 h-14 rounded-lg flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #065F46 0%, #047857 50%, #059669 100%)',
                boxShadow: 'inset 0 0 10px rgba(0,0,0,0.3), 0 2px 6px rgba(0,0,0,0.3)',
                border: '1px solid #34D399',
              }}
            >
              <span className="text-emerald-300 font-bold text-xs">W</span>
            </div>
          </motion.div>
        ))}
        
        {cardCount > 8 && (
          <div 
            className="flex items-center justify-center w-10 h-14 rounded-lg bg-emerald-800/80 border border-emerald-500 text-emerald-200 text-xs font-bold"
            style={{
              marginLeft: isHorizontal ? -20 : 0,
              marginTop: !isHorizontal ? -30 : 0,
              rotate: `${cardRotation}deg`,
            }}
          >
            +{cardCount - 8}
          </div>
        )}
      </div>
      
      <div 
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-lg"
      >
        {cardCount}
      </div>
    </div>
  );
}
