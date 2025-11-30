import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { WhotCard as WhotCardType } from '../types';
import { SHAPE_COLORS, SHAPE_ICONS, SPECIAL_CARDS, CARD_SIZES, CardSize } from '../constants';
import { getCardDisplayNumber } from '../engine/rules';

interface WhotCardProps {
  card: WhotCardType;
  onClick?: () => void;
  isPlayable?: boolean;
  isSelected?: boolean;
  isFaceDown?: boolean;
  isFlipping?: boolean;
  isFlying?: boolean;
  flyTo?: { x: number; y: number };
  size?: CardSize;
  style?: React.CSSProperties;
  className?: string;
  showGlow?: boolean;
}

function CircleShape({ className, color }: { className?: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={color}>
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

function TriangleShape({ className, color }: { className?: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={color}>
      <polygon points="12,2 22,20 2,20" />
    </svg>
  );
}

function CrossShape({ className, color }: { className?: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={color}>
      <path d="M9,2 L15,2 L15,9 L22,9 L22,15 L15,15 L15,22 L9,22 L9,15 L2,15 L2,9 L9,9 Z" />
    </svg>
  );
}

function SquareShape({ className, color }: { className?: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={color}>
      <rect x="3" y="3" width="18" height="18" rx="1" />
    </svg>
  );
}

function StarShape({ className, color }: { className?: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={color}>
      <polygon points="12,2 15,9 22,9 17,14 19,22 12,17 5,22 7,14 2,9 9,9" />
    </svg>
  );
}

function WhotShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <defs>
        <linearGradient id="whotGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="25%" stopColor="#3B82F6" />
          <stop offset="50%" stopColor="#22C55E" />
          <stop offset="75%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <path 
        d="M12,2 L14.5,8.5 L21.5,9 L16,13.5 L17.5,21 L12,17 L6.5,21 L8,13.5 L2.5,9 L9.5,8.5 Z" 
        fill="url(#whotGradient)"
      />
    </svg>
  );
}

const ShapeComponents: Record<string, React.FC<{ className?: string; color: string }>> = {
  circle: CircleShape,
  triangle: TriangleShape,
  cross: CrossShape,
  square: SquareShape,
  star: StarShape,
};

