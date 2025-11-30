import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Rocket, 
  Trophy, 
  Plane as PlaneIcon,
  Timer,
  RotateCcw,
  DollarSign,
  Users,
  Check,
  X as XIcon,
  Shield,
  LogOut
} from 'lucide-react';

import type { AviatorGameProps } from './types';
import { useGameState } from './hooks/useGameState';
import { formatMultiplier, getCrashPointColor } from './constants';
import { calculatePotentialWinnings } from './engine/betting';

import {
  Plane,
  ExhaustParticles,
  ExplosionEffect,
  MultiplierDisplay,
  CrashedMultiplier,
  BettingPanel,
  CashOutButton,
  SoundToggle,
  CrashHistory,
  FakePlayersList,
  PlayersInfo,
  PlayersCompact,
  FlightPath,
  StarBackground,
  CloudBackground,
  NearMissWarningOverlay,
  StatsPanel,
  GameResultStats,
  CountdownDisplay
} from './components';

export default function AviatorGame(props: AviatorGameProps) {
  const { stake, isPractice, onPlayAgain, onExit } = props;
  
  const {
    gamePhase,
    currentMultiplier,
    crashPoint,
    crashSeed,
    cashedOutAt,
    countdownValue,
    autoCashoutEnabled,
    autoCashoutTarget,
    isMuted,
    showExplosion,
    screenShake,
    nearMissWarning,
    flightPath,
    exhaustParticles,
    crashHistory,
    fakePlayers,
    gameStats,
    statsOpen,
    totalPool,
    potentialWinnings,
    isNearAutoCashout,
    setAutoCashoutEnabled,
    setAutoCashoutTarget,
    setIsMuted,
    setStatsOpen,
    startCountdown,
    handleCashOut,
    resetGame,
    initAudio
  } = useGameState(props);

  const autoCashoutValue = parseFloat(autoCashoutTarget);

  if (gamePhase === "betting") {
    return (
      <div className="w-full max-w-2xl mx-auto space-y-4">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Rocket className="h-6 w-6 text-primary" />
                Aviator
              </CardTitle>
              <SoundToggle isMuted={isMuted} onToggle={() => setIsMuted(!isMuted)} />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <BettingPanel
              stake={stake}
              isPractice={isPractice}
              autoCashoutEnabled={autoCashoutEnabled}
              autoCashoutTarget={autoCashoutTarget}
              onAutoCashoutEnabledChange={setAutoCashoutEnabled}
              onAutoCashoutTargetChange={setAutoCashoutTarget}
              onStartGame={startCountdown}
              isMuted={isMuted}
              onToggleMute={() => setIsMuted(!isMuted)}
            />

            <StatsPanel 
              stats={gameStats} 
              isOpen={statsOpen} 
              onToggle={() => setStatsOpen(!statsOpen)} 
            />

            <CrashHistory history={crashHistory} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === "countdown") {
    return (
      <div className="w-full max-w-2xl mx-auto space-y-4">
        <Card className="overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Rocket className="h-6 w-6 text-primary" />
                Aviator
              </CardTitle>
              <Badge className="bg-yellow-500/20 text-yellow-600 dark:text-yellow-400">
                <Timer className="h-3 w-3 mr-1" />
                Starting...
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div 
              className="relative w-full aspect-video rounded-lg bg-gradient-to-br from-sky-900 via-sky-700 to-sky-500 dark:from-sky-950 dark:via-sky-900 dark:to-sky-800 overflow-hidden"
            >
              <StarBackground speed={0.2} />
              <CountdownDisplay count={countdownValue} />
            </div>

            <PlayersInfo playerCount={fakePlayers.length + 1} totalPool={totalPool} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (gamePhase === "flying") {
    return (
      <motion.div 
        className="w-full max-w-2xl mx-auto space-y-4"
        animate={screenShake ? { x: [-5, 5, -5, 5, 0] } : {}}
        transition={{ duration: 0.3 }}
      >
        <Card className="overflow-visible">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-xl flex items-center gap-2">
                <Rocket className="h-6 w-6 text-primary" />
                Aviator
              </CardTitle>
              <div className="flex items-center gap-2">
                <SoundToggle isMuted={isMuted} onToggle={() => setIsMuted(!isMuted)} />
                <Badge className="bg-green-500/20 text-green-600 dark:text-green-400" data-testid="badge-flying">
                  <PlaneIcon className="h-3 w-3 mr-1 -rotate-45" />
                  Flying...
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div 
              className={`relative w-full aspect-video rounded-lg bg-gradient-to-br from-sky-900 via-sky-700 to-sky-500 dark:from-sky-950 dark:via-sky-900 dark:to-sky-800 overflow-hidden ${
                nearMissWarning ? 'ring-2 ring-yellow-500 ring-offset-2' : ''
              }`}
              data-testid="flight-area"
            >
              <StarBackground speed={currentMultiplier} />
              <CloudBackground speed={currentMultiplier * 0.5} />
              
              <FlightPath
                path={flightPath}
                autoCashoutEnabled={autoCashoutEnabled}
                autoCashoutValue={autoCashoutValue}
                isNearAutoCashout={isNearAutoCashout}
              />

              <ExhaustParticles particles={exhaustParticles} />

              <Plane flightPath={flightPath} isFlying={true} />

              <MultiplierDisplay
                multiplier={currentMultiplier}
                autoCashoutEnabled={autoCashoutEnabled}
                autoCashoutTarget={autoCashoutTarget}
                isNearAutoCashout={isNearAutoCashout}
              />
              
              <NearMissWarningOverlay show={nearMissWarning} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-muted/30 rounded-md text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">Potential Win</span>
                </div>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-potential-win">
                  {potentialWinnings.toLocaleString()}
                </p>
              </div>
              <PlayersCompact 
                players={fakePlayers} 
                currentMultiplier={currentMultiplier}
                gamePhase={gamePhase}
              />
            </div>

            <CashOutButton
              multiplier={currentMultiplier}
              potentialWinnings={potentialWinnings}
              onCashOut={() => handleCashOut()}
            />
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  const won = cashedOutAt !== null;
  const winnings = won ? calculatePotentialWinnings(stake, cashedOutAt) : 0;

  return (
    <motion.div 
      className="w-full max-w-2xl mx-auto space-y-4"
      animate={screenShake ? { x: [-5, 5, -5, 5, 0] } : {}}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="text-xl flex items-center gap-2">
              <Trophy className="h-6 w-6 text-yellow-500" />
              Flight Complete!
            </CardTitle>
            {won ? (
              <Badge className="bg-green-500/20 text-green-600 dark:text-green-400" data-testid="badge-won">
                <Check className="h-3 w-3 mr-1" />
                Cashed Out!
              </Badge>
            ) : (
              <Badge className="bg-red-500/20 text-red-600 dark:text-red-400" data-testid="badge-crashed">
                <XIcon className="h-3 w-3 mr-1" />
                Crashed!
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div 
            className="relative w-full aspect-video rounded-lg bg-gradient-to-br from-sky-900 via-sky-700 to-sky-500 dark:from-sky-950 dark:via-sky-900 dark:to-sky-800 overflow-hidden"
          >
            <StarBackground speed={0.1} />
            
            <AnimatePresence>
              {showExplosion && <ExplosionEffect />}
            </AnimatePresence>

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <motion.p
                  className={`text-6xl font-black ${won ? 'text-green-500' : 'text-red-500'}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  data-testid="text-final-multiplier"
                >
                  {formatMultiplier(crashPoint || 1)}
                </motion.p>
                <p className="text-white/70 mt-2">
                  {won ? `You cashed out at ${formatMultiplier(cashedOutAt)}` : 'The plane crashed!'}
                </p>
              </div>
            </div>
          </div>

          <GameResultStats
            won={won}
            multiplier={cashedOutAt || crashPoint || 1}
            stake={stake}
            winnings={winnings}
          />

          <div className="p-4 bg-muted/30 rounded-md">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Provably Fair</span>
            </div>
            <div className="text-xs text-muted-foreground font-mono break-all">
              Seed: {crashSeed}
            </div>
          </div>

          <FakePlayersList
            players={fakePlayers}
            currentMultiplier={crashPoint || 1}
            gamePhase={gamePhase}
          />

          <div className="flex items-center justify-center gap-3">
            <Button 
              onClick={() => {
                resetGame();
                onPlayAgain?.();
              }} 
              className="flex-1" 
              size="lg"
              data-testid="button-play-again"
            >
              <RotateCcw className="h-5 w-5 mr-2" />
              Play Again
            </Button>
            {onExit && (
              <Button onClick={onExit} variant="outline" size="lg" data-testid="button-exit-game">
                <LogOut className="h-5 w-5 mr-2" />
                Exit
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export { AviatorGame };
export type { AviatorGameProps };
