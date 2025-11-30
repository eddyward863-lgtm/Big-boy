import { motion, AnimatePresence } from 'framer-motion';
import { COUNTDOWN_COLORS, COUNTDOWN_LABELS } from '../constants';

interface CountdownOverlayProps {
  count: number;
}

export function CountdownOverlay({ count }: CountdownOverlayProps) {
  const colorIndex = 3 - count;
  
  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center bg-black/50 z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        key={count}
        className={`text-8xl font-black ${COUNTDOWN_COLORS[colorIndex] || COUNTDOWN_COLORS[0]} drop-shadow-[0_0_30px_currentColor]`}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 2, opacity: 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        {count <= 0 ? COUNTDOWN_LABELS[3] : COUNTDOWN_LABELS[3 - count]}
      </motion.div>
    </motion.div>
  );
}

interface CountdownDisplayProps {
  count: number;
}

export function CountdownDisplay({ count }: CountdownDisplayProps) {
  return (
    <AnimatePresence mode="wait">
      <CountdownOverlay count={count} />
    </AnimatePresence>
  );
}
