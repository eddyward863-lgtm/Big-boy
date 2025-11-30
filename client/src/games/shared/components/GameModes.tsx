import { motion } from 'framer-motion';
import { 
  Zap, 
  Swords, 
  Users, 
  Trophy, 
  Target,
  type LucideIcon 
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export type GameModeType = 'quick_play' | '1v1' | '2v4' | 'tournament' | 'practice';

export interface GameMode {
  id: GameModeType;
  name: string;
  description: string;
  playerCount: string;
  icon: LucideIcon;
  gradient: string;
  glowColor: string;
}

export interface GameModesProps {
  modes: GameMode[];
  selectedMode: GameModeType | null;
  onSelectMode: (mode: GameModeType) => void;
  onStart: () => void;
  disabled?: boolean;
}

const defaultModes: GameMode[] = [
  {
    id: 'quick_play',
    name: 'Quick Play',
    description: 'Jump into a fast-paced match instantly',
    playerCount: '1-2',
    icon: Zap,
    gradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 50%, #C2410C 100%)',
    glowColor: 'rgba(249, 115, 22, 0.5)',
  },
  {
    id: '1v1',
    name: '1v1 Battle',
    description: 'Head-to-head competitive match',
    playerCount: '2',
    icon: Swords,
    gradient: 'linear-gradient(135deg, #EF4444 0%, #DC2626 50%, #B91C1C 100%)',
    glowColor: 'rgba(239, 68, 68, 0.5)',
  },
  {
    id: '2v4',
    name: '2v4 Team',
    description: 'Team up with friends for epic battles',
    playerCount: '4-6',
    icon: Users,
    gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 50%, #6D28D9 100%)',
    glowColor: 'rgba(139, 92, 246, 0.5)',
  },
  {
    id: 'tournament',
    name: 'Tournament',
    description: 'Compete for glory and big rewards',
    playerCount: '8+',
    icon: Trophy,
    gradient: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
    glowColor: 'rgba(255, 215, 0, 0.5)',
  },
  {
    id: 'practice',
    name: 'Practice',
    description: 'Hone your skills against AI opponents',
    playerCount: '1',
    icon: Target,
    gradient: 'linear-gradient(135deg, #22C55E 0%, #16A34A 50%, #15803D 100%)',
    glowColor: 'rgba(34, 197, 94, 0.5)',
  },
];

function ModeCard({
  mode,
  isSelected,
  onSelect,
  disabled,
}: {
  mode: GameMode;
  isSelected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}) {
  const Icon = mode.icon;

  return (
    <motion.button
      onClick={onSelect}
      disabled={disabled}
      className="relative w-full text-left rounded-xl overflow-visible focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      data-testid={`mode-card-${mode.id}`}
    >
      <motion.div
        className="absolute -inset-[2px] rounded-xl opacity-0"
        style={{
          background: mode.gradient,
          filter: 'blur(8px)',
        }}
        animate={isSelected ? { opacity: 0.6 } : { opacity: 0 }}
        transition={{ duration: 0.3 }}
        data-testid={`mode-glow-${mode.id}`}
      />

      <div
        className="relative rounded-xl p-4 min-h-[140px] flex flex-col gap-3"
        style={{
          background: mode.gradient,
          boxShadow: isSelected
            ? `0 0 20px ${mode.glowColor}, 0 0 40px ${mode.glowColor}, inset 0 1px 0 rgba(255, 255, 255, 0.2)`
            : '0 4px 15px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          border: isSelected
            ? '2px solid rgba(255, 255, 255, 0.5)'
            : '2px solid transparent',
        }}
      >
        <div
          className="absolute inset-0 rounded-xl pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, transparent 50%)',
          }}
        />

        <div className="flex items-start justify-between gap-2">
          <motion.div
            className="p-2.5 rounded-lg"
            style={{
              background: 'rgba(0, 0, 0, 0.2)',
              backdropFilter: 'blur(8px)',
            }}
            animate={
              isSelected
                ? {
                    scale: [1, 1.1, 1],
                  }
                : {}
            }
            transition={{
              duration: 1.5,
              repeat: isSelected ? Infinity : 0,
              ease: 'easeInOut',
            }}
            data-testid={`mode-icon-container-${mode.id}`}
          >
            <Icon className="w-6 h-6 text-white drop-shadow-lg" />
          </motion.div>

          <Badge
            className="text-xs font-semibold px-2 py-0.5"
            style={{
              background: 'rgba(0, 0, 0, 0.3)',
              backdropFilter: 'blur(8px)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
            data-testid={`mode-player-count-${mode.id}`}
          >
            {mode.playerCount} Players
          </Badge>
        </div>

        <div className="flex flex-col gap-1 relative z-10 mt-auto">
          <h3
            className="text-lg font-bold text-white drop-shadow-md"
            data-testid={`mode-name-${mode.id}`}
          >
            {mode.name}
          </h3>
          <p
            className="text-sm text-white/80 line-clamp-2"
            style={{
              textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
            }}
            data-testid={`mode-description-${mode.id}`}
          >
            {mode.description}
          </p>
        </div>

        {isSelected && (
          <motion.div
            className="absolute inset-0 rounded-xl pointer-events-none"
            style={{
              border: '2px solid rgba(255, 255, 255, 0.5)',
            }}
            initial={{ opacity: 0 }}
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            data-testid={`mode-selected-ring-${mode.id}`}
          />
        )}
      </div>
    </motion.button>
  );
}

export function GameModes({
  modes = defaultModes,
  selectedMode,
  onSelectMode,
  onStart,
  disabled = false,
}: GameModesProps) {
  return (
    <motion.div
      className="flex flex-col gap-6 w-full max-w-4xl mx-auto px-4 py-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      data-testid="game-modes-container"
    >
      <div className="text-center mb-2">
        <motion.h2
          className="text-2xl sm:text-3xl font-bold text-white"
          style={{
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
          }}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          data-testid="game-modes-title"
        >
          Select Game Mode
        </motion.h2>
        <motion.p
          className="text-white/70 mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          data-testid="game-modes-subtitle"
        >
          Choose how you want to play
        </motion.p>
      </div>

      <motion.div
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1,
            },
          },
        }}
        initial="hidden"
        animate="visible"
        data-testid="game-modes-grid"
      >
        {modes.map((mode, index) => (
          <motion.div
            key={mode.id}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ delay: index * 0.1 }}
          >
            <ModeCard
              mode={mode}
              isSelected={selectedMode === mode.id}
              onSelect={() => onSelectMode(mode.id)}
              disabled={disabled}
            />
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="flex justify-center mt-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        data-testid="game-modes-actions"
      >
        <motion.div
          animate={
            selectedMode
              ? {
                  scale: [1, 1.02, 1],
                }
              : {}
          }
          transition={{
            duration: 1.5,
            repeat: selectedMode ? Infinity : 0,
            ease: 'easeInOut',
          }}
        >
          <Button
            onClick={onStart}
            disabled={!selectedMode || disabled}
            className="min-w-[200px] font-bold text-lg py-6 px-8"
            style={{
              background: selectedMode
                ? 'linear-gradient(135deg, #F97316 0%, #EA580C 50%, #C2410C 100%)'
                : 'rgba(255, 255, 255, 0.1)',
              boxShadow: selectedMode
                ? '0 4px 20px rgba(249, 115, 22, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                : 'none',
              border: 'none',
              opacity: selectedMode ? 1 : 0.5,
            }}
            data-testid="button-start-game"
          >
            {selectedMode ? 'START GAME' : 'Select a Mode'}
          </Button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export { defaultModes };
