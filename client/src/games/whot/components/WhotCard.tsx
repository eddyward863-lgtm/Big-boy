import { motion } from 'framer-motion';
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
  size?: CardSize;
}

export function WhotCard({ 
  card, 
  onClick, 
  isPlayable = false, 
  isSelected = false,
  isFaceDown = false,
  isFlipping = false,
  isFlying = false,
  size = 'normal'
}: WhotCardProps) {
  const colors = SHAPE_COLORS[card.shape];
  const ShapeIcon = SHAPE_ICONS[card.shape];
  const sizeConfig = CARD_SIZES[size];
  
  if (isFaceDown) {
    return (
      <motion.div
        className={`${sizeConfig.container} rounded-lg bg-gradient-to-br from-green-700 via-green-600 to-green-800 border-2 border-green-500 flex items-center justify-center shadow-lg cursor-pointer`}
        whileHover={{ scale: 1.05 }}
        onClick={onClick}
        animate={isFlipping ? { rotateY: [0, 90] } : {}}
        transition={{ duration: 0.15 }}
        data-testid="card-face-down"
      >
        <div className="text-green-300 font-bold text-lg">W</div>
      </motion.div>
    );
  }
  
  const isSpecial = SPECIAL_CARDS[card.number];
  const isWhot = card.shape === 'whot';
  
  return (
    <motion.div
      className={`
        ${sizeConfig.container} rounded-lg bg-white dark:bg-gray-800 border-2 
        ${isPlayable ? `${colors.border} ring-2 ring-offset-2 ring-primary cursor-pointer shadow-lg ${colors.glow}` : 'border-gray-300 dark:border-gray-600'}
        ${isSelected ? 'ring-4 ring-primary scale-110' : ''}
        flex flex-col items-center justify-between p-1.5 shadow-lg relative overflow-hidden
        ${isPlayable ? 'hover:shadow-xl' : 'opacity-70'}
        transition-all duration-200
      `}
      whileHover={isPlayable ? { scale: 1.12, y: -8, zIndex: 50 } : {}}
      whileTap={isPlayable ? { scale: 0.92 } : {}}
      onClick={isPlayable ? onClick : undefined}
      animate={isFlying ? { 
        x: [0, 100], 
        y: [0, -50], 
        scale: [1, 0.8],
        opacity: [1, 0]
      } : isFlipping ? { rotateY: [90, 0] } : {}}
      transition={isFlying ? { duration: 0.3 } : { duration: 0.15 }}
      layout
      data-testid={`card-${card.shape}-${card.number}`}
    >
      <div className={`absolute top-0 left-0 w-full h-1 ${colors.bg}`} />
      
      <div className="flex items-center justify-between w-full px-0.5">
        <span className={`font-bold ${colors.text}`}>
          {getCardDisplayNumber(card.number)}
        </span>
        <ShapeIcon className={`${sizeConfig.cornerIcon} ${colors.text}`} />
      </div>
      
      <div className="flex-1 flex items-center justify-center">
        <ShapeIcon className={`${sizeConfig.mainIcon} ${colors.text}`} />
      </div>
      
      <div className="flex items-center justify-between w-full px-0.5">
        <ShapeIcon className={`${sizeConfig.cornerIcon} ${colors.text} rotate-180`} />
        <span className={`font-bold ${colors.text} rotate-180`}>
          {getCardDisplayNumber(card.number)}
        </span>
      </div>
      
      {isSpecial && !isWhot && (
        <motion.div 
          className="absolute inset-0 bg-gradient-to-br from-transparent via-white/20 to-transparent pointer-events-none"
          animate={{ 
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
      
      {isWhot && (
        <motion.div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(45deg, rgba(255,0,0,0.1), rgba(255,165,0,0.1), rgba(255,255,0,0.1), rgba(0,128,0,0.1), rgba(0,0,255,0.1), rgba(75,0,130,0.1), rgba(238,130,238,0.1))',
            backgroundSize: '400% 400%'
          }}
          animate={{ 
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
      )}
      
      {isPlayable && (
        <motion.div 
          className="absolute inset-0 rounded-lg pointer-events-none"
          animate={{ 
            boxShadow: ['0 0 5px rgba(255,255,255,0.3)', '0 0 15px rgba(255,255,255,0.6)', '0 0 5px rgba(255,255,255,0.3)'],
          }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}
