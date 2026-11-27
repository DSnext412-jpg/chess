import type { Square } from 'chess.js';
import type { PromotionPiece } from '../../types/review';
import { analyzePosition } from './search';

export type AiLevel = 'easy' | 'medium' | 'hard';

export interface AiLevelInfo {
  id: AiLevel;
  name: string;
  description: string;
  depth: number;
  window: number;
  randomChance: number;
  randomPool: number;
}

export const AI_LEVELS: Record<AiLevel, AiLevelInfo> = {
  easy: {
    id: 'easy',
    name: 'Casual',
    description: 'Plays quickly and misses tactics.',
    depth: 1,
    window: 130,
    randomChance: 0.35,
    randomPool: 6,
  },
  medium: {
    id: 'medium',
    name: 'Club',
    description: 'Solid moves with the occasional slip.',
    depth: 2,
    window: 55,
    randomChance: 0.08,
    randomPool: 4,
  },
  hard: {
    id: 'hard',
    name: 'Master',
    description: 'Deeper search, punishes mistakes.',
    depth: 3,
    window: 0,
    randomChance: 0,
    randomPool: 1,
  },
};

export const AI_LEVEL_OPTIONS = [
  AI_LEVELS.easy,
  AI_LEVELS.medium,
  AI_LEVELS.hard,
];

export interface AiMove {
  from: Square;
  to: Square;
  promotion?: PromotionPiece;
  san: string;
}

export function chooseAiMove(fen: string, level: AiLevel): AiMove | null {
  const info = AI_LEVELS[level];
  const analysis = analyzePosition(fen, info.depth);
  const best = analysis.best;
  if (!best) return null;

  let pool = analysis.moves.filter(
    (move) => move.score >= best.score - info.window,
  );
  if (Math.random() < info.randomChance) {
    pool = analysis.moves.slice(0, info.randomPool);
  }
  if (pool.length === 0) pool = [best];

  const chosen = pool[Math.floor(Math.random() * pool.length)] ?? best;
  return {
    from: chosen.from as Square,
    to: chosen.to as Square,
    promotion: chosen.promotion,
    san: chosen.san,
  };
}
