import { motion } from 'framer-motion';
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from 'lucide-react';

interface DiceDisplayProps {
  values: number[];
  isRolling: boolean;
}

const diceIcons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

export function DiceDisplay({ values, isRolling }: DiceDisplayProps) {
  return (
    <div className="flex items-center gap-2">
      {values.map((value, index) => {
        const Icon = diceIcons[value - 1] || Dice1;
        return (
          <motion.div
            key={index}
            className="relative"
            style={{ perspective: 1000 }}
            animate={isRolling ? { 
              rotateX: [0, 180, 360, 540, 720],
              rotateY: [0, 90, 180, 270, 360],
              scale: [1, 1.2, 1, 1.2, 1]
            } : { rotateX: 0, rotateY: 0 }}
            transition={{ 
              duration: 0.6, 
              repeat: isRolling ? Infinity : 0,
              delay: index * 0.1,
              ease: 'easeInOut'
            }}
          >
            <motion.div
              className="absolute inset-0 bg-black/20 rounded-lg blur-sm"
              animate={isRolling ? { 
                y: [2, 8, 2],
                opacity: [0.3, 0.1, 0.3]
              } : { y: 4, opacity: 0.2 }}
              transition={{ duration: 0.3, repeat: isRolling ? Infinity : 0 }}
              style={{ transform: 'translateY(4px)' }}
            />
            <div className="relative bg-gradient-to-br from-white to-gray-100 dark:from-gray-200 dark:to-gray-300 rounded-lg p-1 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent rounded-lg" />
              <Icon className="h-8 w-8 sm:h-10 sm:w-10 text-gray-800 drop-shadow-sm" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
