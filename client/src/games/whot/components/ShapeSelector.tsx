import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Shape } from '../types';
import { SHAPES, SHAPE_COLORS, SHAPE_ICONS } from '../constants';

interface ShapeSelectorProps {
  onSelect: (shape: Shape) => void;
  onCancel: () => void;
}

export function ShapeSelector({ onSelect, onCancel }: ShapeSelectorProps) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-orange-500" />
            Call a Shape
          </DialogTitle>
          <DialogDescription>
            You played a Whot card! Choose the shape you want to call.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-5 gap-3 py-4">
          {SHAPES.map((shape) => {
            const ShapeIcon = SHAPE_ICONS[shape];
            const colors = SHAPE_COLORS[shape];
            return (
              <motion.button
                key={shape}
                className={`p-4 rounded-lg ${colors.bg} text-white flex flex-col items-center gap-2 shadow-lg`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelect(shape)}
                data-testid={`button-shape-${shape}`}
              >
                <ShapeIcon className="h-8 w-8" />
                <span className="text-xs font-medium capitalize">{shape}</span>
              </motion.button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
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
      className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${colors.bg} text-white shadow-lg`}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', damping: 12 }}
      data-testid={`indicator-called-shape-${shape}`}
    >
      <motion.div
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      >
        <ShapeIcon className="h-4 w-4" />
      </motion.div>
      <span className="text-xs font-bold capitalize">Called: {shape}</span>
    </motion.div>
  );
}
