import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Settings2, Play, Dice2, Dice3, Dice4, Dice5, Dice6 } from 'lucide-react';
import type { DiceCount } from '../types';

interface SettingsPanelProps {
  diceCount: DiceCount;
  onDiceCountChange: (count: DiceCount) => void;
  onStartGame: () => void;
}

export function SettingsPanel({ diceCount, onDiceCountChange, onStartGame }: SettingsPanelProps) {
  return (
    <Card className="border-2">
      <CardHeader className="text-center pb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Settings2 className="h-6 w-6 text-primary" />
          <CardTitle className="text-xl">Game Settings</CardTitle>
        </div>
        <p className="text-sm text-muted-foreground">Configure your Ludo game before starting</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label className="text-base font-semibold">Number of Dice</Label>
          <RadioGroup 
            value={String(diceCount)} 
            onValueChange={(v) => onDiceCountChange(Number(v) as DiceCount)}
            className="grid gap-3"
          >
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer min-h-[64px]" 
              onClick={() => onDiceCountChange(1)}
            >
              <RadioGroupItem value="1" id="dice-1" className="min-w-[20px]" />
              <Label htmlFor="dice-1" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">1 Die (Standard)</p>
                    <p className="text-xs text-muted-foreground">Roll exactly 6 to exit home. Classic rules.</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Dice6 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </Label>
            </div>
            
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer min-h-[64px]" 
              onClick={() => onDiceCountChange(2)}
            >
              <RadioGroupItem value="2" id="dice-2" className="min-w-[20px]" />
              <Label htmlFor="dice-2" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">2 Dice</p>
                    <p className="text-xs text-muted-foreground">Roll at least one 6 to exit. Sum for movement.</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Dice5 className="h-6 w-6 text-muted-foreground" />
                    <Dice3 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </Label>
            </div>
            
            <div 
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-muted hover:border-primary/50 transition-colors cursor-pointer min-h-[64px]" 
              onClick={() => onDiceCountChange(3)}
            >
              <RadioGroupItem value="3" id="dice-3" className="min-w-[20px]" />
              <Label htmlFor="dice-3" className="flex-1 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">3 Dice</p>
                    <p className="text-xs text-muted-foreground">Even easier exit. Higher sums possible.</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Dice4 className="h-6 w-6 text-muted-foreground" />
                    <Dice2 className="h-6 w-6 text-muted-foreground" />
                    <Dice6 className="h-6 w-6 text-muted-foreground" />
                  </div>
                </div>
              </Label>
            </div>
          </RadioGroup>
        </div>
        
        <div className="pt-4 border-t">
          <Button 
            onClick={onStartGame} 
            className="w-full min-h-[48px]" 
            size="lg"
            data-testid="button-start-ludo"
          >
            <Play className="h-5 w-5 mr-2" />
            Start Game
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
