import { Chess, type Move, type Square } from 'chess.js';
import type {
  AnalyzedMove,
  PositionAnalysis,
  PromotionPiece,
} from '../../types/review';
import { PIECE_VALUES, evaluateForSideToMove } from './evaluate';

export const MATE_SCORE = 100000;
export const DEFAULT_DEPTH = 2;

function terminalScore(chess: Chess): number {
  if (chess.isCheckmate()) return -MATE_SCORE;
  return 0;
}

function orderValue(move: Move): number {
  const capture = move.captured ? PIECE_VALUES[move.captured] : 0;
  const promotion = move.promotion ? PIECE_VALUES[move.promotion] : 0;
  return capture * 10 + promotion;
}

function orderMoves(moves: Move[]): Move[] {
  return moves.slice().sort((a, b) => orderValue(b) - orderValue(a));
}

function makeMove(chess: Chess, move: Move): void {
  chess.move({
    from: move.from,
    to: move.to,
    promotion: move.promotion,
  });
}

function negamax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
): number {
  if (chess.isGameOver()) return terminalScore(chess);
  if (depth <= 0) return evaluateForSideToMove(chess);

  const moves = orderMoves(chess.moves({ verbose: true }));
  let best = -Infinity;
  for (const move of moves) {
    makeMove(chess, move);
    const score = -negamax(chess, depth - 1, -beta, -alpha);
    chess.undo();
    if (score > best) best = score;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

function toAnalyzedMove(move: Move, score: number): AnalyzedMove {
  return {
    from: move.from,
    to: move.to,
    promotion: (move.promotion as PromotionPiece | undefined) ?? undefined,
    san: move.san,
    score,
  };
}

/**
 * Searches every legal root move to a fixed depth and returns their scores,
 * sorted best-first. Scores are from the perspective of the side to move.
 */
export function analyzePosition(
  fen: string,
  depth: number = DEFAULT_DEPTH,
): PositionAnalysis {
  const chess = new Chess(fen);
  const rootMoves = chess.moves({ verbose: true });
  if (rootMoves.length === 0) {
    return { fen, depth, best: null, moves: [] };
  }

  const analyzed: AnalyzedMove[] = [];
  for (const move of orderMoves(rootMoves)) {
    makeMove(chess, move);
    const score =
      depth <= 1
        ? -evaluateForSideToMove(chess)
        : -negamax(chess, depth - 1, -Infinity, Infinity);
    chess.undo();
    analyzed.push(toAnalyzedMove(move, score));
  }

  analyzed.sort((a, b) => b.score - a.score);
  return { fen, depth, best: analyzed[0] ?? null, moves: analyzed };
}

/** Convenience wrapper: the engine's preferred move for a position. */
export function bestMove(
  fen: string,
  depth: number = DEFAULT_DEPTH,
): { from: Square; to: Square; promotion?: PromotionPiece; san: string } | null {
  const analysis = analyzePosition(fen, depth);
  if (!analysis.best) return null;
  return {
    from: analysis.best.from as Square,
    to: analysis.best.to as Square,
    promotion: analysis.best.promotion,
    san: analysis.best.san,
  };
}
