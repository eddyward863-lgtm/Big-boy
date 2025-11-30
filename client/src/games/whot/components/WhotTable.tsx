import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import type { WhotCard as WhotCardType, Shape, Player, SpecialCardAnimation } from '../types';
import { WhotCard, FaceDownCard } from './WhotCard';
import { SHAPE_COLORS, SHAPE_ICONS, SPECIAL_CARDS } from '../constants';
import { PlayerAvatar } from '../../shared/components/PlayerAvatar';

interface WhotTableProps {
  topCard: WhotCardType | undefined;
  deckCount: number;
  calledShape: Shape | null;
  pendingPickUp: number;
  currentPlayer: Player;
  playerInfo: {
    name: string;
    avatar?: string;
    cardCount: number;
  };
  aiInfo: {
    name: string;
    avatar?: string;
    cardCount: number;
  };
  onDrawCard: () => void;
  canDraw: boolean;
  specialAnimation: SpecialCardAnimation | null;
  children?: React.ReactNode;
}

function WoodGrainBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div 
        className="absolute inset-0"
        style={{
          background: `
            linear-gradient(180deg, 
              #2C1810 0%, 
              #3D2317 15%, 
              #4A2B1C 30%, 
              #3D2317 50%, 
              #4A2B1C 70%, 
              #3D2317 85%, 
              #2C1810 100%
            )
          `,
        }}
      />
      
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 50px,
              rgba(0,0,0,0.1) 50px,
              rgba(0,0,0,0.1) 51px
            ),
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 30px,
              rgba(139,90,43,0.15) 30px,
              rgba(139,90,43,0.15) 32px
            )
          `,
        }}
      />
      
      <div 
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at center, 
              transparent 0%, 
              rgba(0,0,0,0.4) 100%
            )
          `,
        }}
      />
      
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
}

function CalledShapeIndicator({ shape }: { shape: Shape }) {
  const colors = SHAPE_COLORS[shape];
  const ShapeIcon = SHAPE_ICONS[shape];
  
  return (
    <motion.div
      className="absolute -top-8 left-1/2 -translate-x-1/2"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 15 }}
    >
      <motion.div
        className="flex items-center gap-2 px-4 py-2 rounded-full shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${colors.hex}20, ${colors.hex}40)`,
          border: `2px solid ${colors.hex}`,
          boxShadow: `0 0 20px ${colors.hex}50`,
        }}
        animate={{
          boxShadow: [
            `0 0 20px ${colors.hex}50`,
            `0 0 40px ${colors.hex}70`,
            `0 0 20px ${colors.hex}50`,
          ],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
          <ShapeIcon className="h-5 w-5" style={{ color: colors.hex }} />
        </motion.div>
        <span className="text-sm font-bold text-white capitalize">{shape}</span>
      </motion.div>
    </motion.div>
  );
}

function PendingPickUpIndicator({ count }: { count: number }) {
  return (
    <motion.div
      className="absolute -bottom-8 left-1/2 -translate-x-1/2"
      initial={{ scale: 0, y: -20 }}
      animate={{ scale: 1, y: 0 }}
      transition={{ type: 'spring', damping: 12 }}
    >
      <motion.div
        className="px-4 py-2 rounded-full bg-red-500 text-white font-bold shadow-lg"
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        +{count} Cards!
      </motion.div>
    </motion.div>
  );
}

