import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  Check,
  History,
  Puzzle as PuzzleIcon,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  UserRound,
} from 'lucide-react';
import type { StoredGame } from '../lib/archive';
import {
  clearGames,
  computeStats,
  deleteGame,
  gameResultLabel,
  opponentName,
  updateProfileName,
} from '../lib/archive';
import { useArchive } from '../hooks/useArchive';
import { timeControlLabel } from '../lib/clock';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { Logo } from './ui/Logo';
import { ChessPiece } from './ChessPiece';
import { PIECE_THEMES } from '../lib/themes';

interface ProfilePageProps {
  onBack: () => void;
  onReplay: (id: string) => void;
}

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const resultStyles: Record<string, string> = {
  Win: 'border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-200/85',
  Loss: 'border-red-400/25 bg-red-400/[0.08] text-red-200/80',
  Draw: 'border-white/15 bg-white/[0.05] text-ivory-200/65',
};

function resultLetter(label: string): string {
  if (label === 'Win') return 'W';
  if (label === 'Loss') return 'L';
  return 'D';
}

function gameMeta(game: StoredGame): string {
  const parts = [
    game.kind === 'practice' ? 'Practice' : 'Online',
    game.mode === 'free' ? 'Free movement' : 'Standard',
    game.kind === 'practice' ? 'Engine' : timeControlLabel(game.timeControl),
    `${Math.ceil(game.snapshot.history.length / 2)} moves`,
    dateFormatter.format(game.savedAt),
  ];
  return parts.join(' · ');
}

