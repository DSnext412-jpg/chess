import { useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ListChecks,
} from 'lucide-react';
import type { MoveQuality, MoveReview } from '../types/review';
import { MOVE_QUALITY_META, MOVE_QUALITY_ORDER } from '../lib/engine/quality';
import { moverColor } from '../lib/review';
import { EvalGraph } from './EvalGraph';

interface GameReviewProps {
  reviews: Map<number, MoveReview>;
  analyzing: boolean;
  progress: number;
  currentPly: number;
  totalPlies: number;
  onSelectPly: (ply: number) => void;
  onExit?: () => void;
}

const KEY_MOMENTS: MoveQuality[] = [
  'brilliant',
  'great',
  'inaccuracy',
  'mistake',
  'blunder',
];

function moveLabel(ply: number): string {
  if (ply <= 0) return 'Starting position';
  const number = Math.ceil(ply / 2);
  return `Move ${number} · ${moverColor(ply) === 'w' ? 'White' : 'Black'}`;
}

function qualityRank(quality: MoveQuality): number {
  return MOVE_QUALITY_ORDER.indexOf(quality);
}

export function GameReview({
  reviews,
  analyzing,
  progress,
  currentPly,
  totalPlies,
  onSelectPly,
  onExit,
}: GameReviewProps) {
  const selected = reviews.get(currentPly);
  const meta = selected ? MOVE_QUALITY_META[selected.quality] : null;

  const moments = useMemo(
    () =>
      [...reviews.values()]
        .filter((review) => KEY_MOMENTS.includes(review.quality))
        .sort(
          (a, b) =>
            qualityRank(a.quality) - qualityRank(b.quality) || a.ply - b.ply,
        )
        .slice(0, 8),
    [reviews],
  );

  const go = (ply: number) => {
    const next = Math.max(0, Math.min(totalPlies, ply));
    if (next === totalPlies && onExit) {
      onExit();
      return;
    }
    onSelectPly(next);
  };

  return (
    <div className="space-y-3">
      <EvalGraph
        reviews={reviews}
        analyzing={analyzing}
        progress={progress}
        currentPly={currentPly}
        onSelectPly={(ply) => go(ply)}
      />

      <div className="card p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListChecks className="h-3.5 w-3.5 text-gold-300/60" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ivory-200/35">
              Replay
            </p>
          </div>
          <span className="chip !px-2 !py-0.5 !text-[9px]">
            {currentPly}/{totalPlies}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => go(0)}
            disabled={currentPly <= 0}
            className="icon-btn !h-8 !w-8 disabled:opacity-30"
            aria-label="Go to starting position"
          >
            <ChevronsLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => go(currentPly - 1)}
            disabled={currentPly <= 0}
            className="icon-btn !h-8 !w-8 disabled:opacity-30"
            aria-label="Previous move"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-0 flex-1 truncate text-center text-[10.5px] font-semibold text-ivory-200/60">
            {moveLabel(currentPly)}
          </span>
          <button
            type="button"
            onClick={() => go(currentPly + 1)}
            disabled={currentPly >= totalPlies}
            className="icon-btn !h-8 !w-8 disabled:opacity-30"
            aria-label="Next move"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => go(totalPlies)}
            disabled={currentPly >= totalPlies}
            className="icon-btn !h-8 !w-8 disabled:opacity-30"
            aria-label="Go to final position"
          >
            <ChevronsRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {selected && meta ? (
          <div className="mt-3 rounded-xl border border-white/[0.06] bg-black/20 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="inline-flex h-5 min-w-[22px] shrink-0 items-center justify-center rounded px-1 text-[10px] font-black"
                  style={{ color: meta.color, background: meta.background }}
                >
                  {meta.symbol}
                </span>
                <span className="truncate font-mono text-[12px] font-semibold text-ivory-50">
                  {selected.playedSan}
                </span>
              </div>
              <span className="text-[9.5px] font-semibold" style={{ color: meta.color }}>
                {meta.label}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[9.5px]">
              <div>
                <p className="text-ivory-200/30">Evaluation loss</p>
                <p className="mt-0.5 font-mono font-semibold text-ivory-100/75">
                  {selected.cpLoss > 0
                    ? `-${(selected.cpLoss / 100).toFixed(2)}`
                    : '0.00'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-ivory-200/30">Engine best</p>
                <p className="mt-0.5 truncate font-mono font-semibold text-gold-200/85">
                  {selected.bestSan ?? '—'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-white/[0.05] bg-black/15 px-3 py-2 text-[10px] leading-5 text-ivory-200/35">
            {currentPly === 0
              ? 'Starting position. Step forward through the game to review each move.'
              : analyzing
                ? 'Analysing this position…'
                : 'No engine review is available for this move.'}
          </p>
        )}

        {moments.length > 0 && (
          <div className="mt-3 border-t border-white/[0.06] pt-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ivory-200/30">
              Key moments
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {moments.map((moment) => {
                const momentMeta = MOVE_QUALITY_META[moment.quality];
                return (
                  <button
                    key={moment.ply}
                    type="button"
                    onClick={() => go(moment.ply)}
                    className="inline-flex items-center gap-1 rounded-md border border-white/[0.06] bg-white/[0.025] px-1.5 py-1 font-mono text-[9.5px] font-semibold text-ivory-200/60 transition hover:border-white/15 hover:text-ivory-50"
                    title={`${momentMeta.label} · ${moment.playedSan} · best ${moment.bestSan ?? '—'}`}
                  >
                    <span style={{ color: momentMeta.color }}>
                      {momentMeta.symbol}
                    </span>
                    {moment.playedSan}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {currentPly < totalPlies && (
          <button
            type="button"
            onClick={() => go(totalPlies)}
            className="mt-3 w-full rounded-lg border border-gold-400/20 bg-gold-400/[0.06] px-3 py-2 text-[10px] font-semibold text-gold-200/85 transition hover:border-gold-400/35 hover:bg-gold-400/[0.1]"
          >
            Back to final position
          </button>
        )}
      </div>
    </div>
  );
}