function SpecialCardEffectAnimation({ animation }: { animation: SpecialCardAnimation }) {
  const renderEffect = () => {
    switch (animation.type) {
      case 'holdOn':
        return (
          <motion.div
            className="text-4xl font-black text-blue-400"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: [0, 1.2, 1], rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            style={{ textShadow: '0 0 30px rgba(96, 165, 250, 0.8)' }}
          >
            HOLD ON!
          </motion.div>
        );
      case 'pickTwo':
        return (
          <motion.div
            className="text-5xl font-black text-red-400"
            initial={{ scale: 0, y: 50 }}
            animate={{ scale: [0, 1.3, 1], y: [50, 0] }}
            exit={{ scale: 0, y: -50 }}
            style={{ textShadow: '0 0 30px rgba(248, 113, 113, 0.8)' }}
          >
            +2
          </motion.div>
        );
      case 'pickThree':
        return (
          <motion.div
            className="text-5xl font-black text-orange-400"
            initial={{ scale: 0, y: 50 }}
            animate={{ scale: [0, 1.3, 1], y: [50, 0] }}
            exit={{ scale: 0, y: -50 }}
            style={{ textShadow: '0 0 30px rgba(251, 146, 60, 0.8)' }}
          >
            +3
          </motion.div>
        );
      case 'suspension':
        return (
          <motion.div
            className="text-3xl font-black text-purple-400"
            initial={{ opacity: 0, scale: 2 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            style={{ textShadow: '0 0 30px rgba(192, 132, 252, 0.8)' }}
          >
            SUSPENDED!
          </motion.div>
        );
      case 'generalMarket':
        return (
          <motion.div className="flex flex-col items-center gap-2">
            <motion.div
              className="text-3xl font-black text-emerald-400"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ textShadow: '0 0 30px rgba(52, 211, 153, 0.8)' }}
            >
              GENERAL MARKET!
            </motion.div>
            <motion.div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-8 h-12 rounded bg-gradient-to-br from-emerald-500 to-emerald-700 border border-emerald-400"
                  initial={{ y: -100, opacity: 0, rotate: -30 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  transition={{ delay: i * 0.1, type: 'spring' }}
                />
              ))}
            </motion.div>
          </motion.div>
        );
      case 'whot':
        return (
          <motion.div
            className="text-4xl font-black"
            initial={{ scale: 0, rotate: 720 }}
            animate={{ scale: [0, 1.2, 1], rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            style={{
              background: 'linear-gradient(90deg, #EF4444, #3B82F6, #22C55E, #EAB308, #A855F7)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 30px rgba(255, 255, 255, 0.5)',
            }}
          >
            WHOT!
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center pointer-events-none z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative">{renderEffect()}</div>
    </motion.div>
  );
}

export function WhotTable({
  topCard,
  deckCount,
  calledShape,
  pendingPickUp,
  currentPlayer,
  playerInfo,
  aiInfo,
  onDrawCard,
  canDraw,
  specialAnimation,
  children,
}: WhotTableProps) {
  const specialCardInfo = topCard ? SPECIAL_CARDS[topCard.number] : null;

  return (
    <div className="relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden">
      <WoodGrainBackground />
      
      <div className="relative z-10 flex flex-col h-full p-4">
        <div className="flex justify-center mb-4">
          <motion.div
            animate={currentPlayer === 'ai' ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 1, repeat: currentPlayer === 'ai' ? Infinity : 0 }}
          >
            <PlayerAvatar
              name={aiInfo.name}
              imageUrl={aiInfo.avatar}
              isActive={currentPlayer === 'ai'}
              isOnline
              size="md"
            />
          </motion.div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-8">
            <motion.div
              className="relative"
              whileHover={canDraw ? { scale: 1.05 } : {}}
              whileTap={canDraw ? { scale: 0.95 } : {}}
            >
              <FaceDownCard 
                size="large" 
                count={deckCount}
                onClick={canDraw ? onDrawCard : undefined}
              />
              
              {pendingPickUp > 0 && (
                <motion.div
                  className="absolute -bottom-4 left-1/2 -translate-x-1/2"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <Badge variant="destructive" className="text-sm font-bold px-3">
                    Draw {pendingPickUp}
                  </Badge>
                </motion.div>
              )}
              
              {canDraw && (
                <motion.div
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  animate={{
                    boxShadow: [
                      '0 0 10px rgba(52, 211, 153, 0.3)',
                      '0 0 25px rgba(52, 211, 153, 0.6)',
                      '0 0 10px rgba(52, 211, 153, 0.3)',
                    ],
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </motion.div>
            
            <div className="relative">
              {topCard && (
                <motion.div
                  key={topCard.id}
                  initial={{ scale: 0.5, rotate: -20, y: -50 }}
                  animate={{ scale: 1, rotate: 0, y: 0 }}
                  transition={{ type: 'spring', damping: 15 }}
                >
                  <WhotCard card={topCard} size="large" showGlow={false} />
                </motion.div>
              )}
              
              {calledShape && <CalledShapeIndicator shape={calledShape} />}
              
              {specialCardInfo && topCard && (
                <motion.div
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Badge 
                    className="text-xs font-semibold"
                    style={{ 
                      background: specialCardInfo.color,
                      boxShadow: `0 0 10px ${specialCardInfo.color}50`,
                    }}
                  >
                    {specialCardInfo.name}
                  </Badge>
                </motion.div>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex justify-center mt-4">
          <motion.div
            animate={currentPlayer === 'player' ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 1, repeat: currentPlayer === 'player' ? Infinity : 0 }}
          >
            <PlayerAvatar
              name={playerInfo.name}
              imageUrl={playerInfo.avatar}
              isActive={currentPlayer === 'player'}
              isOnline
              size="md"
            />
          </motion.div>
        </div>
        
        {children}
      </div>
      
      <AnimatePresence>
        {specialAnimation && (
          <SpecialCardEffectAnimation animation={specialAnimation} />
        )}
      </AnimatePresence>
    </div>
  );
}
