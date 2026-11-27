import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CalendarDays,
  Handshake,
  History,
  RotateCcw,
  Swords,
  Trophy,
} from 'lucide-react';
import type { Preferences } from '../hooks/usePreferences';
import type { Color, PieceType, Square } from '../types/chess';
import { PIECE_VALUES } from '../types/chess';
import type { StoredGame } from '../lib/archive';
import {
  findGame,
  gameResultLabel,
  opponentName,
} from '../lib/archive';
import { snapshotAtPly } from '../lib/review';
import { useMoveReview } from '../hooks/useMoveReview';
import { MOVE_QUALITY_META } from '../lib/engine/quality';
import { BOARD_THEMES, PIECE_THEMES } from '../lib/themes';
import { timeControlLabel } from '../lib/clock';
import { Button } from './ui/Button';
import { Logo } from './ui/Logo';
import { ChessBoard, type BoardArrow } from './ChessBoard';
import { PlayerInfo } from './PlayerInfo';
import { MoveHistory } from './MoveHistory';
import { CapturedPieces } from './CapturedPieces';
import { GameReview } from './GameReview';

interface GameReplayPageProps {
  gameId: string;
  preferences: Preferences;
  onBack: () => void;
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function materialSum(pieces: PieceType[]): number {
  return pieces.reduce((total, piece) => total + PIECE_VALUES[piece], 0);
}

export function GameReplayPage({
  gameId,
  preferences,
  onBack,
}: GameReplayPageProps) {
  const game = useMemo(() => findGame(gameId), [gameId]);

  if (!game) {
    return (
      <div className="relative flex min-h-screen flex-col">
        <header className="container-page flex h-20 items-center justify-between">
          <Logo />
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            icon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Back to profile
          </Button>
        </header>
        <main className="container-page flex flex-1 items-center justify-center pb-24">
          <div className="card-strong w-full max-w-md p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-gold-300/70">
              <History className="h-5 w-5" />
            </span>
            <h1 className="mt-4 font-display text-3xl font-semibold text-ivory-50">
              Game not found
            </h1>
            <p className="mt-2 text-[12px] leading-6 text-ivory-200/45">
              This saved game is no longer in local storage. It may have been
              deleted or cleared with site data.
            </p>
            <Button
              variant="secondary"
              className="mt-6"
              onClick={onBack}
              icon={<ArrowLeft className="h-3.5 w-3.5" />}
            >
              Back to profile
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <ReplayView game={game} preferences={preferences} onBack={onBack} />
  );
}

function ReplayView({
  game,
  preferences,
  onBack,
}: {
  game: StoredGame;
  preferences: Preferences;
  onBack: () => void;
}) {
  const boardTheme = BOARD_THEMES[preferences.boardTheme];
  const pieceTheme = PIECE_THEMES[preferences.pieceTheme];
  const totalPlies = game.snapshot.history.length;
  const [selectedPly, setSelectedPly] = useState<number | null>(null);
  const review = useMoveReview(game.snapshot, game.snapshot.mode === 'standard');

  const currentPly = selectedPly ?? totalPlies;
  const displaySnapshot = useMemo(
    () =>
      selectedPly === null
        ? game.snapshot
        : snapshotAtPly(game.snapshot, selectedPly),
    [game.snapshot, selectedPly],
  );

  const nextReview = review.reviews.get(currentPly + 1);
  const arrows = useMemo<BoardArrow[]>(() => {
    if (selectedPly === null) return [];
    if (!nextReview?.bestFrom || !nextReview.bestTo) return [];
    return [
      {
        from: nextReview.bestFrom as Square,
        to: nextReview.bestTo as Square,
        color: MOVE_QUALITY_META[nextReview.quality].color,
      },
    ];
  }, [nextReview, selectedPly]);

  const selectPly = (ply: number) => {
    if (ply >= totalPlies) setSelectedPly(null);
    else setSelectedPly(Math.max(0, ply));
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setSelectedPly((ply) => Math.max(0, (ply ?? totalPlies) - 1));
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setSelectedPly((ply) => {
          const next = Math.min(totalPlies, (ply ?? totalPlies) + 1);
          return next >= totalPlies ? null : next;
        });
      } else if (event.key === 'Home') {
        event.preventDefault();
        setSelectedPly(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        setSelectedPly(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [totalPlies]);

  const myColor = game.myColor;
  const opponentColor: Color = myColor === 'w' ? 'b' : 'w';
  const label = gameResultLabel(game);
  const myAdvantage =
    materialSum(displaySnapshot.captured[opponentColor]) -
    materialSum(displaySnapshot.captured[myColor]);
  const opponentAdvantage = -myAdvantage;

  const bannerTone =
    label === 'Win'
      ? 'border-emerald-400/25 bg-gradient-to-r from-emerald-400/[0.09] to-transparent'
      : label === 'Loss'
        ? 'border-red-400/20 bg-gradient-to-r from-red-500/[0.07] to-transparent'
        : 'border-white/[0.12] bg-white/[0.04]';
  const badgeTone =
    label === 'Win'
      ? 'border-emerald-400/25 bg-emerald-400/[0.09] text-emerald-200'
      : label === 'Loss'
        ? 'border-red-400/20 bg-red-400/[0.07] text-red-200/75'
        : 'border-white/10 bg-white/[0.04] text-ivory-200/60';

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[420px] w-[600px] -translate-x-1/2 rounded-full bg-gold-500/[0.05] blur-[130px]" />
        <div className="bg-fine-grid absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.055] bg-ink-950/75 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3 sm:h-[76px]">
          <div className="flex min-w-0 items-center gap-3">
            <Logo link={false} compact />
            <span className="hidden h-6 w-px bg-white/10 sm:block" />
            <span className="hidden items-center gap-1.5 text-[11px] font-medium text-ivory-200/40 sm:flex">
              <RotateCcw className="h-3 w-3" />
              Game replay
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            icon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Back to profile
          </Button>
        </div>
      </header>

      <main className="container-page pb-16 pt-5 sm:pt-7">
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-7">
          <section className="mx-auto w-full max-w-[700px] lg:mx-0">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-3"
            >
              <div
                className={`relative overflow-hidden rounded-2xl border px-4 py-3 ${bannerTone}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${badgeTone}`}
                    >
                      {label === 'Draw' ? (
                        <Handshake className="h-4 w-4" />
                      ) : (
                        <Trophy className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-ivory-50">
                        {label} vs {opponentName(game)}
                      </p>
                      <p className="truncate text-[10px] text-ivory-200/45">
                        {game.result.reason}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-black/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-ivory-200/45">
                    <History className="h-2.5 w-2.5" />
                    Replay
                  </span>
                </div>
              </div>

              <PlayerInfo
                name={opponentName(game)}
                color={opponentColor}
                isMe={false}
                online
                isTurn={displaySnapshot.turn === opponentColor}
                mode={displaySnapshot.mode}
                gameOver
                advantage={Math.max(0, opponentAdvantage)}
              />

              <ChessBoard
                snapshot={displaySnapshot}
                boardTheme={boardTheme}
                pieceTheme={pieceTheme}
                myColor={myColor}
                flippedPreference={preferences.flipped}
                legalHints={false}
                interactive={false}
                onMove={() => {}}
                arrows={arrows}
              />

              <PlayerInfo
                name={game.myName || 'You'}
                color={myColor}
                isMe
                online
                isTurn={displaySnapshot.turn === myColor}
                mode={displaySnapshot.mode}
                gameOver
                advantage={Math.max(0, myAdvantage)}
              />
            </motion.div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.05] bg-black/20 px-3.5 py-2 text-[10px] text-ivory-200/35">
              <span className="inline-flex items-center gap-2">
                <Swords className="h-3 w-3 text-gold-300/50" />
                {game.mode === 'free' ? 'Free movement' : 'Standard chess'}
                <span className="text-white/15">·</span>
                {game.kind === 'practice'
                  ? 'Practice vs engine'
                  : timeControlLabel(game.timeControl)}
                <span className="text-white/15">·</span>
                {Math.ceil(totalPlies / 2)} moves
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3 w-3" />
                {dateFormatter.format(game.savedAt)}
              </span>
            </div>
          </section>

          <aside className="space-y-4">
            <GameReview
              reviews={review.reviews}
              analyzing={review.analyzing}
              progress={review.progress}
              currentPly={currentPly}
              totalPlies={totalPlies}
              onSelectPly={selectPly}
              onExit={() => setSelectedPly(null)}
            />
            <MoveHistory
              snapshot={game.snapshot}
              pieceTheme={pieceTheme}
              selectedPly={selectedPly ?? undefined}
              onSelectPly={selectPly}
              reviews={review.reviews}
              reviewAnalyzing={review.analyzing}
              reviewProgress={review.progress}
              reviewEnabled={game.snapshot.mode === 'standard'}
            />
            <CapturedPieces
              captured={displaySnapshot.captured}
              pieceTheme={pieceTheme}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
