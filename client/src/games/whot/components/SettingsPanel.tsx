import { motion } from 'framer-motion';
import { 
  Spade, 
  Play, 
  User, 
  Bot, 
  Trophy, 
  Circle, 
  Sparkles, 
  Hand,
  Zap,
  Crown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SettingsPanelProps {
  stake: number;
  isPractice: boolean;
  onStartGame: () => void;
}

export function SettingsPanel({ stake, isPractice, onStartGame }: SettingsPanelProps) {
  return (
    <Card className="overflow-visible">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl flex items-center gap-2">
          <Spade className="h-6 w-6 text-orange-500" />
          Whot Card Game
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="relative mx-auto w-32 h-32 mb-4">
            <motion.div
              animate={{ 
                rotateY: [0, 180, 360],
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="w-full h-full rounded-xl bg-gradient-to-br from-green-600 via-green-500 to-green-700 flex items-center justify-center shadow-2xl border-4 border-green-400"
            >
              <span className="text-4xl font-bold text-white">W</span>
            </motion.div>
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity 
              }}
              className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center shadow-lg"
            >
              <Crown className="h-5 w-5 text-white" />
            </motion.div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold">Nigerian Whot</h3>
            <p className="text-sm text-muted-foreground mt-1">
              The classic Nigerian card game! Match by shape or number.
            </p>
          </div>
        </motion.div>

        <div className="space-y-3 p-4 rounded-lg bg-muted/50">
          <h4 className="font-medium text-sm">Game Rules:</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li className="flex items-center gap-2">
              <Circle className="h-3 w-3 text-red-500" />
              Match cards by shape or number
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="h-3 w-3 text-orange-500" />
              Whot cards are wild - call any shape!
            </li>
            <li className="flex items-center gap-2">
              <Hand className="h-3 w-3 text-blue-500" />
              Special cards: 1 (Hold), 2 (Pick 2), 5 (Pick 3), 8 (Skip), 14 (Market)
            </li>
            <li className="flex items-center gap-2">
              <Zap className="h-3 w-3 text-yellow-500" />
              Call &quot;Check Up&quot; when you have 2 cards left!
            </li>
            <li className="flex items-center gap-2">
              <Trophy className="h-3 w-3 text-yellow-500" />
              First to empty their hand wins!
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="p-3 rounded-lg bg-blue-500/10">
            <User className="h-5 w-5 mx-auto mb-1 text-blue-500" />
            <p className="text-sm font-medium">You</p>
          </div>
          <div className="p-3 rounded-lg bg-red-500/10">
            <Bot className="h-5 w-5 mx-auto mb-1 text-red-500" />
            <p className="text-sm font-medium">AI Opponent</p>
          </div>
        </div>

        {!isPractice && stake > 0 && (
          <div className="text-center p-3 rounded-lg bg-green-500/10">
            <p className="text-sm text-muted-foreground">Stake</p>
            <p className="text-lg font-bold text-green-600" data-testid="text-stake-amount">
              {stake.toLocaleString()} tokens
            </p>
          </div>
        )}

        <Button 
          onClick={onStartGame} 
          className="w-full" 
          size="lg"
          data-testid="button-start-whot"
        >
          <Play className="h-5 w-5 mr-2" />
          Start Game
        </Button>
      </CardContent>
    </Card>
  );
}
