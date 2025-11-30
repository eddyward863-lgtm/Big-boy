import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Play, Timer, Zap, Volume2, VolumeX, Rocket, Plane, TrendingUp, Target } from 'lucide-react';
import { calculatePotentialWinnings } from '../engine/betting';
import { formatMultiplier } from '../constants';

interface BettingPanelProps {
  stake: number;
  isPractice: boolean;
  autoCashoutEnabled: boolean;
  autoCashoutTarget: string;
  onAutoCashoutEnabledChange: (enabled: boolean) => void;
  onAutoCashoutTargetChange: (target: string) => void;
  onStartGame: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function BettingPanel({
  stake,
  isPractice,
  autoCashoutEnabled,
  autoCashoutTarget,
  onAutoCashoutEnabledChange,
  onAutoCashoutTargetChange,
  onStartGame,
  isMuted,
  onToggleMute
}: BettingPanelProps) {
  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="relative mx-auto w-24 h-24 mb-4">
          <motion.div
            animate={{ 
              y: [-5, 5, -5],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity,
              repeatType: "reverse"
            }}
            className="w-full h-full rounded-full bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 flex items-center justify-center shadow-lg"
          >
            <Plane className="h-12 w-12 text-white -rotate-45" />
          </motion.div>
          <motion.div
            animate={{ 
              scale: [1, 1.3, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ 
              duration: 1.5, 
              repeat: Infinity 
            }}
            className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-green-400 flex items-center justify-center"
          >
            <TrendingUp className="h-4 w-4 text-green-800" />
          </motion.div>
        </div>
        
        <div>
          <h3 className="text-lg font-semibold">Take Off Before It Crashes</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Watch the multiplier rise and cash out before the plane flies away!
          </p>
        </div>
      </motion.div>

      <div className="p-4 bg-muted/50 rounded-md space-y-3">
        <h4 className="font-medium flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          How to Play
        </h4>
        <ul className="text-sm text-muted-foreground space-y-2">
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">1.</span>
            <span>Place your bet and watch the multiplier rise</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">2.</span>
            <span>Cash out anytime to secure your winnings</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">3.</span>
            <span>If the plane crashes before you cash out, you lose!</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary mt-0.5">4.</span>
            <span>Higher multipliers = bigger wins, but higher risk!</span>
          </li>
        </ul>
      </div>

      <div className="space-y-3 p-4 bg-muted/30 rounded-md">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="auto-cashout" className="text-sm">Auto Cash Out</Label>
          </div>
          <Switch
            id="auto-cashout"
            checked={autoCashoutEnabled}
            onCheckedChange={onAutoCashoutEnabledChange}
            data-testid="switch-auto-cashout"
          />
        </div>
        
        <AnimatePresence>
          {autoCashoutEnabled && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              <Label htmlFor="target-multiplier" className="text-xs text-muted-foreground">
                Target Multiplier
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="target-multiplier"
                  type="number"
                  step="0.1"
                  min="1.1"
                  max="100"
                  value={autoCashoutTarget}
                  onChange={(e) => onAutoCashoutTargetChange(e.target.value)}
                  className="w-24"
                  data-testid="input-auto-cashout-target"
                />
                <span className="text-sm text-muted-foreground">x</span>
                <Badge variant="outline" className="ml-auto">
                  +{calculatePotentialWinnings(stake, parseFloat(autoCashoutTarget) || 1).toLocaleString()}
                </Badge>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!isPractice && (
        <div className="flex items-center justify-between gap-4 p-3 bg-primary/10 rounded-md">
          <span className="text-sm font-medium">Stake Amount</span>
          <Badge variant="secondary" data-testid="badge-stake">
            {stake.toLocaleString()} tokens
          </Badge>
        </div>
      )}

      <Button 
        onClick={onStartGame} 
        className="w-full" 
        size="lg"
        data-testid="button-start-aviator"
      >
        <Play className="h-5 w-5 mr-2" />
        Place Bet & Take Off
      </Button>
    </div>
  );
}

interface CashOutButtonProps {
  multiplier: number;
  potentialWinnings: number;
  onCashOut: () => void;
}

export function CashOutButton({ multiplier, potentialWinnings, onCashOut }: CashOutButtonProps) {
  return (
    <div className="space-y-2">
      <motion.div whileTap={{ scale: 0.98 }}>
        <Button 
          onClick={onCashOut} 
          className="w-full bg-green-600 hover:bg-green-700 h-16 text-xl font-bold" 
          size="lg"
          data-testid="button-cash-out"
        >
          <Zap className="h-6 w-6 mr-2" />
          CASH OUT @ {formatMultiplier(multiplier)}
        </Button>
      </motion.div>
      
      <p className="text-center text-sm text-muted-foreground">
        Win: <span className="font-semibold text-green-500">{potentialWinnings.toLocaleString()} tokens</span>
      </p>
    </div>
  );
}

interface SoundToggleProps {
  isMuted: boolean;
  onToggle: () => void;
}

export function SoundToggle({ isMuted, onToggle }: SoundToggleProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onToggle}
      data-testid="button-toggle-sound"
    >
      {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </Button>
  );
}
