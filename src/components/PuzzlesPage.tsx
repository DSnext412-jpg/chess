import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  Puzzle as PuzzleIcon,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { Preferences } from '../hooks/usePreferences';
import { usePuzzle } from '../hooks/usePuzzle';
import { PUZZLES, puzzleSideToMove } from '../data/puzzles';
import { BOARD_THEMES, PIECE_THEMES } from '../lib/themes';
import { Button } from './ui/Button';
import { Logo } from './ui/Logo';
import { ChessBoard } from './ChessBoard';

interface PuzzlesPageProps {
  preferences: Preferences;
  onBack: () => void;
}

const DIFFICULTY_STYLES: Record<string, string> = {
  easy: 'border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-200/80',
  medium: 'border-gold-400/25 bg-gold-400/[0.06] text-gold-200/80',
  hard: 'border-red-400/25 bg-red-400/[0.06] text-red-200/80',
};

export function PuzzlesPage({ preferences, onBack }: PuzzlesPageProps) {
  const puzzle = usePuzzle();
  const boardTheme = BOARD_THEMES[preferences.boardTheme];
  const pieceTheme = PIECE_THEMES[preferences.pieceTheme];
  const solvedCount = puzzle.solvedIds.length;
  const currentIndex = useMemo(
    () => (puzzle.puzzle ? PUZZLES.findIndex((p) => p.id === puzzle.puzzle!.id) : -1),
    [puzzle.puzzle],
  );

  const nextPuzzle = () => {
    if (currentIndex < 0) return;
    const next = PUZZLES[(currentIndex + 1) % PUZZLES.length];
    puzzle.select(next);
  };

  if (!puzzle.puzzle || !puzzle.snapshot) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-[-10%] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-gold-500/[0.06] blur-[120px]" />
          <div className="bg-fine-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        </div>

        <header className="container-page flex h-20 items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-[12px] font-semibold text-ivory-200/55 transition hover:text-ivory-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back home
          </button>
        </header>

        <main className="container-page pb-20 pt-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-4xl"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">Puzzle trainer</p>
                <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.95] text-ivory-50 sm:text-6xl">
                  Find the
                  <br />
                  <span className="text-gradient-gold italic">winning move.</span>
                </h1>
              </div>
              <div className="inline-flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-400/20 bg-gold-400/[0.07] text-gold-300">
                  <Trophy className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ivory-200/35">
                    Solved
                  </p>
                  <p className="font-display text-xl font-semibold text-ivory-50">
                    {solvedCount} / {PUZZLES.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              {PUZZLES.map((item, index) => {
                const solved = puzzle.solvedIds.includes(item.id);
                const side = puzzleSideToMove(item);
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    onClick={() => puzzle.select(item)}
                    className="card group flex items-center gap-4 p-4 text-left transition hover:border-gold-400/25 hover:bg-white/[0.045]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-gold-300">
                      {solved ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                      ) : (
                        <PuzzleIcon className="h-5 w-5" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-bold text-ivory-50">
                          {item.title}
                        </span>
                        {solved && (
                          <span className="rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.12em] text-emerald-200/80">
                            Solved
                          </span>
                        )}
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-ivory-200/40">
                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5">
                          {item.theme}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-semibold uppercase tracking-[0.1em] ${
                            DIFFICULTY_STYLES[item.difficulty]
                          }`}
                        >
                          {item.difficulty}
                        </span>
                        <span>
                          {side === 'w' ? 'White' : 'Black'} to move
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-ivory-200/25 transition group-hover:text-gold-300" />
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  const active = puzzle.puzzle;
  const sideToMove = puzzleSideToMove(active);
  const status = puzzle.status;

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[420px] w-[600px] -translate-x-1/2 rounded-full bg-gold-500/[0.05] blur-[130px]" />
        <div className="bg-fine-grid absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.055] bg-ink-950/75 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3 sm:h-[76px]">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={puzzle.back}
              className="inline-flex items-center gap-2 text-[12px] font-semibold text-ivory-200/55 transition hover:text-ivory-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All puzzles
            </button>
            <span className="hidden h-6 w-px bg-white/10 sm:block" />
            <span className="hidden truncate text-[12px] font-semibold text-ivory-50 sm:block">
              {active.title}
            </span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-ivory-200/35">
            {currentIndex + 1} / {PUZZLES.length}
          </span>
        </div>
      </header>

      <main className="container-page pb-16 pt-5 sm:pt-7">
        <div className="mx-auto grid max-w-5xl items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="mx-auto w-full max-w-[680px]">
            <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
              <div className="flex items-center gap-3">
                <span
                  className={`h-3 w-3 rounded-full border ${
                    sideToMove === 'w'
                      ? 'border-black/20 bg-ivory-100'
                      : 'border-white/20 bg-ink-700'
                  }`}
                />
                <div>
                  <p className="text-[12px] font-bold text-ivory-50">
                    {sideToMove === 'w' ? 'White' : 'Black'} to move
                  </p>
                  <p className="text-[10px] text-ivory-200/40">{active.theme}</p>
                </div>
              </div>
              <span
                className={`rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] ${
                  DIFFICULTY_STYLES[active.difficulty]
                }`}
              >
                {active.difficulty}
              </span>
            </div>

            <ChessBoard
              snapshot={puzzle.snapshot}
              boardTheme={boardTheme}
              pieceTheme={pieceTheme}
              myColor={sideToMove}
              flippedPreference={preferences.flipped}
              legalHints={preferences.legalHints}
              interactive={status === 'playing' || status === 'wrong'}
              onMove={puzzle.move}
            />

            {status === 'solved' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 overflow-hidden rounded-2xl border border-emerald-400/25 bg-gradient-to-r from-emerald-400/[0.09] to-transparent px-4 py-3"
              >
                <div className="flex items-center gap-2 text-[13px] font-bold text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                  Solved — {active.solution}
                </div>
                <p className="mt-1 text-[11.5px] leading-5 text-ivory-200/55">
                  {active.explanation}
                </p>
              </motion.div>
            )}

            {status === 'wrong' && (
              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-red-400/25 bg-red-500/[0.06] px-4 py-3">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <div>
                  <p className="text-[12px] font-semibold text-red-200">
                    Not the winning move.
                  </p>
                  <p className="mt-0.5 text-[11px] text-ivory-200/45">
                    Tried {puzzle.attempts} {puzzle.attempts === 1 ? 'time' : 'times'}.
                    Reset the board and look again.
                  </p>
                </div>
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="card p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ivory-200/35">
                Your task
              </p>
              <p className="mt-3 text-[12px] leading-6 text-ivory-200/55">
                Move the {sideToMove === 'w' ? 'white' : 'black'} pieces and
                play the strongest move. The trainer checks your move instantly.
              </p>

              <div className="mt-4 flex flex-col gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={puzzle.toggleHint}
                  icon={<Lightbulb className="h-3.5 w-3.5" />}
                >
                  {puzzle.hintVisible ? 'Hide hint' : 'Show hint'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={puzzle.retry}
                  icon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Reset puzzle
                </Button>
                {status === 'solved' && (
                  <Button
                    size="sm"
                    onClick={nextPuzzle}
                    trailingIcon={<ChevronRight className="h-3.5 w-3.5" />}
                  >
                    Next puzzle
                  </Button>
                )}
              </div>

              {puzzle.hintVisible && (
                <div className="mt-4 rounded-xl border border-gold-400/20 bg-gold-400/[0.05] p-3">
                  <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-gold-300/80">
                    <Sparkles className="h-3 w-3" /> Hint
                  </p>
                  <p className="mt-1.5 text-[11.5px] leading-5 text-ivory-200/55">
                    {active.hint}
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/[0.05] bg-black/20 p-4 text-[10.5px] leading-5 text-ivory-200/35">
              Puzzles are solved locally and remembered on this device. The
              board is flipped to the side that moves.
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
