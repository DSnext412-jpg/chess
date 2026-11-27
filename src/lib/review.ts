import { Chess } from 'chess.js';
import type {
  Board,
  CapturedPieces,
  Color,
  GameSnapshot,
  PieceType,
  StandardHistoryEntry,
} from '../types/chess';
import type { MoveQuality, MoveReview } from '../types/review';
import { findKing } from './board';
import { parsePromotion } from './engine/classify';

export function buildFens(entries: StandardHistoryEntry[]): string[] {
  const chess = new Chess();
  const fens = [chess.fen()];
  for (const entry of entries) {
    try {
      chess.move({
        from: entry.from,
        to: entry.to,
        promotion: parsePromotion(entry.san),
      });
    } catch {
      try {
        chess.move(entry.san.replace(/[+#]/g, ''));
      } catch {
        break;
      }
    }
    fens.push(chess.fen());
  }
  return fens;
}

export interface EvalPoint {
  ply: number;
  /** Centipawns from White's point of view. */
  value: number;
  quality?: MoveQuality;
}

const EVAL_CLAMP = 900;

export function evaluationSeries(
  reviews: Map<number, MoveReview>,
): EvalPoint[] {
  const points: EvalPoint[] = [{ ply: 0, value: 0 }];
  const sorted = [...reviews.values()].sort((a, b) => a.ply - b.ply);
  for (const review of sorted) {
    const whiteScore = review.ply % 2 === 1 ? review.score : -review.score;
    points.push({
      ply: review.ply,
      value: Math.max(-EVAL_CLAMP, Math.min(EVAL_CLAMP, whiteScore)),
      quality: review.quality,
    });
  }
  return points;
}

function moveAccuracy(cpLoss: number): number {
  return 100 / (1 + Math.max(0, cpLoss) / 150);
}

export interface AccuracySummary {
  white: number;
  black: number;
  overall: number;
  counted: number;
}

export function accuracySummary(
  reviews: Map<number, MoveReview>,
): AccuracySummary {
  let whiteTotal = 0;
  let whiteCount = 0;
  let blackTotal = 0;
  let blackCount = 0;
  for (const review of reviews.values()) {
    const accuracy = moveAccuracy(review.cpLoss);
    if (review.ply % 2 === 1) {
      whiteTotal += accuracy;
      whiteCount += 1;
    } else {
      blackTotal += accuracy;
      blackCount += 1;
    }
  }
  const white = whiteCount ? whiteTotal / whiteCount : 0;
  const black = blackCount ? blackTotal / blackCount : 0;
  const overall =
    whiteCount + blackCount
      ? (whiteTotal + blackTotal) / (whiteCount + blackCount)
      : 0;
  return { white, black, overall, counted: whiteCount + blackCount };
}

export function moverColor(ply: number): Color {
  return ply % 2 === 1 ? 'w' : 'b';
}

function boardFromChess(chess: Chess): Board {
  const rows = chess.board();
  const board: Board = [];
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const cell = rows[rank][file];
      board.push(
        cell
          ? {
              id: `${cell.color}${cell.type}-${cell.square}`,
              type: cell.type as PieceType,
              color: cell.color as Color,
            }
          : null,
      );
    }
  }
  return board;
}

/**
 * Rebuilds the board exactly as it looked after `ply` moves. Used by the
 * review/replay controls. Only standard games can be rewound move by move.
 */
export function snapshotAtPly(snapshot: GameSnapshot, ply: number): GameSnapshot {
  if (snapshot.mode !== 'standard') return snapshot;
  const total = snapshot.history.length;
  const target = Math.max(0, Math.min(ply, total));
  if (target === total) return snapshot;

  const chess = new Chess();
  const captured: CapturedPieces = { w: [], b: [] };

  for (let index = 0; index < target; index += 1) {
    const entry = snapshot.history[index];
    if (entry.kind !== 'standard') continue;
    try {
      const move = chess.move({
        from: entry.from,
        to: entry.to,
        promotion: parsePromotion(entry.san),
      });
      if (move.captured) {
        const capturedColor: Color = entry.color === 'w' ? 'b' : 'w';
        captured[capturedColor].push(move.captured as PieceType);
      }
    } catch {
      break;
    }
  }

  const board = boardFromChess(chess);
  const last = target > 0 ? snapshot.history[target - 1] : null;
  const check = chess.isCheck();

  return {
    seq: target,
    mode: 'standard',
    board,
    fen: chess.fen(),
    turn: chess.turn(),
    history: snapshot.history.slice(0, target),
    captured,
    lastMove: last ? { from: last.from, to: last.to } : null,
    check,
    checkSquare: check ? findKing(board, chess.turn()) : null,
    result: null,
  };
}
