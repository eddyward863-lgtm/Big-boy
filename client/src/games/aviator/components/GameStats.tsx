import { motion, AnimatePresence } from 'framer-motion';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { BarChart3, ChevronDown, TrendingUp, TrendingDown, Target, Trophy, X } from 'lucide-react';
import type { GameStats } from '../types';
import { formatMultiplier } from '../constants';

interface StatsPanelProps {
  stats: GameStats;
  isOpen: boolean;
  onToggle: () => void;
}

export function StatsPanel({ stats, isOpen, onToggle }: StatsPanelProps) {
  return (
    <Collapsible open={isOpen} onOpenChange={onToggle}>
      <CollapsibleTrigger className="flex items-center justify-between gap-2 w-full p-3 bg-muted/30 rounded-md hover-elevate">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Statistics</span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </motion.div>
      </CollapsibleTrigger>
      
      <AnimatePresence>
        {isOpen && (
          <CollapsibleContent forceMount>
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-3 space-y-2"
            >
              <div className="grid grid-cols-2 gap-2 text-sm">
                <StatItem 
                  icon={<Target className="h-3 w-3" />}
                  label="Total Rounds"
                  value={stats.totalRounds.toString()}
                />
                <StatItem 
                  icon={<TrendingUp className="h-3 w-3 text-green-500" />}
                  label="Avg Crash"
                  value={formatMultiplier(stats.averageCrash)}
                />
                <StatItem 
                  icon={<Trophy className="h-3 w-3 text-yellow-500" />}
                  label="Highest"
                  value={stats.highestCrash > 0 ? formatMultiplier(stats.highestCrash) : '-'}
                />
                <StatItem 
                  icon={<TrendingDown className="h-3 w-3 text-red-500" />}
                  label="Lowest"
                  value={stats.lowestCrash < Infinity ? formatMultiplier(stats.lowestCrash) : '-'}
                />
                <StatItem 
                  icon={<Trophy className="h-3 w-3 text-green-500" />}
                  label="Wins"
                  value={stats.totalWins.toString()}
                  valueClass="text-green-600 dark:text-green-400"
                />
                <StatItem 
                  icon={<X className="h-3 w-3 text-red-500" />}
                  label="Losses"
                  value={stats.totalLosses.toString()}
                  valueClass="text-red-600 dark:text-red-400"
                />
              </div>
              
              {stats.totalRounds > 0 && (
                <div className="pt-2 border-t">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Win Rate</span>
                    <span className={`font-medium ${
                      (stats.totalWins / stats.totalRounds) >= 0.5 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {((stats.totalWins / stats.totalRounds) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          </CollapsibleContent>
        )}
      </AnimatePresence>
    </Collapsible>
  );
}

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}

function StatItem({ icon, label, value, valueClass = '' }: StatItemProps) {
  return (
    <div className="flex items-center gap-2 p-2 bg-muted/50 rounded">
      {icon}
      <div className="flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`font-medium ${valueClass}`}>{value}</p>
      </div>
    </div>
  );
}

interface GameResultStatsProps {
  won: boolean;
  multiplier: number;
  stake: number;
  winnings: number;
}

export function GameResultStats({ won, multiplier, stake, winnings }: GameResultStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="p-4 bg-muted/30 rounded-md text-center">
        <p className="text-sm text-muted-foreground mb-1">Stake</p>
        <p className="text-xl font-bold">{stake.toLocaleString()}</p>
      </div>
      <div className="p-4 bg-muted/30 rounded-md text-center">
        <p className="text-sm text-muted-foreground mb-1">
          {won ? 'Winnings' : 'Lost'}
        </p>
        <p className={`text-xl font-bold ${won ? 'text-green-500' : 'text-red-500'}`}>
          {won ? `+${winnings.toLocaleString()}` : `-${stake.toLocaleString()}`}
        </p>
      </div>
    </div>
  );
}
