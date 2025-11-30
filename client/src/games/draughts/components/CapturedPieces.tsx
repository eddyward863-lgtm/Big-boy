import type { PieceCounts } from '../types';

interface CapturedPiecesProps {
  counts: PieceCounts;
}

export const CapturedPieces = ({ counts }: CapturedPiecesProps) => {
  return (
    <div className="flex justify-between items-center text-sm" data-testid="captured-pieces">
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-red-400 to-red-600 shadow-sm" />
        <span data-testid="player-piece-count">You: {counts.player}</span>
        {counts.playerKings > 0 && (
          <span className="text-yellow-500 text-xs" data-testid="player-king-count">
            ({counts.playerKings} kings)
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {counts.aiKings > 0 && (
          <span className="text-yellow-500 text-xs" data-testid="ai-king-count">
            ({counts.aiKings} kings)
          </span>
        )}
        <span data-testid="ai-piece-count">AI: {counts.ai}</span>
        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 shadow-sm" />
      </div>
    </div>
  );
};
