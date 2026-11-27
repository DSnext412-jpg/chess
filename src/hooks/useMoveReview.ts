import { useEffect, useMemo, useState } from 'react';
import type {
  GameSnapshot,
  StandardHistoryEntry,
} from '../types/chess';
import type { MoveReview, PositionAnalysis } from '../types/review';
import { analyzePosition, DEFAULT_DEPTH } from '../lib/engine/search';
import { classifyMove } from '../lib/engine/classify';
import { buildFens } from '../lib/review';

const analysisCache = new Map<string, PositionAnalysis>();
const MAX_CACHE_ENTRIES = 400;

function analyzeCached(fen: string, depth: number): PositionAnalysis {
  const key = `${depth}:${fen}`;
  const cached = analysisCache.get(key);
  if (cached) return cached;
  const analysis = analyzePosition(fen, depth);
  if (analysisCache.size >= MAX_CACHE_ENTRIES) analysisCache.clear();
  analysisCache.set(key, analysis);
  return analysis;
}

function yieldToUi(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

export interface MoveReviewState {
  reviews: Map<number, MoveReview>;
  analyzing: boolean;
  progress: number;
}

/**
 * Analyzes a standard-chess game locally and returns a quality label for every
 * move. Work is chunked so the interface stays responsive.
 */
export function useMoveReview(
  snapshot: GameSnapshot,
  enabled: boolean,
): MoveReviewState {
  const entries = useMemo(
    () =>
      snapshot.history.filter(
        (entry): entry is StandardHistoryEntry => entry.kind === 'standard',
      ),
    [snapshot.history],
  );
  const [reviews, setReviews] = useState<Map<number, MoveReview>>(
    () => new Map(),
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const active = enabled && snapshot.mode === 'standard' && entries.length > 0;

  useEffect(() => {
    if (!active) {
      setReviews(new Map());
      setAnalyzing(false);
      setProgress(0);
      return;
    }

    let cancelled = false;
    setAnalyzing(true);
    setProgress(0);

    const run = async () => {
      const fens = buildFens(entries);
      const next = new Map<number, MoveReview>();
      const total = entries.length;

      for (let index = 0; index < entries.length; index += 1) {
        if (cancelled) return;
        const fen = fens[index];
        if (!fen) break;
        const analysis = analyzeCached(fen, DEFAULT_DEPTH);
        const review = classifyMove(entries[index], analysis);
        if (review) next.set(review.ply, review);

        setReviews(new Map(next));
        setProgress(total > 0 ? (index + 1) / total : 0);

        if (index % 3 === 2) await yieldToUi();
      }

      if (!cancelled) {
        setProgress(1);
        setAnalyzing(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [active, entries]);

  return { reviews, analyzing, progress };
}
