import type { Chess } from 'chess.js';
import type { PieceType } from '../../types/chess';
import { squareToIndex } from '../board';

export const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

// Piece-square tables written from White's point of view with the top row being
// rank 8 (index 0 = a8). Black mirrors vertically. These are the classic
// "simplified evaluation" tables, scaled to centipawns.
const PST: Record<PieceType, number[]> = {
  p: [
    0, 0, 0, 0, 0, 0, 0, 0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
    5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0,
    5, -5, -10, 0, 0, -10, -5, 5,
    5, 10, 10, -20, -20, 10, 10, 5,
    0, 0, 0, 0, 0, 0, 0, 0,
  ],
  n: [
    -50, -40, -30, -30, -30, -30, -40, -50,
    -40, -20, 0, 0, 0, 0, -20, -40,
    -30, 0, 10, 15, 15, 10, 0, -30,
    -30, 5, 15, 20, 20, 15, 5, -30,
    -30, 0, 15, 20, 20, 15, 0, -30,
    -30, 5, 10, 15, 15, 10, 5, -30,
    -40, -20, 0, 5, 5, 0, -20, -40,
    -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  b: [
    -20, -10, -10, -10, -10, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 10, 10, 5, 0, -10,
    -10, 5, 5, 10, 10, 5, 5, -10,
    -10, 0, 10, 10, 10, 10, 0, -10,
    -10, 10, 10, 10, 10, 10, 10, -10,
    -10, 5, 0, 0, 0, 0, 5, -10,
    -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  r: [
    0, 0, 0, 0, 0, 0, 0, 0,
    5, 10, 10, 10, 10, 10, 10, 5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    0, 0, 0, 5, 5, 0, 0, 0,
  ],
  q: [
    -20, -10, -10, -5, -5, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5,
    -10, 5, 5, 5, 5, 5, 0, -10,
    -10, 0, 5, 0, 0, 0, 0, -10,
    -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  k: [
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20,
    -10, -20, -20, -20, -20, -20, -20, -10,
    20, 20, 0, 0, 0, 0, 20, 20,
    20, 30, 10, 0, 0, 10, 30, 20,
  ],
};

function pawnStructure(files: number[]): number {
  let score = 0;
  for (let file = 0; file < 8; file += 1) {
    const count = files[file];
    if (count > 1) score -= (count - 1) * 12;
    if (count > 0) {
      const left = file > 0 ? files[file - 1] : 0;
      const right = file < 7 ? files[file + 1] : 0;
      if (left === 0 && right === 0) score -= 14;
    }
  }
  return score;
}

/**
 * Static evaluation in centipawns from White's point of view. Positive values
 * favour White. Cheap enough to run at search leaves.
 */
export function evaluatePosition(chess: Chess): number {
  const board = chess.board();
  let score = 0;
  const pawnFiles = { w: new Array<number>(8).fill(0), b: new Array<number>(8).fill(0) };
  const bishops = { w: 0, b: 0 };

  for (const row of board) {
    for (const cell of row) {
      if (!cell) continue;
      const index = squareToIndex(cell.square);
      if (index < 0) continue;
      const tableIndex = cell.color === 'w' ? index : 63 - index;
      const value = PIECE_VALUES[cell.type] + PST[cell.type][tableIndex];
      score += cell.color === 'w' ? value : -value;

      if (cell.type === 'p') pawnFiles[cell.color][index % 8] += 1;
      if (cell.type === 'b') bishops[cell.color] += 1;
    }
  }

  if (bishops.w >= 2) score += 30;
  if (bishops.b >= 2) score -= 30;
  score += pawnStructure(pawnFiles.w);
  score -= pawnStructure(pawnFiles.b);

  return score;
}

/** Evaluation from the perspective of the side that is about to move. */
export function evaluateForSideToMove(chess: Chess): number {
  const score = evaluatePosition(chess);
  return chess.turn() === 'w' ? score : -score;
}
