import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import type { DiceCount } from '../types';

interface DiceDotProps {
  size: number;
}

function DiceDot({ size }: DiceDotProps) {
  return (
    <div
      className="rounded-full bg-gray-800"
      style={{
        width: size,
        height: size,
        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.5), 0 1px 1px rgba(255,255,255,0.3)',
      }}
    />
  );
}

interface DiceFaceProps {
  value: number;
  dotSize?: number;
}

function DiceFace({ value, dotSize = 6 }: DiceFaceProps) {
  const renderDots = () => {
    switch (value) {
      case 1:
        return (
          <div className="flex items-center justify-center w-full h-full">
            <DiceDot size={dotSize} />
          </div>
        );
      case 2:
        return (
          <div className="flex flex-col justify-between w-full h-full p-1.5">
            <div className="flex justify-end"><DiceDot size={dotSize} /></div>
            <div className="flex justify-start"><DiceDot size={dotSize} /></div>
          </div>
        );
      case 3:
        return (
          <div className="flex flex-col justify-between w-full h-full p-1.5">
            <div className="flex justify-end"><DiceDot size={dotSize} /></div>
            <div className="flex justify-center"><DiceDot size={dotSize} /></div>
            <div className="flex justify-start"><DiceDot size={dotSize} /></div>
          </div>
        );
      case 4:
        return (
          <div className="grid grid-cols-2 gap-1 w-full h-full p-1.5">
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
          </div>
        );
      case 5:
        return (
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-1">
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
            <div />
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
            <div />
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
            <div />
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
            <div />
            <div className="flex justify-center items-center"><DiceDot size={dotSize} /></div>
          </div>
        );
      case 6:
        return (
          <div className="grid grid-cols-2 gap-0.5 w-full h-full p-1">
            <div className="flex flex-col justify-around items-center">
              <DiceDot size={dotSize} />
              <DiceDot size={dotSize} />
              <DiceDot size={dotSize} />
            </div>
            <div className="flex flex-col justify-around items-center">
              <DiceDot size={dotSize} />
              <DiceDot size={dotSize} />
              <DiceDot size={dotSize} />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      {renderDots()}
    </div>
  );
}

interface SingleDiceProps {
  value: number;
  isRolling: boolean;
  index: number;
  size?: number;
}

function SingleDice({ value, isRolling, index, size = 48 }: SingleDiceProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const [rotationX, setRotationX] = useState(0);
  const [rotationY, setRotationY] = useState(0);
  const rollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRolling) {
      rollIntervalRef.current = setInterval(() => {
        setDisplayValue(Math.floor(Math.random() * 6) + 1);
      }, 80);
    } else {
      if (rollIntervalRef.current) {
        clearInterval(rollIntervalRef.current);
        rollIntervalRef.current = null;
      }
      setDisplayValue(value);
      
      const rotations: Record<number, { x: number; y: number }> = {
        1: { x: 0, y: 0 },
        2: { x: 0, y: 90 },
        3: { x: -90, y: 0 },
        4: { x: 90, y: 0 },
        5: { x: 0, y: -90 },
        6: { x: 180, y: 0 },
      };
      const rot = rotations[value] || { x: 0, y: 0 };
      setRotationX(rot.x);
      setRotationY(rot.y);
    }

    return () => {
      if (rollIntervalRef.current) {
        clearInterval(rollIntervalRef.current);
      }
    };
  }, [isRolling, value]);

  const halfSize = size / 2;
  const dotSize = Math.max(4, size / 10);

  return (
    <motion.div
      className="relative"
      style={{
        width: size,
        height: size,
        perspective: 400,
      }}
      initial={{ y: 0 }}
      animate={isRolling ? {
        y: [0, -40, 0, -25, 0, -10, 0],
        rotateZ: [0, 15, -15, 10, -10, 5, 0],
      } : {
        y: 0,
        rotateZ: 0,
      }}
      transition={isRolling ? {
        duration: 1.5,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      } : {
        duration: 0.3,
        type: 'spring',
        stiffness: 300,
        damping: 20,
      }}
      data-testid={`dice-container-${index}`}
    >
      <motion.div
        className="absolute bg-black/30 rounded-lg blur-sm"
        style={{
          width: size,
          height: size * 0.3,
          bottom: -8,
          left: 0,
        }}
        animate={isRolling ? {
          scaleX: [1, 0.6, 1, 0.7, 1, 0.8, 1],
          opacity: [0.3, 0.15, 0.3, 0.2, 0.3, 0.25, 0.3],
        } : {
          scaleX: 1,
          opacity: 0.25,
        }}
        transition={{
          duration: 1.5,
          delay: index * 0.1,
        }}
      />

      <motion.div
        className="relative"
        style={{
          width: size,
          height: size,
          transformStyle: 'preserve-3d',
        }}
        animate={isRolling ? {
          rotateX: [0, 360, 720, 1080, 1440],
          rotateY: [0, 180, 360, 540, 720],
        } : {
          rotateX: rotationX,
          rotateY: rotationY,
        }}
        transition={isRolling ? {
          duration: 1.5,
          delay: index * 0.1,
          ease: [0.25, 0.46, 0.45, 0.94],
        } : {
          duration: 0.4,
          type: 'spring',
          stiffness: 200,
          damping: 20,
        }}
      >
        <div
          className="absolute rounded-md"
          style={{
            width: size,
            height: size,
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)',
            transform: `translateZ(${halfSize}px)`,
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.1)',
            border: '1px solid rgba(200,200,200,0.5)',
          }}
        >
          <DiceFace value={1} dotSize={dotSize} />
        </div>

        <div
          className="absolute rounded-md"
          style={{
            width: size,
            height: size,
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)',
            transform: `rotateY(180deg) translateZ(${halfSize}px)`,
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.1)',
            border: '1px solid rgba(200,200,200,0.5)',
          }}
        >
          <DiceFace value={6} dotSize={dotSize} />
        </div>

        <div
          className="absolute rounded-md"
          style={{
            width: size,
            height: size,
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)',
            transform: `rotateY(90deg) translateZ(${halfSize}px)`,
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.1)',
            border: '1px solid rgba(200,200,200,0.5)',
          }}
        >
          <DiceFace value={5} dotSize={dotSize} />
        </div>

        <div
          className="absolute rounded-md"
          style={{
            width: size,
            height: size,
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)',
            transform: `rotateY(-90deg) translateZ(${halfSize}px)`,
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.1)',
            border: '1px solid rgba(200,200,200,0.5)',
          }}
        >
          <DiceFace value={2} dotSize={dotSize} />
        </div>

        <div
          className="absolute rounded-md"
          style={{
            width: size,
            height: size,
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)',
            transform: `rotateX(90deg) translateZ(${halfSize}px)`,
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.1)',
            border: '1px solid rgba(200,200,200,0.5)',
          }}
        >
          <DiceFace value={4} dotSize={dotSize} />
        </div>

        <div
          className="absolute rounded-md"
          style={{
            width: size,
            height: size,
            background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)',
            transform: `rotateX(-90deg) translateZ(${halfSize}px)`,
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.8), inset 0 -2px 4px rgba(0,0,0,0.1)',
            border: '1px solid rgba(200,200,200,0.5)',
          }}
        >
          <DiceFace value={3} dotSize={dotSize} />
        </div>
      </motion.div>
    </motion.div>
  );
}

interface LudoDiceProps {
  values: number[];
  isRolling: boolean;
  diceCount?: DiceCount;
  size?: number;
}

export function LudoDice({ values, isRolling, diceCount = 1, size = 48 }: LudoDiceProps) {
  const displayValues = values.length > 0 ? values : Array(diceCount).fill(1);

  return (
    <div 
      className="flex items-center justify-center gap-3"
      data-testid="dice-display"
    >
      {displayValues.map((value, index) => (
        <SingleDice
          key={index}
          value={value}
          isRolling={isRolling}
          index={index}
          size={size}
        />
      ))}
    </div>
  );
}

interface DiceResultBadgeProps {
  total: number;
  hasSix: boolean;
  isVisible: boolean;
}

export function DiceResultBadge({ total, hasSix, isVisible }: DiceResultBadgeProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: -20 }}
          className={`absolute -top-8 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-full text-sm font-bold shadow-lg ${
            hasSix 
              ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
              : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
          }`}
          data-testid="dice-result-badge"
        >
          {total}
          {hasSix && (
            <motion.span
              className="ml-1"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5, repeat: 2 }}
            >
              !
            </motion.span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
