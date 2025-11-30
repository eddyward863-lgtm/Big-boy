import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { Shape } from '../types';
import { SHAPES, SHAPE_COLORS, SHAPE_ICONS } from '../constants';

interface WhotShapeSelectorProps {
  onSelect: (shape: Shape) => void;
  onCancel: () => void;
}

export function WhotShapeSelector({ onSelect, onCancel }: WhotShapeSelectorProps) {
  const [hoveredShape, setHoveredShape] = useState<Shape | null>(null);
  const [selectedShape, setSelectedShape] = useState<Shape | null>(null);

  const handleSelect = (shape: Shape) => {
    setSelectedShape(shape);
    setTimeout(() => {
      onSelect(shape);
    }, 300);
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onCancel}
    >
      <motion.div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />
      
      <motion.div
        className="relative z-10"
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0, rotate: 180 }}
        transition={{ type: 'spring', damping: 15 }}
      >
        <div className="flex flex-col items-center gap-6">
          <motion.div
            className="flex items-center gap-3 text-white"
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="h-8 w-8 text-orange-400" />
            </motion.div>
            <h2 className="text-3xl font-black tracking-wide">CALL A SHAPE!</h2>
            <motion.div
              animate={{ rotate: -360, scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="h-8 w-8 text-orange-400" />
            </motion.div>
          </motion.div>
          
          <div className="relative w-80 h-80">
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(249, 115, 22, 0.3) 0%, transparent 70%)',
              }}
              animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            
            <motion.div
              className="absolute inset-4 rounded-full border-4 border-orange-400/30"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            />
            
            <motion.div
              className="absolute inset-10 rounded-full border-2 border-orange-300/20"
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
            />
            
            {SHAPES.map((shape, index) => {
              const angle = (index * 72 - 90) * (Math.PI / 180);
              const radius = 110;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              
              const colors = SHAPE_COLORS[shape];
              const ShapeIcon = SHAPE_ICONS[shape];
              const isHovered = hoveredShape === shape;
              const isSelected = selectedShape === shape;
              
              return (
                <motion.button
                  key={shape}
                  className="absolute flex flex-col items-center justify-center rounded-full cursor-pointer"
                  style={{
                    width: 80,
                    height: 80,
                    left: '50%',
                    top: '50%',
                    x: x - 40,
                    y: y - 40,
                    background: `linear-gradient(135deg, ${colors.hex}20, ${colors.hex}40)`,
                    border: `3px solid ${colors.hex}`,
                    boxShadow: isHovered || isSelected
                      ? `0 0 30px ${colors.hex}80, 0 0 60px ${colors.hex}40`
                      : `0 0 15px ${colors.hex}40`,
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ 
                    scale: isSelected ? 1.3 : isHovered ? 1.15 : 1, 
                    opacity: 1,
                  }}
                  transition={{ 
                    delay: index * 0.08,
                    type: 'spring',
                    damping: 12,
                  }}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSelect(shape)}
                  onHoverStart={() => setHoveredShape(shape)}
                  onHoverEnd={() => setHoveredShape(null)}
                  data-testid={`button-shape-${shape}`}
                >
                  <motion.div
                    animate={isHovered || isSelected ? { 
                      rotate: [0, 10, -10, 0],
                      scale: [1, 1.1, 1],
                    } : {}}
                    transition={{ duration: 0.5, repeat: isHovered ? Infinity : 0 }}
                  >
                    <ShapeIcon 
                      className="h-10 w-10" 
                      style={{ color: colors.hex }}
                    />
                  </motion.div>
                  <span 
                    className="text-xs font-bold mt-1 capitalize"
                    style={{ color: colors.hex }}
                  >
                    {shape}
                  </span>
                  
                  {(isHovered || isSelected) && (
                    <motion.div
                      className="absolute inset-0 rounded-full pointer-events-none"
                      style={{
                        background: `radial-gradient(circle, ${colors.hex}30 0%, transparent 70%)`,
                      }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1.5, opacity: [1, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    />
                  )}
                </motion.button>
              );
            })}
            
            <motion.div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            >
              <div 
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.3), rgba(236, 72, 153, 0.3))',
                  border: '2px solid rgba(249, 115, 22, 0.5)',
                }}
              >
                <Sparkles className="h-8 w-8 text-orange-400" />
              </div>
            </motion.div>
          </div>
          
          <motion.p
            className="text-white/60 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Tap a shape to call it
          </motion.p>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface CalledShapeIndicatorProps {
  shape: Shape;
}

export function CalledShapeIndicator({ shape }: CalledShapeIndicatorProps) {
  const colors = SHAPE_COLORS[shape];
  const ShapeIcon = SHAPE_ICONS[shape];
  
  return (
    <motion.div
      className="flex items-center gap-2 px-4 py-2 rounded-full shadow-lg"
      style={{
        background: `linear-gradient(135deg, ${colors.hex}20, ${colors.hex}40)`,
        border: `2px solid ${colors.hex}`,
        boxShadow: `0 0 20px ${colors.hex}50`,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 12 }}
      data-testid={`indicator-called-shape-${shape}`}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <ShapeIcon className="h-5 w-5" style={{ color: colors.hex }} />
      </motion.div>
      <span className="text-sm font-bold text-white capitalize">
        Called: {shape}
      </span>
    </motion.div>
  );
}
