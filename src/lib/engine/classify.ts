import { Chess } from 'chess.js';
import type { Color, StandardHistoryEntry } from '../../types/chess';
import type {
  MoveQuality,
  MoveReview,
  PositionAnalysis,
  PromotionPiece,
} from '../../types/review';
import { PIECE_VALUES } from './evaluate';
import { MATE_SCORE } from './search';

const BRILLIANT_MIN_SCORE = 80;
const GREAT_GAP = 150;
const SACRIFICE_THRESHOLD = 150;

const LOSS_THRESHOLDS: Array<{ max: number; quality: MoveQuality }> = [
  { max: 20, quality: 'excellent' },
  { max: 50, quality: 'good' },
  { max: 100, quality: 'inaccuracy' },
  { max: 250, quality: 'mistake' },
];

/** Extracts a promotion piece from SAN, e.g. "e8=Q+" -> "q". */
export function parsePromotion(san: string): PromotionPiece | undefined {
  const withEquals = san.match(/=([nbrq])/i);
  if (withEquals) return withEquals[1].toLowerCase() as PromotionPiece;
  const bare = san.match(/[1-8]([nbrq])[+#]?$/i);
  if (bare) return bare[1].toLowerCase() as PromotionPiece;
  return undefined;
}

function netMaterial(chess: Chess, color: Color): number {
  let net = 0;
  for (const row of chess.board()) {
    for (const cell of row) {
      if (!cell || cell.type === 'k') continue;
      const value = PIECE_VALUES[cell.type];
      net += cell.color === color ? value : -value;
    }
  }
  return net;
}

function isSacrifice(entry: StandardHistoryEntry, beforeFen: string): boolean {
  const chess = new Chess(beforeFen);
  const before = netMaterial(chess, entry.color);
  try {
    chess.move({
      from: entry.from,
      to: entry.to,
      promotion: parsePromotion(entry.san),
    });
  } catch {
    return false;
  }
  const after = netMaterial(chess, entry.color);
  return before - after >= SACRIFICE_THRESHOLD;
}

function qualityFromLoss(cpLoss: number): MoveQuality {
  for (const { max, quality } of LOSS_THRESHOLDS) {
    if (cpLoss <= max) return quality;
  }
  return 'blunder';
}

export function classifyMove(
  entry: StandardHistoryEntry,
  analysis: PositionAnalysis,
): MoveReview | null {
  if (!analysis.best || analysis.moves.length === 0) return null;

  const promotion = parsePromotion(entry.san);
  const played =
    analysis.moves.find(
      (move) =>
        move.from === entry.from &&
        move.to === entry.to &&
        (move.promotion ?? undefined) === promotion,
    ) ??
    analysis.moves.find(
      (move) => move.from === entry.from && move.to === entry.to,
    );
  if (!played) return null;

  const best = analysis.best;
  const bestScore = best.score;
  const score = played.score;
  const cpLoss = Math.max(0, bestScore - score);
  const isBest = score >= bestScore - 1;

  let quality: MoveQuality;
  if (isBest) {
    const isMateScore = Math.abs(bestScore) >= MATE_SCORE / 2;
    const secondBest = analysis.moves
      .filter((move) => move !== best)
      .reduce((max, move) => Math.max(max, move.score), -Infinity);
    const onlyGoodMove =
      !isMateScore &&
      Number.isFinite(secondBest) &&
      bestScore - secondBest >= GREAT_GAP;
    const brilliant =
      !isMateScore &&
      score >= BRILLIANT_MIN_SCORE &&
      isSacrifice(entry, analysis.fen);
    const great = !brilliant && onlyGoodMove;
    quality = brilliant ? 'brilliant' : great ? 'great' : 'best';
  } else {
    quality = qualityFromLoss(cpLoss);
  }

  return {
    ply: entry.ply,
    quality,
    cpLoss,
    score,
    bestScore,
    bestSan: best.san,
    bestFrom: best.from,
    bestTo: best.to,
    playedSan: entry.san,
  };
}
