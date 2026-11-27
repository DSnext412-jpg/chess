export type MoveQuality =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder';

export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

export interface AnalyzedMove {
  from: string;
  to: string;
  promotion?: PromotionPiece;
  san: string;
  /** Score in centipawns from the perspective of the side that just moved. */
  score: number;
}

export interface PositionAnalysis {
  fen: string;
  depth: number;
  best: AnalyzedMove | null;
  /** Root moves with their scores, sorted best-first. */
  moves: AnalyzedMove[];
}

export interface MoveReview {
  /** Matches `StandardHistoryEntry.ply`. */
  ply: number;
  quality: MoveQuality;
  /** Centipawns lost compared to the engine's best move. */
  cpLoss: number;
  /** Evaluated score of the played move, from the mover's perspective. */
  score: number;
  /** Evaluated score of the engine's best move, from the mover's perspective. */
  bestScore: number;
  bestSan: string | null;
  bestFrom: string | null;
  bestTo: string | null;
  playedSan: string;
}
