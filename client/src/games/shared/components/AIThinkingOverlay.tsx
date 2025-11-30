import { motion, AnimatePresence } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';

export interface AIThinkingOverlayProps {
  aiName: string;
  aiAvatar?: string;
  progress?: number;
  isVisible: boolean;
  message?: string;
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1" data-testid="thinking-dots">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className="w-2 h-2 rounded-full"
          style={{
            background: 'linear-gradient(135deg, #F97316, #FFD700)',
          }}
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: index * 0.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

function AnimatedSpinner() {
  return (
    <motion.div
      className="relative w-10 h-10"
      data-testid="thinking-spinner"
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          border: '3px solid rgba(255, 255, 255, 0.1)',
        }}
      />

      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          border: '3px solid transparent',
          borderTopColor: '#F97316',
          borderRightColor: '#FFD700',
        }}
        animate={{ rotate: 360 }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      <motion.div
        className="absolute inset-1 rounded-full"
        style={{
          border: '2px solid transparent',
          borderTopColor: 'rgba(255, 215, 0, 0.5)',
        }}
        animate={{ rotate: -360 }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear',
        }}
      />
    </motion.div>
  );
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function AIThinkingOverlay({
  aiName,
  aiAvatar,
  progress,
  isVisible,
  message = 'AI is thinking',
}: AIThinkingOverlayProps) {
  const showProgress = typeof progress === 'number' && progress >= 0 && progress <= 1;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          data-testid="ai-thinking-overlay"
        >
          <motion.div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(circle at center, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.2) 100%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            data-testid="ai-thinking-backdrop"
          />

          <motion.div
            className="relative flex flex-col items-center gap-4 px-8 py-6 rounded-2xl max-w-sm mx-4"
            style={{
              background: 'rgba(20, 20, 30, 0.8)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: `
                0 8px 32px rgba(0, 0, 0, 0.4),
                0 0 60px rgba(249, 115, 22, 0.1),
                inset 0 1px 0 rgba(255, 255, 255, 0.05)
              `,
            }}
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            data-testid="ai-thinking-card"
          >
            <div className="flex items-center gap-4">
              <motion.div
                className="relative"
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <motion.div
                  className="absolute -inset-1 rounded-full"
                  style={{
                    background: 'conic-gradient(from 0deg, #F97316, #FFD700, #F97316)',
                    filter: 'blur(4px)',
                  }}
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
                
                <div
                  className="relative rounded-full p-0.5"
                  style={{
                    background: 'linear-gradient(135deg, #F97316, #FFD700)',
                  }}
                >
                  <Avatar
                    className="w-14 h-14"
                    style={{
                      background: 'linear-gradient(135deg, #1a1a2e 0%, #2d2d44 100%)',
                    }}
                    data-testid="ai-avatar"
                  >
                    <AvatarImage src={aiAvatar} alt={aiName} className="object-cover" />
                    <AvatarFallback
                      className="text-white font-bold text-lg"
                      style={{
                        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.3), #1a1a2e)',
                      }}
                    >
                      {getInitials(aiName)}
                    </AvatarFallback>
                  </Avatar>
                </div>

                <motion.div
                  className="absolute -inset-3 rounded-full pointer-events-none"
                  style={{
                    border: '2px solid rgba(249, 115, 22, 0.3)',
                  }}
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 0, 0.5],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                />
              </motion.div>

              <div className="flex flex-col gap-1">
                <p
                  className="text-base font-semibold text-white"
                  style={{
                    textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
                  }}
                  data-testid="ai-name"
                >
                  {aiName}
                </p>
                <div className="flex items-center gap-2">
                  <span
                    className="text-sm text-white/70"
                    data-testid="ai-thinking-message"
                  >
                    {message}
                  </span>
                  <ThinkingDots />
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <AnimatedSpinner />
            </div>

            {showProgress && (
              <motion.div
                className="w-full"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ delay: 0.2 }}
                data-testid="ai-thinking-progress-container"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-white/50 uppercase tracking-wider">
                    Calculating
                  </span>
                  <span className="text-xs font-medium text-white/70">
                    {Math.round(progress * 100)}%
                  </span>
                </div>
                <div
                  className="relative h-2 rounded-full overflow-hidden"
                  style={{
                    background: 'rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{
                      background: 'linear-gradient(90deg, #F97316, #FFD700)',
                      boxShadow: '0 0 10px rgba(249, 115, 22, 0.5)',
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${progress * 100}%` }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    data-testid="ai-thinking-progress-bar"
                  />

                  <motion.div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                    }}
                    animate={{
                      x: ['-100%', '100%'],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                </div>
              </motion.div>
            )}

            <motion.p
              className="text-xs text-white/40 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              data-testid="ai-thinking-hint"
            >
              Please wait while the AI analyzes the game
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
