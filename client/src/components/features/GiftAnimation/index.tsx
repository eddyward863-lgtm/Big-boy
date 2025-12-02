import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Sparkles, Star, Heart, Crown, PartyPopper, Coins } from "lucide-react";
import { GIFT_TIER_ANIMATION } from "@shared/schema";

interface GiftAnimationProps {
  giftName: string;
  giftTier: "small" | "medium" | "large" | "ultimate";
  senderName: string;
  tokenAmount: number;
  isAnonymous?: boolean;
  onComplete?: () => void;
}

const TIER_COLORS = {
  small: ["from-green-400", "to-blue-500"],
  medium: ["from-blue-400", "to-purple-500"],
  large: ["from-yellow-400", "to-orange-500"],
  ultimate: ["from-purple-500", "via-pink-500", "to-yellow-500"],
};

const TIER_ICONS = {
  small: Sparkles,
  medium: Star,
  large: Gift,
  ultimate: Crown,
};

export function GiftAnimation({
  giftName,
  giftTier,
  senderName,
  tokenAmount,
  isAnonymous = false,
  onComplete,
}: GiftAnimationProps) {
  const [isVisible, setIsVisible] = useState(true);
  const duration = GIFT_TIER_ANIMATION[giftTier].duration;
  const Icon = TIER_ICONS[giftTier];
  const colors = TIER_COLORS[giftTier];

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  const isFullscreen = giftTier === "large" || giftTier === "ultimate";

  if (isFullscreen) {
    return (
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => {
              setIsVisible(false);
              onComplete?.();
            }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ 
                scale: [0, 1.2, 1],
                rotate: 0,
              }}
              transition={{ 
                duration: 0.8,
                times: [0, 0.6, 1],
                ease: "easeOut"
              }}
              className="relative"
            >
              {giftTier === "ultimate" && (
                <motion.div
                  className="absolute inset-0"
                  animate={{
                    rotate: 360,
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                      style={{
                        top: "50%",
                        left: "50%",
                        transform: `rotate(${i * 30}deg) translateY(-100px)`,
                      }}
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [1, 0.5, 1],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </motion.div>
              )}

              <motion.div
                className={`w-40 h-40 rounded-full bg-gradient-to-br ${colors.join(" ")} flex items-center justify-center shadow-2xl`}
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(255, 215, 0, 0.5)",
                    "0 0 60px rgba(255, 215, 0, 0.8)",
                    "0 0 20px rgba(255, 215, 0, 0.5)",
                  ],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                }}
              >
                <Icon className="w-20 h-20 text-white drop-shadow-lg" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute -bottom-24 left-1/2 -translate-x-1/2 text-center whitespace-nowrap"
              >
                <h3 className="text-2xl font-bold text-white drop-shadow-lg">{giftName}</h3>
                <p className="text-white/80 mt-1">
                  from {isAnonymous ? "Anonymous" : senderName}
                </p>
                <motion.div 
                  className="flex items-center justify-center gap-2 mt-2"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <Coins className="w-5 h-5 text-yellow-400" />
                  <span className="text-xl font-bold text-yellow-400">
                    +{tokenAmount.toLocaleString()}
                  </span>
                </motion.div>
              </motion.div>
            </motion.div>

            {giftTier === "ultimate" && (
              <>
                {[...Array(50)].map((_, i) => (
                  <motion.div
                    key={`confetti-${i}`}
                    className={`absolute w-3 h-3 ${
                      i % 5 === 0 ? "bg-yellow-400" :
                      i % 5 === 1 ? "bg-pink-500" :
                      i % 5 === 2 ? "bg-purple-500" :
                      i % 5 === 3 ? "bg-blue-500" :
                      "bg-green-500"
                    }`}
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: "-20px",
                      borderRadius: i % 2 === 0 ? "50%" : "0",
                    }}
                    animate={{
                      y: window.innerHeight + 50,
                      rotate: Math.random() * 720 - 360,
                      opacity: [1, 1, 0],
                    }}
                    transition={{
                      duration: 3 + Math.random() * 2,
                      delay: Math.random() * 0.5,
                      ease: "easeIn",
                    }}
                  />
                ))}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: 100, y: 50 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 100 }}
          className="fixed bottom-24 right-4 z-[9998] max-w-xs"
        >
          <motion.div
            className={`flex items-center gap-3 p-4 rounded-lg bg-gradient-to-r ${colors.join(" ")} shadow-lg`}
            animate={{
              scale: [1, 1.02, 1],
            }}
            transition={{
              duration: 0.5,
              repeat: 3,
            }}
          >
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <Icon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 text-white">
              <p className="font-semibold">{giftName}</p>
              <p className="text-sm opacity-90">
                from {isAnonymous ? "Anonymous" : senderName}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <Coins className="w-4 h-4" />
                <span className="font-bold">+{tokenAmount.toLocaleString()}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function GiftAnimationQueue() {
  const [queue, setQueue] = useState<Array<{
    id: string;
    giftName: string;
    giftTier: "small" | "medium" | "large" | "ultimate";
    senderName: string;
    tokenAmount: number;
    isAnonymous: boolean;
  }>>([]);

  const [current, setCurrent] = useState<typeof queue[number] | null>(null);

  useEffect(() => {
    const handleNewGift = (event: CustomEvent) => {
      setQueue(prev => [...prev, { ...event.detail, id: crypto.randomUUID() }]);
    };

    window.addEventListener("gift-received" as any, handleNewGift);
    return () => window.removeEventListener("gift-received" as any, handleNewGift);
  }, []);

  useEffect(() => {
    if (!current && queue.length > 0) {
      setCurrent(queue[0]);
      setQueue(prev => prev.slice(1));
    }
  }, [current, queue]);

  if (!current) return null;

  return (
    <GiftAnimation
      key={current.id}
      giftName={current.giftName}
      giftTier={current.giftTier}
      senderName={current.senderName}
      tokenAmount={current.tokenAmount}
      isAnonymous={current.isAnonymous}
      onComplete={() => setCurrent(null)}
    />
  );
}

export function triggerGiftAnimation(data: {
  giftName: string;
  giftTier: "small" | "medium" | "large" | "ultimate";
  senderName: string;
  tokenAmount: number;
  isAnonymous?: boolean;
}) {
  window.dispatchEvent(new CustomEvent("gift-received", { detail: data }));
}
