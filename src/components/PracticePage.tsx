import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bot,
  Brain,
  Flag,
  Handshake,
  Loader2,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import type { Preferences } from '../hooks/usePreferences';
import type { Color, GameResult, PieceType } from '../types/chess';
import { PIECE_VALUES } from '../types/chess';
import { usePracticeGame, type PracticeConfig } from '../hooks/usePracticeGame';
import {
  AI_LEVELS,
  AI_LEVEL_OPTIONS,
  type AiLevel,
} from '../lib/engine/ai';
import { BOARD_THEMES, PIECE_THEMES } from '../lib/themes';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { Logo } from './ui/Logo';
import { ChessBoard } from './ChessBoard';
import { PlayerInfo } from './PlayerInfo';
import { MoveHistory } from './MoveHistory';
import { CapturedPieces } from './CapturedPieces';

interface PracticePageProps {
  preferences: Preferences;
  onBack: () => void;
}

function materialSum(pieces: PieceType[]): number {
  return pieces.reduce((total, piece) => total + PIECE_VALUES[piece], 0);
}

function practiceResultCopy(
  result: GameResult,
  myColor: Color,
): { title: string; detail: string; won: boolean; draw: boolean } {
  if (!result.winner) {
    return { title: 'Draw', detail: result.reason, won: false, draw: true };
  }
  const won = result.winner === myColor;
  return {
    title: won ? 'You win' : 'Engine wins',
    detail: result.reason,
    won,
    draw: false,
  };
}

