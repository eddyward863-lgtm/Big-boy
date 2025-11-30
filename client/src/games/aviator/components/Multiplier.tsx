import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { formatMultiplier, getMultiplierColor, MULTIPLIER_THRESHOLDS } from '../constants';

interface MultiplierDisplayProps {
  multiplier: number;
  autoCashoutEnabled: boolean;
  autoCashoutTarget: string;
  isNearAutoCashout: boolean;
}

export function MultiplierDisplay({ 
  multiplier, 
  autoCashoutEnabled, 
  autoCashoutTarget,
  isNearAutoCashout 
}: MultiplierDisplayProps) {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div
        className="text-center"
        animate={{ 
          scale: [1, 1.02, 1],
          textShadow: multiplier >= MULTIPLIER_THRESHOLDS.VERY_HIGH 
            ? ['0 0 20px rgba(168, 85, 247, 0.5)', '0 0 40px rgba(168, 85, 247, 0.8)', '0 0 20px rgba(168, 85, 247, 0.5)']
            : ['0 0 10px rgba(255,255,255,0.3)', '0 0 20px rgba(255,255,255,0.5)', '0 0 10px rgba(255,255,255,0.3)']
        }}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        <motion.p
          className={`text-6xl sm:text-7xl font-black drop-shadow-lg ${getMultiplierColor(multiplier)}`}
          style={{
            textShadow: multiplier >= MULTIPLIER_THRESHOLDS.VERY_HIGH 
              ? '0 0 30px rgba(168, 85, 247, 0.8)' 
              : multiplier >= MULTIPLIER_THRESHOLDS.HIGH 
                ? '0 0 20px rgba(16, 185, 129, 0.6)'
                : '0 0 10px rgba(255,255,255,0.3)'
          }}
          data-testid="text-multiplier"
        >
          {formatMultiplier(multiplier)}
        </motion.p>
        {autoCashoutEnabled && (
          <motion.p 
            className={`text-sm mt-2 ${isNearAutoCashout ? 'text-yellow-400' : 'text-white/70'}`}
            animate={isNearAutoCashout ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.3, repeat: isNearAutoCashout ? Infinity : 0 }}
          >
            {isNearAutoCashout && <AlertTriangle className="inline h-3 w-3 mr-1" />}
            Auto: {autoCashoutTarget}x
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}

interface CrashedMultiplierProps {
  crashPoint: number;
  cashedOutAt: number | null;
}

export function CrashedMultiplier({ crashPoint, cashedOutAt }: CrashedMultiplierProps) {
  const won = cashedOutAt !== null;
  
  return (
    <div className="text-center">
      <p className={`text-5xl font-black ${won ? 'text-green-500' : 'text-red-500'}`}>
        {formatMultiplier(crashPoint)}
      </p>
      <p className="text-muted-foreground mt-1">
        {won ? `Cashed out at ${formatMultiplier(cashedOutAt)}` : 'Crashed!'}
      </p>
    </div>
  );
}
