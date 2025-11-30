import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Star, Gem, Shield, Award } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export type PlayerRank = 'bronze' | 'silver' | 'gold' | 'diamond' | 'master';
export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

export interface PlayerAvatarProps {
  name: string;
  imageUrl?: string;
  rank?: PlayerRank;
  isActive?: boolean;
  isOnline?: boolean;
  chatMessage?: string;
  size?: AvatarSize;
}

const sizeConfig: Record<AvatarSize, { container: number; avatar: number; badge: number; text: string; ring: number }> = {
  sm: { container: 40, avatar: 32, badge: 14, text: 'text-xs', ring: 2 },
  md: { container: 60, avatar: 48, badge: 18, text: 'text-sm', ring: 3 },
  lg: { container: 80, avatar: 64, badge: 22, text: 'text-base', ring: 4 },
  xl: { container: 100, avatar: 80, badge: 26, text: 'text-lg', ring: 5 },
};

const rankConfig: Record<PlayerRank, { icon: typeof Crown; color: string; gradient: string; glow: string }> = {
  bronze: {
    icon: Shield,
    color: '#CD7F32',
    gradient: 'from-amber-700 via-amber-600 to-amber-800',
    glow: 'rgba(205, 127, 50, 0.6)',
  },
  silver: {
    icon: Star,
    color: '#C0C0C0',
    gradient: 'from-gray-300 via-gray-100 to-gray-400',
    glow: 'rgba(192, 192, 192, 0.6)',
  },
  gold: {
    icon: Crown,
    color: '#FFD700',
    gradient: 'from-yellow-400 via-yellow-200 to-yellow-500',
    glow: 'rgba(255, 215, 0, 0.7)',
  },
  diamond: {
    icon: Gem,
    color: '#B9F2FF',
    gradient: 'from-cyan-200 via-blue-100 to-cyan-300',
    glow: 'rgba(185, 242, 255, 0.8)',
  },
  master: {
    icon: Award,
    color: '#9333EA',
    gradient: 'from-purple-500 via-pink-300 to-purple-600',
    glow: 'rgba(147, 51, 234, 0.8)',
  },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function PlayerAvatar({
  name,
  imageUrl,
  rank = 'bronze',
  isActive = false,
  isOnline = false,
  chatMessage,
  size = 'md',
}: PlayerAvatarProps) {
  const sizeValues = sizeConfig[size];
  const rankValues = rankConfig[rank];
  const RankIcon = rankValues.icon;

  return (
    <div
      className="relative flex flex-col items-center gap-1"
      style={{ width: sizeValues.container + 20 }}
      data-testid={`player-avatar-${name.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <AnimatePresence>
        {chatMessage && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            className="absolute z-20 px-3 py-1.5 rounded-xl text-xs font-medium text-white whitespace-nowrap max-w-[120px] truncate"
            style={{
              bottom: sizeValues.container + 30,
              background: 'rgba(0, 0, 0, 0.75)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            data-testid="chat-bubble"
          >
            {chatMessage}
            <div
              className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-0 h-0"
              style={{
                borderLeft: '6px solid transparent',
                borderRight: '6px solid transparent',
                borderTop: '8px solid rgba(0, 0, 0, 0.75)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        <motion.div
          className="relative rounded-full"
          style={{
            width: sizeValues.container,
            height: sizeValues.container,
            padding: sizeValues.ring,
            background: `linear-gradient(135deg, ${rankValues.color}, #1a1a2e, ${rankValues.color})`,
            boxShadow: isActive
              ? `0 0 20px ${rankValues.glow}, 0 0 40px ${rankValues.glow}, inset 0 0 15px rgba(255, 255, 255, 0.2)`
              : `0 4px 15px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)`,
          }}
          animate={
            isActive
              ? {
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    `0 0 20px ${rankValues.glow}, 0 0 40px ${rankValues.glow}`,
                    `0 0 30px ${rankValues.glow}, 0 0 60px ${rankValues.glow}`,
                    `0 0 20px ${rankValues.glow}, 0 0 40px ${rankValues.glow}`,
                  ],
                }
              : {}
          }
          transition={{
            duration: 1.5,
            repeat: isActive ? Infinity : 0,
            ease: 'easeInOut',
          }}
          data-testid="avatar-ring"
        >
          <div
            className="absolute inset-0 rounded-full opacity-60 pointer-events-none"
            style={{
              background: `conic-gradient(from 0deg, transparent, ${rankValues.color}, transparent, ${rankValues.color}, transparent)`,
              animation: isActive ? 'spin 3s linear infinite' : 'none',
            }}
          />

          <div
            className="relative rounded-full overflow-hidden"
            style={{
              width: sizeValues.avatar,
              height: sizeValues.avatar,
              background: 'linear-gradient(135deg, #1a1a2e 0%, #2d2d44 100%)',
            }}
          >
            <Avatar
              className="w-full h-full"
              style={{
                width: sizeValues.avatar,
                height: sizeValues.avatar,
              }}
            >
              <AvatarImage src={imageUrl} alt={name} className="object-cover" />
              <AvatarFallback
                className="text-white font-bold"
                style={{
                  background: `linear-gradient(135deg, ${rankValues.color}40, #1a1a2e)`,
                  fontSize: sizeValues.avatar * 0.35,
                }}
              >
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>

            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, transparent 50%)',
                borderRadius: '50%',
              }}
            />
          </div>
        </motion.div>

        <motion.div
          className={`absolute -top-1 -right-1 rounded-full flex items-center justify-center bg-gradient-to-br ${rankValues.gradient}`}
          style={{
            width: sizeValues.badge,
            height: sizeValues.badge,
            boxShadow: `0 2px 8px ${rankValues.glow}, inset 0 1px 0 rgba(255, 255, 255, 0.4)`,
            border: '1.5px solid rgba(255, 255, 255, 0.3)',
          }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          data-testid={`rank-badge-${rank}`}
        >
          <RankIcon
            style={{
              width: sizeValues.badge * 0.6,
              height: sizeValues.badge * 0.6,
              color: rank === 'diamond' || rank === 'silver' ? '#1a1a2e' : '#fff',
              filter: 'drop-shadow(0 1px 1px rgba(0, 0, 0, 0.3))',
            }}
          />
        </motion.div>

        {isOnline && (
          <motion.div
            className="absolute -bottom-0.5 -right-0.5 rounded-full"
            style={{
              width: sizeValues.badge * 0.6,
              height: sizeValues.badge * 0.6,
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              border: '2px solid #1a1a2e',
              boxShadow: '0 0 8px rgba(34, 197, 94, 0.6)',
            }}
            animate={{
              scale: [1, 1.2, 1],
              boxShadow: [
                '0 0 8px rgba(34, 197, 94, 0.6)',
                '0 0 16px rgba(34, 197, 94, 0.8)',
                '0 0 8px rgba(34, 197, 94, 0.6)',
              ],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            data-testid="online-indicator"
          />
        )}
      </div>

      <span
        className={`${sizeValues.text} font-semibold text-white text-center truncate max-w-full px-1`}
        style={{
          textShadow: '0 1px 3px rgba(0, 0, 0, 0.5)',
        }}
        data-testid="player-name"
      >
        {name}
      </span>

      <style>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