function CardBack({ size }: { size: CardSize }) {
  const sizeConfig = CARD_SIZES[size];
  
  return (
    <div 
      className={`${sizeConfig.container} rounded-xl flex items-center justify-center relative overflow-hidden`}
      style={{
        background: 'linear-gradient(135deg, #065F46 0%, #047857 25%, #059669 50%, #047857 75%, #065F46 100%)',
        boxShadow: 'inset 0 0 20px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.4)',
        border: '2px solid #34D399',
      }}
    >
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              45deg,
              transparent,
              transparent 5px,
              rgba(255,255,255,0.05) 5px,
              rgba(255,255,255,0.05) 10px
            )
          `,
        }}
      />
      
      <div className="absolute inset-2 rounded-lg border border-emerald-400/30" />
      
      <div className="absolute inset-4 rounded border border-emerald-300/20" />
      
      <div className="relative flex flex-col items-center gap-0.5">
        <span 
          className="font-black tracking-widest"
          style={{ 
            fontSize: size === 'tiny' ? '6px' : size === 'small' ? '10px' : size === 'normal' ? '14px' : '18px',
            color: '#34D399',
            textShadow: '0 1px 2px rgba(0,0,0,0.5), 0 0 10px rgba(52,211,153,0.5)',
          }}
        >
          WHOT
        </span>
      </div>
      
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.15) 50%, transparent 70%)',
        }}
        animate={{
          x: ['-100%', '100%'],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </div>
  );
}

export function WhotCard({ 
  card, 
  onClick, 
  isPlayable = false, 
  isSelected = false,
  isFaceDown = false,
  isFlipping = false,
  isFlying = false,
  flyTo,
  size = 'normal',
  style,
  className = '',
  showGlow = true,
}: WhotCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const colors = SHAPE_COLORS[card.shape];
  const sizeConfig = CARD_SIZES[size];
  const isWhot = card.shape === 'whot';
  const isSpecial = SPECIAL_CARDS[card.number];
  
  const ShapeComponent = isWhot ? null : ShapeComponents[card.shape];
  
  const cardVariants = useMemo(() => ({
    initial: { rotateY: isFaceDown ? 180 : 0 },
    flip: { 
      rotateY: isFaceDown ? 0 : 180,
      transition: { duration: 0.4, ease: 'easeInOut' }
    },
    hover: isPlayable ? { 
      y: -12, 
      scale: 1.08,
      zIndex: 100,
      transition: { type: 'spring', stiffness: 400, damping: 20 }
    } : {},
    tap: isPlayable ? { scale: 0.95 } : {},
    fly: flyTo ? {
      x: flyTo.x,
      y: flyTo.y,
      scale: 0.6,
      opacity: 0,
      rotate: 360,
      transition: { duration: 0.5, ease: 'easeInOut' }
    } : {},
  }), [isFaceDown, isPlayable, flyTo]);

  return (
    <motion.div
      className={`relative cursor-pointer ${className}`}
      style={{ 
        perspective: 1000,
        transformStyle: 'preserve-3d',
        ...style 
      }}
      variants={cardVariants}
      initial="initial"
      animate={isFlying ? 'fly' : isFlipping ? 'flip' : 'initial'}
      whileHover="hover"
      whileTap="tap"
      onClick={isPlayable || onClick ? onClick : undefined}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      data-testid={`card-${card.shape}-${card.number}`}
    >
      <div 
        className="relative"
        style={{ 
          transformStyle: 'preserve-3d',
          transform: isFaceDown ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transition: 'transform 0.4s ease-in-out',
        }}
      >
        <div 
          className={`${sizeConfig.container} rounded-xl relative overflow-hidden`}
          style={{
            backfaceVisibility: 'hidden',
            background: 'linear-gradient(145deg, #FFFFFF 0%, #F8FAFC 50%, #F1F5F9 100%)',
            boxShadow: isPlayable && showGlow 
              ? `0 4px 16px rgba(0,0,0,0.2), 0 0 20px ${colors.hex}50, 0 0 40px ${colors.hex}30`
              : '0 4px 12px rgba(0,0,0,0.15), 0 2px 4px rgba(0,0,0,0.1)',
            border: isPlayable ? `2px solid ${colors.hex}` : '2px solid #E2E8F0',
            transform: isSelected ? 'scale(1.1)' : 'scale(1)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
        >
          <div 
            className="absolute top-0 left-0 right-0 h-1.5"
            style={{ background: `linear-gradient(90deg, ${colors.hex}, ${colors.hex}CC)` }}
          />
          
          <div className="absolute top-1 left-1 flex flex-col items-center">
            <span 
              className={`font-black ${sizeConfig.fontSize}`}
              style={{ color: colors.hex }}
            >
              {getCardDisplayNumber(card.number)}
            </span>
            {ShapeComponent && (
              <ShapeComponent className={sizeConfig.cornerIcon} color={colors.hex} />
            )}
            {isWhot && <WhotShape className={sizeConfig.cornerIcon} />}
          </div>
          
          <div className="absolute inset-0 flex items-center justify-center">
            {ShapeComponent && (
              <ShapeComponent className={sizeConfig.mainIcon} color={colors.hex} />
            )}
            {isWhot && <WhotShape className={sizeConfig.mainIcon} />}
          </div>
          
          <div className="absolute bottom-1 right-1 flex flex-col items-center rotate-180">
            <span 
              className={`font-black ${sizeConfig.fontSize}`}
              style={{ color: colors.hex }}
            >
              {getCardDisplayNumber(card.number)}
            </span>
            {ShapeComponent && (
              <ShapeComponent className={sizeConfig.cornerIcon} color={colors.hex} />
            )}
            {isWhot && <WhotShape className={sizeConfig.cornerIcon} />}
          </div>
          
          {isSpecial && !isWhot && (
            <div 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ opacity: 0.1 }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                {ShapeComponent && (
                  <ShapeComponent 
                    className={size === 'xlarge' ? 'w-32 h-32' : size === 'large' ? 'w-24 h-24' : 'w-16 h-16'} 
                    color={colors.hex} 
                  />
                )}
              </motion.div>
            </div>
          )}
          
          {isWhot && (
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(45deg, rgba(239,68,68,0.1), rgba(59,130,246,0.1), rgba(34,197,94,0.1), rgba(234,179,8,0.1), rgba(168,85,247,0.1))',
                backgroundSize: '400% 400%',
              }}
              animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            />
          )}
          
          {isPlayable && showGlow && (
            <motion.div
              className="absolute inset-0 pointer-events-none rounded-xl"
              animate={{
                boxShadow: [
                  `inset 0 0 10px ${colors.hex}20`,
                  `inset 0 0 20px ${colors.hex}40`,
                  `inset 0 0 10px ${colors.hex}20`,
                ],
              }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          
          <div 
            className="absolute top-0 left-0 right-0 h-1/3 pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)',
            }}
          />
        </div>
        
        <div 
          className="absolute inset-0"
          style={{ 
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <CardBack size={size} />
        </div>
      </div>
    </motion.div>
  );
}

export function FaceDownCard({ size = 'normal', count, onClick }: { size?: CardSize; count?: number; onClick?: () => void }) {
  const sizeConfig = CARD_SIZES[size];
  
  return (
    <motion.div
      className="relative cursor-pointer"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
    >
      <CardBack size={size} />
      
      {count !== undefined && (
        <div 
          className="absolute -top-2 -right-2 flex items-center justify-center rounded-full bg-primary text-primary-foreground font-bold shadow-lg"
          style={{ 
            width: size === 'tiny' ? 16 : size === 'small' ? 20 : 24,
            height: size === 'tiny' ? 16 : size === 'small' ? 20 : 24,
            fontSize: size === 'tiny' ? 8 : size === 'small' ? 10 : 12,
          }}
        >
          {count}
        </div>
      )}
    </motion.div>
  );
}
