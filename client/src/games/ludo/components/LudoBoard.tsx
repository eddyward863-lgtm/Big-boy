import { motion } from 'framer-motion';
import { BOARD_SIZE, SAFE_ZONES } from '../constants';
import { getPlayerPath, getAIPath } from '../engine/paths';

interface LudoBoardProps {
  screenShake: boolean;
  children?: React.ReactNode;
}

const CELL_SIZE = 100 / BOARD_SIZE;

function StarIcon({ size = 12 }: { size?: number }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="currentColor"
      className="drop-shadow-sm"
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

function SafeZoneCell({ x, y }: { x: number; y: number }) {
  return (
    <motion.div
      className="absolute flex items-center justify-center pointer-events-none"
      style={{
        left: `${x * CELL_SIZE}%`,
        top: `${y * CELL_SIZE}%`,
        width: `${CELL_SIZE}%`,
        height: `${CELL_SIZE}%`,
      }}
      data-testid={`safe-zone-${x}-${y}`}
    >
      <motion.div
        className="text-white/70"
        animate={{
          opacity: [0.5, 1, 0.5],
          scale: [0.9, 1.1, 0.9],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <StarIcon size={14} />
      </motion.div>
      <motion.div
        className="absolute inset-0 rounded-sm"
        animate={{
          boxShadow: [
            'inset 0 0 0 0 rgba(255, 215, 0, 0)',
            'inset 0 0 8px 2px rgba(255, 215, 0, 0.4)',
            'inset 0 0 0 0 rgba(255, 215, 0, 0)',
          ],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </motion.div>
  );
}

function QuadrantHome({ 
  color, 
  x, 
  y, 
  positions 
}: { 
  color: 'red' | 'blue' | 'green' | 'yellow';
  x: number;
  y: number;
  positions: { x: number; y: number }[];
}) {
  const colorConfig = {
    red: {
      bg: 'from-red-600 via-red-500 to-red-700',
      inner: 'from-red-400 to-red-600',
      border: 'border-red-800',
      circle: 'from-red-300 via-red-400 to-red-500',
    },
    blue: {
      bg: 'from-blue-600 via-blue-500 to-blue-700',
      inner: 'from-blue-400 to-blue-600',
      border: 'border-blue-800',
      circle: 'from-blue-300 via-blue-400 to-blue-500',
    },
    green: {
      bg: 'from-green-600 via-green-500 to-green-700',
      inner: 'from-green-400 to-green-600',
      border: 'border-green-800',
      circle: 'from-green-300 via-green-400 to-green-500',
    },
    yellow: {
      bg: 'from-yellow-500 via-yellow-400 to-yellow-600',
      inner: 'from-yellow-300 to-yellow-500',
      border: 'border-yellow-700',
      circle: 'from-yellow-200 via-yellow-300 to-yellow-400',
    },
  };

  const cfg = colorConfig[color];

  return (
    <div
      className={`absolute bg-gradient-to-br ${cfg.bg} rounded-lg shadow-lg`}
      style={{
        left: `${x * CELL_SIZE}%`,
        top: `${y * CELL_SIZE}%`,
        width: `${6 * CELL_SIZE}%`,
        height: `${6 * CELL_SIZE}%`,
      }}
      data-testid={`quadrant-${color}`}
    >
      <div 
        className={`absolute bg-gradient-to-br ${cfg.inner} rounded-md shadow-inner border-2 ${cfg.border}`}
        style={{
          left: '10%',
          top: '10%',
          width: '80%',
          height: '80%',
        }}
      >
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-1 p-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`rounded-full bg-gradient-to-br ${cfg.circle} shadow-md border border-white/30`}
              style={{
                boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.3), 0 2px 4px rgba(0,0,0,0.2)',
              }}
              data-testid={`home-spot-${color}-${i}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CenterHome() {
  return (
    <div
      className="absolute"
      style={{
        left: `${6 * CELL_SIZE}%`,
        top: `${6 * CELL_SIZE}%`,
        width: `${3 * CELL_SIZE}%`,
        height: `${3 * CELL_SIZE}%`,
      }}
      data-testid="center-home"
    >
      <div 
        className="absolute inset-0 overflow-hidden"
        style={{
          background: `
            conic-gradient(
              from 0deg,
              #ef4444 0deg 90deg,
              #22c55e 90deg 180deg,
              #eab308 180deg 270deg,
              #3b82f6 270deg 360deg
            )
          `,
        }}
      >
        <div 
          className="absolute inset-[15%] rounded-full shadow-lg"
          style={{
            background: `
              radial-gradient(circle at 30% 30%,
                rgba(255, 215, 0, 0.8) 0%,
                rgba(218, 165, 32, 0.9) 40%,
                rgba(184, 134, 11, 1) 70%,
                rgba(139, 90, 43, 1) 100%
              )
            `,
            boxShadow: `
              inset 0 2px 10px rgba(255, 255, 255, 0.5),
              inset 0 -2px 10px rgba(0, 0, 0, 0.3),
              0 4px 15px rgba(0, 0, 0, 0.4)
            `,
          }}
        >
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4) 0%, transparent 60%)',
            }}
            animate={{
              opacity: [0.6, 0.9, 0.6],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </div>
      </div>
    </div>
  );
}

function HomeStretch({ player, cells }: { player: 'player' | 'ai'; cells: { x: number; y: number }[] }) {
  const color = player === 'player' ? 'red' : 'blue';
  const gradient = player === 'player' 
    ? 'from-red-400 via-red-500 to-red-600'
    : 'from-blue-400 via-blue-500 to-blue-600';

  return (
    <>
      {cells.map((cell, idx) => (
        <div
          key={`stretch-${player}-${idx}`}
          className={`absolute bg-gradient-to-br ${gradient} shadow-inner`}
          style={{
            left: `${cell.x * CELL_SIZE}%`,
            top: `${cell.y * CELL_SIZE}%`,
            width: `${CELL_SIZE}%`,
            height: `${CELL_SIZE}%`,
          }}
          data-testid={`home-stretch-${player}-${idx}`}
        >
          <div 
            className="absolute inset-0.5 rounded-sm opacity-30"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.4) 0%, transparent 50%)',
            }}
          />
        </div>
      ))}
    </>
  );
}

function PathCell({ x, y, isSafe }: { x: number; y: number; isSafe: boolean }) {
  return (
    <div
      className="absolute bg-amber-50 dark:bg-amber-100 border border-amber-300/50"
      style={{
        left: `${x * CELL_SIZE}%`,
        top: `${y * CELL_SIZE}%`,
        width: `${CELL_SIZE}%`,
        height: `${CELL_SIZE}%`,
        boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
      }}
      data-testid={`path-cell-${x}-${y}`}
    >
      {isSafe && (
        <motion.div
          className="absolute inset-0 bg-yellow-200/30"
          animate={{
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </div>
  );
}

export function LudoBoard({ screenShake, children }: LudoBoardProps) {
  const PLAYER_PATH = getPlayerPath();
  const AI_PATH = getAIPath();

  const playerHomeStretch = [
    { x: 7, y: 13 }, { x: 7, y: 12 }, { x: 7, y: 11 }, 
    { x: 7, y: 10 }, { x: 7, y: 9 }, { x: 7, y: 8 },
  ];
  
  const aiHomeStretch = [
    { x: 7, y: 1 }, { x: 7, y: 2 }, { x: 7, y: 3 },
    { x: 7, y: 4 }, { x: 7, y: 5 }, { x: 7, y: 6 },
  ];

  const greenHomeStretch = [
    { x: 1, y: 7 }, { x: 2, y: 7 }, { x: 3, y: 7 },
    { x: 4, y: 7 }, { x: 5, y: 7 }, { x: 6, y: 7 },
  ];

  const yellowHomeStretch = [
    { x: 13, y: 7 }, { x: 12, y: 7 }, { x: 11, y: 7 },
    { x: 10, y: 7 }, { x: 9, y: 7 }, { x: 8, y: 7 },
  ];

  const isHomeStretchCell = (x: number, y: number): boolean => {
    return [...playerHomeStretch, ...aiHomeStretch, ...greenHomeStretch, ...yellowHomeStretch]
      .some(cell => cell.x === x && cell.y === y);
  };

  const isSafeZone = (x: number, y: number): boolean => {
    const pathIndex = PLAYER_PATH.findIndex(p => p.x === x && p.y === y);
    return pathIndex !== -1 && SAFE_ZONES.includes(pathIndex);
  };

  const isOnPath = (x: number, y: number): boolean => {
    return PLAYER_PATH.some(p => p.x === x && p.y === y) || 
           AI_PATH.some(p => p.x === x && p.y === y);
  };

  const isQuadrant = (x: number, y: number): boolean => {
    return (x >= 0 && x <= 5 && y >= 0 && y <= 5) ||
           (x >= 9 && x <= 14 && y >= 0 && y <= 5) ||
           (x >= 0 && x <= 5 && y >= 9 && y <= 14) ||
           (x >= 9 && x <= 14 && y >= 9 && y <= 14);
  };

  const isCenter = (x: number, y: number): boolean => {
    return x >= 6 && x <= 8 && y >= 6 && y <= 8;
  };

  const pathCells: { x: number; y: number; isSafe: boolean }[] = [];
  const safeZoneCells: { x: number; y: number }[] = [];

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      if (isQuadrant(x, y) || isCenter(x, y) || isHomeStretchCell(x, y)) continue;
      
      if (isOnPath(x, y)) {
        const safe = isSafeZone(x, y);
        pathCells.push({ x, y, isSafe: safe });
        if (safe) {
          safeZoneCells.push({ x, y });
        }
      }
    }
  }

  return (
    <motion.div
      className="relative w-full select-none"
      style={{
        aspectRatio: '1 / 1',
        perspective: '1000px',
      }}
      animate={screenShake ? { 
        x: [-4, 4, -4, 4, 0], 
        y: [-2, 2, -2, 2, 0] 
      } : {}}
      transition={{ duration: 0.3 }}
      data-testid="ludo-board"
    >
      <motion.div
        className="relative w-full h-full rounded-xl overflow-hidden"
        style={{
          transform: 'rotateX(2deg)',
          transformStyle: 'preserve-3d',
          background: `
            linear-gradient(135deg, 
              #8B4513 0%,
              #A0522D 15%,
              #8B4513 30%,
              #CD853F 50%,
              #8B4513 70%,
              #A0522D 85%,
              #8B4513 100%
            )
          `,
          boxShadow: `
            0 0 0 4px linear-gradient(135deg, #FFD700, #DAA520, #FFD700),
            0 8px 30px rgba(0, 0, 0, 0.4),
            inset 0 2px 4px rgba(255, 255, 255, 0.1)
          `,
        }}
      >
        <div
          className="absolute inset-0 rounded-xl"
          style={{
            border: '4px solid',
            borderImage: 'linear-gradient(135deg, #FFD700 0%, #DAA520 25%, #FFD700 50%, #B8860B 75%, #FFD700 100%) 1',
            boxShadow: `
              inset 0 0 20px rgba(0, 0, 0, 0.3),
              inset 0 0 60px rgba(139, 69, 19, 0.4)
            `,
          }}
        />

        <div 
          className="absolute inset-1 rounded-lg overflow-hidden"
          style={{
            background: `
              repeating-linear-gradient(
                90deg,
                rgba(139, 69, 19, 0.1) 0px,
                rgba(139, 69, 19, 0.05) 2px,
                transparent 2px,
                transparent 8px
              ),
              repeating-linear-gradient(
                0deg,
                rgba(139, 69, 19, 0.08) 0px,
                rgba(139, 69, 19, 0.04) 1px,
                transparent 1px,
                transparent 6px
              ),
              linear-gradient(135deg,
                rgba(205, 133, 63, 0.2) 0%,
                transparent 50%,
                rgba(139, 69, 19, 0.2) 100%
              )
            `,
          }}
        />

        <QuadrantHome color="green" x={0} y={0} positions={[]} />
        <QuadrantHome color="blue" x={9} y={0} positions={[]} />
        <QuadrantHome color="red" x={0} y={9} positions={[]} />
        <QuadrantHome color="yellow" x={9} y={9} positions={[]} />

        {pathCells.map((cell) => (
          <PathCell key={`${cell.x}-${cell.y}`} {...cell} />
        ))}

        <HomeStretch player="player" cells={playerHomeStretch} />
        <HomeStretch player="ai" cells={aiHomeStretch} />

        {greenHomeStretch.map((cell, idx) => (
          <div
            key={`green-stretch-${idx}`}
            className="absolute bg-gradient-to-r from-green-400 via-green-500 to-green-600 shadow-inner"
            style={{
              left: `${cell.x * CELL_SIZE}%`,
              top: `${cell.y * CELL_SIZE}%`,
              width: `${CELL_SIZE}%`,
              height: `${CELL_SIZE}%`,
            }}
            data-testid={`home-stretch-green-${idx}`}
          />
        ))}

        {yellowHomeStretch.map((cell, idx) => (
          <div
            key={`yellow-stretch-${idx}`}
            className="absolute bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 shadow-inner"
            style={{
              left: `${cell.x * CELL_SIZE}%`,
              top: `${cell.y * CELL_SIZE}%`,
              width: `${CELL_SIZE}%`,
              height: `${CELL_SIZE}%`,
            }}
            data-testid={`home-stretch-yellow-${idx}`}
          />
        ))}

        <CenterHome />

        {safeZoneCells.map((cell) => (
          <SafeZoneCell key={`safe-${cell.x}-${cell.y}`} x={cell.x} y={cell.y} />
        ))}

        {children}
      </motion.div>
    </motion.div>
  );
}
