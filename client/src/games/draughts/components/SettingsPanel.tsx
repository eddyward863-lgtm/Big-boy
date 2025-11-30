import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Play, Brain, ChevronDown, Settings2 } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import type { AIDifficulty } from '../types';

interface SettingsPanelProps {
  difficulty: AIDifficulty;
  onDifficultyChange: (difficulty: AIDifficulty) => void;
  onStartGame: () => void;
  stake?: number;
  isPractice?: boolean;
}

export const SettingsPanel = ({ 
  difficulty, 
  onDifficultyChange, 
  onStartGame,
  stake = 0,
  isPractice = true
}: SettingsPanelProps) => {
  const [isRulesOpen, setIsRulesOpen] = useState(false);

  return (
    <div className="space-y-4">
      <Card className="border-2">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Draughts (Checkers)
          </CardTitle>
          <CardDescription>
            Classic 8x8 board game - capture all opponent pieces to win
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Label className="text-sm font-medium">AI Difficulty</Label>
            <RadioGroup
              value={difficulty}
              onValueChange={(val) => onDifficultyChange(val as AIDifficulty)}
              className="grid grid-cols-3 gap-2"
            >
              {(['easy', 'medium', 'hard'] as const).map((level) => (
                <Label
                  key={level}
                  className={`
                    flex flex-col items-center justify-center rounded-lg border-2 p-3 cursor-pointer transition-all
                    ${difficulty === level 
                      ? 'border-primary bg-primary/10' 
                      : 'border-muted-foreground/20'
                    }
                  `}
                  data-testid={`difficulty-${level}`}
                >
                  <RadioGroupItem value={level} className="sr-only" />
                  <span className="text-sm font-medium capitalize">{level}</span>
                  <span className="text-xs text-muted-foreground">
                    {level === 'easy' ? 'Depth 2' : level === 'medium' ? 'Depth 4' : 'Depth 6'}
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </div>

          <Collapsible open={isRulesOpen} onOpenChange={setIsRulesOpen}>
            <CollapsibleTrigger 
              className="flex items-center justify-between w-full p-2 rounded-lg bg-muted/50"
              data-testid="toggle-rules"
            >
              <div className="flex items-center gap-2 text-sm">
                <Settings2 className="h-4 w-4" />
                <span>Game Rules</span>
              </div>
              <motion.div
                animate={{ rotate: isRulesOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="h-4 w-4" />
              </motion.div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-2 p-3 bg-muted/30 rounded-lg text-sm space-y-2">
                <p>Standard Checkers (8x8 board, 12 pieces each)</p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground text-xs">
                  <li>Move diagonally forward on dark squares only</li>
                  <li>Capture by jumping over opponent pieces</li>
                  <li>Multi-jump chains are allowed in single turn</li>
                  <li><strong>Mandatory capture</strong>: if you can capture, you must</li>
                  <li>Reach the opposite end to become a King</li>
                  <li>Kings can move and capture both forward and backward</li>
                  <li>Win by capturing all pieces or blocking all moves</li>
                </ul>
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Button 
            onClick={onStartGame} 
            className="w-full" 
            size="lg"
            data-testid="button-start-game"
          >
            <Play className="h-5 w-5 mr-2" />
            Start Game
          </Button>
        </CardContent>
      </Card>

      {!isPractice && stake > 0 && (
        <Card className="border-2">
          <CardContent className="p-4">
            <div className="p-3 bg-amber-500/10 rounded-lg text-center">
              <p className="text-sm">
                <span className="font-semibold">Stake:</span> {stake.toLocaleString()} tokens
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Win to earn {Math.round(stake * 0.95 * 2).toLocaleString()} tokens
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