export function ProfilePage({ onBack, onReplay }: ProfilePageProps) {
  const { games, profile } = useArchive();
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [confirmClear, setConfirmClear] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);

  const stats = useMemo(() => computeStats(games, profile), [games, profile]);
  const trimmed = nameDraft.replace(/\s+/g, ' ').trim();
  const dirty = trimmed !== profile.name;
  const joined = profile.createdAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(
        profile.createdAt,
      )
    : '—';

  const saveName = () => {
    updateProfileName(trimmed);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1600);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-10%] h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-gold-500/[0.06] blur-[130px]" />
        <div className="bg-fine-grid absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.055] bg-ink-950/75 backdrop-blur-xl">
        <div className="container-page flex h-16 items-center justify-between gap-3 sm:h-[76px]">
          <div className="flex items-center gap-3">
            <Logo link={false} compact />
            <span className="hidden h-6 w-px bg-white/10 sm:block" />
            <span className="hidden text-[11px] font-medium text-ivory-200/40 sm:block">
              Profile &amp; archive
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            icon={<ArrowLeft className="h-3.5 w-3.5" />}
          >
            Back home
          </Button>
        </div>
      </header>

      <main className="container-page pb-20 pt-6 sm:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-4xl space-y-5"
        >
          <section className="card-strong relative overflow-hidden p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-gold-400/[0.08]" />
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-gold-400/20 bg-gradient-to-b from-gold-400/[0.1] to-transparent">
                <ChessPiece
                  type="k"
                  color="w"
                  theme={PIECE_THEMES.ivory}
                  className="h-14 w-14"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">Local profile</p>
                <h1 className="mt-1 truncate font-display text-3xl font-semibold text-ivory-50 sm:text-4xl">
                  {profile.name || 'Your chess archive'}
                </h1>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-ivory-200/35">
                  <CalendarDays className="h-3 w-3" />
                  On this device since {joined}
                </p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <label className="sr-only" htmlFor="profile-name">
                  Display name
                </label>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ivory-200/30" />
                  <input
                    id="profile-name"
                    value={nameDraft}
                    maxLength={20}
                    onChange={(event) => setNameDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && dirty) saveName();
                    }}
                    placeholder="Add your name"
                    className="w-full rounded-xl border border-white/[0.09] bg-black/25 py-2.5 pl-9 pr-3 text-[12px] font-semibold text-ivory-50 outline-none transition placeholder:text-ivory-200/25 focus:border-gold-400/35 sm:w-44"
                  />
                </div>
                <Button
                  size="sm"
                  variant={dirty ? 'primary' : 'secondary'}
                  onClick={saveName}
                  disabled={!dirty && !savedFlash}
                  icon={
                    savedFlash ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : undefined
                  }
                >
                  {savedFlash ? 'Saved' : 'Save'}
                </Button>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: 'Online games',
                value: stats.games,
                detail: `${stats.wins}W · ${stats.losses}L · ${stats.draws}D`,
                icon: Swords,
              },
              {
                label: 'Win rate',
                value: stats.games ? `${stats.winRate.toFixed(0)}%` : '—',
                detail: `${stats.wins} of ${stats.games} decided`,
                icon: Trophy,
              },
              {
                label: 'Puzzles solved',
                value: stats.puzzles,
                detail: 'Locally tracked',
                icon: PuzzleIcon,
              },
              {
                label: 'Practice games',
                value: stats.practiceGames,
                detail: `${stats.practiceWins} won`,
                icon: Bot,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="card p-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-gold-300">
                    <Icon className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                  <p className="mt-3 font-display text-2xl font-semibold text-ivory-50">
                    {card.value}
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-ivory-200/35">
                    {card.label}
                  </p>
                  <p className="mt-1 truncate text-[10px] text-ivory-200/30">
                    {card.detail}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="card-strong overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-gold-300/70" />
                <div>
                  <p className="text-[13px] font-bold text-ivory-50">
                    Saved games
                  </p>
                  <p className="text-[10px] text-ivory-200/35">
                    Finished games are kept on this device.
                  </p>
                </div>
              </div>
              {games.length > 0 && (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-ivory-200/35 transition hover:text-red-200"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear all
                </button>
              )}
            </div>

            {games.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-gold-300/70">
                  <Sparkles className="h-5 w-5" />
                </span>
                <p className="mt-4 text-[13px] font-bold text-ivory-50">
                  No games saved yet
                </p>
                <p className="mt-1.5 max-w-sm text-[11.5px] leading-5 text-ivory-200/40">
                  Finish an online game or a practice match and it will appear
                  here with a full replay and engine review.
                </p>
                <Button variant="secondary" size="sm" onClick={onBack} className="mt-5">
                  Back home
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.05]">
                {games.map((game) => {
                  const label = gameResultLabel(game);
                  return (
                    <li
                      key={game.id}
                      className="group flex items-center gap-3 px-4 py-3 transition hover:bg-white/[0.02] sm:px-5"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[12px] font-black ${
                          resultStyles[label] ?? resultStyles.Draw
                        }`}
                        title={label}
                      >
                        {resultLetter(label)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onReplay(game.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-[12px] font-bold text-ivory-50">
                          You vs {opponentName(game)}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-ivory-200/35">
                          {gameMeta(game)}
                        </p>
                      </button>
                      <span className="hidden shrink-0 text-[10px] font-semibold text-ivory-200/40 sm:block">
                        {game.result.reason}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onReplay(game.id)}
                        className="shrink-0"
                      >
                        Replay
                      </Button>
                      <button
                        type="button"
                        onClick={() => deleteGame(game.id)}
                        className="icon-btn !h-7 !w-7 shrink-0 text-ivory-200/25 opacity-0 transition hover:text-red-200 group-hover:opacity-100"
                        aria-label="Delete saved game"
                        title="Delete saved game"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <p className="text-center text-[10px] leading-5 text-ivory-200/25">
            Profile, results and saved games live in this browser&apos;s local
            storage. Clearing site data removes them.
          </p>
        </motion.div>
      </main>

      <Dialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="Clear saved games?"
        description="Every archived game on this device will be deleted. Your puzzle progress and practice stats stay."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmClear(false)}>
              Keep games
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                clearGames();
                setConfirmClear(false);
              }}
              icon={<Trash2 className="h-4 w-4" />}
            >
              Clear archive
            </Button>
          </>
        }
      />
    </div>
  );
}
