import { useCallback, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { GameEngine, type PromotionPiece } from '../lib/gameEngine';
import { recordPuzzleSolved } from '../lib/archive';
import type { GameSnapshot, Square } from '../types/chess';
import type { Puzzle } from '../data/puzzles';

const STORAGE_KEY = 'chess-session:puzzles-solved';

function readSolved(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

function writeSolved(ids: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable */
  }
}

function solutionMove(puzzle: Puzzle) {
  try {
    const chess = new Chess(puzzle.fen);
    const move = chess.move(puzzle.solution);
    return {
      from: move.from as Square,
      to: move.to as Square,
      promotion: move.promotion as PromotionPiece | undefined,
    };
  } catch {
    return null;
  }
}

export type PuzzleStatus = 'idle' | 'playing' | 'solved' | 'wrong';

export function usePuzzle() {
  const engineRef = useRef<GameEngine | null>(null);
  if (!engineRef.current) engineRef.current = new GameEngine();

  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [status, setStatus] = useState<PuzzleStatus>('idle');
  const [attempts, setAttempts] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>(() => readSolved());

  const solution = useMemo(
    () => (puzzle ? solutionMove(puzzle) : null),
    [puzzle],
  );

  const select = useCallback((next: Puzzle) => {
    const engine = engineRef.current!;
    if (!engine.loadFen(next.fen)) {
      setNotice('This puzzle position could not be loaded.');
      return;
    }
    setPuzzle(next);
    setSnapshot(engine.getSnapshot());
    setStatus('playing');
    setAttempts(0);
    setHintVisible(false);
    setNotice(null);
  }, []);

  const move = useCallback(
    (from: Square, to: Square, promotion?: PromotionPiece) => {
      const engine = engineRef.current!;
      if (!puzzle || !solution) return;
      if (status === 'solved') return;
      if (!engine.canMove(from, to, engine.getTurn())) {
        setNotice('That move is not legal.');
        return;
      }
      const promotionMatches =
        !solution.promotion ||
        promotion === solution.promotion ||
        (!promotion && solution.promotion === 'q');
      if (from !== solution.from || to !== solution.to || !promotionMatches) {
        setAttempts((count) => count + 1);
        setStatus('wrong');
        setNotice('Not quite — that is not the winning move. Try again.');
        return;
      }
      const outcome = engine.tryMove(from, to, promotion, engine.getTurn());
      if (!outcome.ok) {
        setNotice(outcome.error);
        return;
      }
      setSnapshot(engine.getSnapshot());
      setStatus('solved');
      setNotice(null);
      recordPuzzleSolved(puzzle.id);
      setSolvedIds((current) => {
        if (current.includes(puzzle.id)) return current;
        const next = [...current, puzzle.id];
        writeSolved(next);
        return next;
      });
    },
    [puzzle, solution, status],
  );

  const retry = useCallback(() => {
    if (!puzzle) return;
    const engine = engineRef.current!;
    engine.loadFen(puzzle.fen);
    setSnapshot(engine.getSnapshot());
    setStatus('playing');
    setNotice(null);
  }, [puzzle]);

  const toggleHint = useCallback(() => {
    setHintVisible((visible) => !visible);
  }, []);

  const back = useCallback(() => {
    setPuzzle(null);
    setSnapshot(null);
    setStatus('idle');
    setNotice(null);
    setHintVisible(false);
    setAttempts(0);
  }, []);

  return {
    puzzle,
    snapshot,
    status,
    attempts,
    hintVisible,
    notice,
    solvedIds,
    solution,
    select,
    move,
    retry,
    toggleHint,
    back,
    clearNotice: () => setNotice(null),
  };
}