export function PracticePage({ preferences, onBack }: PracticePageProps) {
  const game = usePracticeGame();
  const [side, setSide] = useState<Color>('w');
  const [level, setLevel] = useState<AiLevel>('medium');
  const [confirmResign, setConfirmResign] = useState(false);

  const boardTheme = BOARD_THEMES[preferences.boardTheme];
  const pieceTheme = PIECE_THEMES[preferences.pieceTheme];

  const start = () => game.start({ color: side, level });

  if (!game.config || !game.snapshot) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-[-10%] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-emerald-500/[0.05] blur-[120px]" />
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
            className="mx-auto max-w-2xl"
          >
            <p className="eyebrow">Local practice</p>
            <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.95] text-ivory-50 sm:text-6xl">
              Train against
              <br />
              <span className="text-gradient-gold italic">the engine.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-ivory-200/50">
              No invite needed. Pick a side and a level, then play a full game
              against the built-in engine — all running in your browser.
            </p>

            <div className="card-strong mt-9 p-6 sm:p-8">
              <div>
                <span className="field-label">Play as</span>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      ['w', 'White', 'Move first'],
                      ['b', 'Black', 'Respond to the engine'],
                    ] as const
                  ).map(([value, label, detail]) => {
                    const selected = side === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setSide(value)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-gold-400/45 bg-gold-400/[0.07]'
                            : 'border-white/[0.08] bg-white/[0.025] hover:border-white/15'
                        }`}
                      >
                        <span className="flex items-center gap-2 text-[13px] font-bold text-ivory-50">
                          <span
                            className={`h-3 w-3 rounded-full border ${
                              value === 'w'
                                ? 'border-black/20 bg-ivory-100'
                                : 'border-white/20 bg-ink-700'
                            }`}
                          />
                          {label}
                        </span>
                        <span className="mt-1 block text-[11px] text-ivory-200/40">
                          {detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6">
                <span className="field-label">Engine level</span>
                <div className="grid gap-3 sm:grid-cols-3">
                  {AI_LEVEL_OPTIONS.map((option) => {
                    const selected = level === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setLevel(option.id)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selected
                            ? 'border-gold-400/45 bg-gold-400/[0.07]'
                            : 'border-white/[0.08] bg-white/[0.025] hover:border-white/15'
                        }`}
                      >
                        <span
                          className={`flex items-center gap-1.5 text-[13px] font-bold ${
                            selected ? 'text-gold-200' : 'text-ivory-50'
                          }`}
                        >
                          <Brain className="h-3.5 w-3.5" />
                          {option.name}
                        </span>
                        <span className="mt-1 block text-[11px] leading-5 text-ivory-200/40">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  size="lg"
                  onClick={start}
                  icon={<Swords className="h-4 w-4" />}
                >
                  Start game
                </Button>
                <span className="inline-flex items-center gap-2 text-[11px] text-ivory-200/30">
                  <Sparkles className="h-3 w-3" />
                  Runs entirely on your device
                </span>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  const snapshot = game.snapshot;
  const config = game.config as PracticeConfig;
  const engineColor: Color = config.color === 'w' ? 'b' : 'w';
  const gameOver = !!snapshot.result;
  const result = snapshot.result
    ? practiceResultCopy(snapshot.result, config.color)
    : null;
  const myAdvantage =
    materialSum(snapshot.captured[engineColor]) -
    materialSum(snapshot.captured[config.color]);
  const engineAdvantage = -myAdvantage;
  const myTurn = snapshot.turn === config.color;
  const interactive = !gameOver && !game.thinking && myTurn;
  const levelInfo = AI_LEVELS[config.level];

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-[8%] top-0 h-[420px] w-[520px] rounded-full bg-emerald-500/[0.04] blur-[130px]" />
        <div className="bg-fine-grid absolute inset-0 opacity-20 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.055] bg-ink-950/75 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3 sm:h-[76px]">
          <div className="flex items-center gap-3">
            <Logo link={false} compact />
            <span className="hidden h-6 w-px bg-white/10 sm:block" />
            <span className="hidden text-[11px] font-medium text-ivory-200/40 sm:block">
              Practice · {levelInfo.name}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            icon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Exit practice
          </Button>
        </div>
      </header>

      <main className="container-page pb-16 pt-5 sm:pt-7">
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px] xl:gap-7">
          <section className="mx-auto w-full max-w-[700px] lg:mx-0">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-3"
            >
              <PlayerInfo
                name={`Engine · ${levelInfo.name}`}
                color={engineColor}
                isMe={false}
                online
                isTurn={snapshot.turn === engineColor}
                mode="standard"
                gameOver={gameOver}
                advantage={Math.max(0, engineAdvantage)}
              />

              {result && (
                <div
                  className={`relative overflow-hidden rounded-2xl border px-4 py-3 ${
                    result.draw
                      ? 'border-white/[0.12] bg-white/[0.04]'
                      : result.won
                        ? 'border-gold-400/30 bg-gradient-to-r from-gold-400/[0.11] to-transparent'
                        : 'border-red-400/20 bg-gradient-to-r from-red-500/[0.07] to-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                          result.draw
                            ? 'border-white/10 bg-white/[0.04] text-ivory-200/60'
                            : result.won
                              ? 'border-gold-400/25 bg-gold-400/[0.09] text-gold-200'
                              : 'border-red-400/20 bg-red-400/[0.07] text-red-200/70'
                        }`}
                      >
                        {result.draw ? (
                          <Handshake className="h-4 w-4" />
                        ) : (
                          <Trophy className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold text-ivory-50">
                          {result.title}
                        </p>
                        <p className="truncate text-[10px] text-ivory-200/45">
                          {result.detail}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={game.reset}
                      icon={<RotateCcw className="h-3 w-3" />}
                    >
                      Rematch
                    </Button>
                  </div>
                </div>
              )}

              <ChessBoard
                snapshot={snapshot}
                boardTheme={boardTheme}
                pieceTheme={pieceTheme}
                myColor={config.color}
                flippedPreference={preferences.flipped}
                legalHints={preferences.legalHints}
                interactive={interactive}
                onMove={game.move}
              />

              <PlayerInfo
                name="You"
                color={config.color}
                isMe
                online
                isTurn={myTurn}
                mode="standard"
                gameOver={gameOver}
                advantage={Math.max(0, myAdvantage)}
              />
            </motion.div>

            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/[0.05] bg-black/20 px-3.5 py-2">
              <div className="flex min-w-0 items-center gap-2 text-[10px] text-ivory-200/35">
                {game.thinking ? (
                  <>
                    <Loader2 className="h-3 w-3 shrink-0 animate-spin text-gold-300/60" />
                    <span>Engine is thinking…</span>
                  </>
                ) : (
                  <>
                    <Swords className="h-3 w-3 shrink-0 text-gold-300/50" />
                    <span>
                      {gameOver
                        ? 'Game over — start a rematch or change the engine level.'
                        : myTurn
                          ? 'Your move.'
                          : 'Waiting for the engine.'}
                    </span>
                  </>
                )}
              </div>
              {!gameOver && (
                <button
                  type="button"
                  onClick={() => setConfirmResign(true)}
                  className="shrink-0 text-[10px] font-semibold text-red-200/60 transition hover:text-red-200"
                >
                  Resign
                </button>
              )}
            </div>

            <div className="mt-4 space-y-4 lg:hidden">
              <PracticeSidebar
                game={game}
                pieceTheme={pieceTheme}
                level={config.level}
              />
            </div>
          </section>

          <aside className="hidden space-y-4 lg:block">
            <PracticeSidebar
              game={game}
              pieceTheme={pieceTheme}
              level={config.level}
            />
          </aside>
        </div>
      </main>

      <Dialog
        open={confirmResign}
        onClose={() => setConfirmResign(false)}
        title="Resign this game?"
        description="The engine will be declared the winner."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmResign(false)}>
              Keep playing
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmResign(false);
                game.resign();
              }}
              icon={<Flag className="h-4 w-4" />}
            >
              Resign
            </Button>
          </>
        }
      />
    </div>
  );
}

interface PracticeSidebarProps {
  game: ReturnType<typeof usePracticeGame>;
  pieceTheme: (typeof PIECE_THEMES)[keyof typeof PIECE_THEMES];
  level: AiLevel;
}

function PracticeSidebar({ game, pieceTheme, level }: PracticeSidebarProps) {
  return (
    <>
      <CapturedPieces
        captured={game.snapshot?.captured ?? { w: [], b: [] }}
        pieceTheme={pieceTheme}
      />
      {game.snapshot && (
        <MoveHistory snapshot={game.snapshot} pieceTheme={pieceTheme} />
      )}
      <div className="card p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ivory-200/35">
          Engine level
        </p>
        <div className="mt-3 grid gap-2">
          {AI_LEVEL_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => game.setLevel(option.id)}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-[11px] font-semibold transition ${
                level === option.id
                  ? 'border-gold-400/35 bg-gold-400/[0.08] text-gold-200'
                  : 'border-white/[0.07] bg-white/[0.02] text-ivory-200/45 hover:border-white/15'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Bot className="h-3 w-3" />
                {option.name}
              </span>
              <span className="text-[10px] font-normal text-ivory-200/30">
                {option.description}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={game.undo}
            disabled={game.thinking}
            icon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Undo
          </Button>
          <Button variant="secondary" size="sm" onClick={game.reset}>
            New game
          </Button>
        </div>
      </div>
    </>
  );
}
