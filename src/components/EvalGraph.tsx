import { Loader2, TrendingUp } from 'lucide-react';
import type { MoveReview } from '../types/review';
import { MOVE_QUALITY_META } from '../lib/engine/quality';
import {
  accuracySummary,
  evaluationSeries,
  type EvalPoint,
} from '../lib/review';

interface EvalGraphProps {
  reviews: Map<number, MoveReview>;
  analyzing: boolean;
  progress: number;
  currentPly: number;
  onSelectPly: (ply: number) => void;
}

const WIDTH = 100;
const HEIGHT = 40;
const MID = HEIGHT / 2;
const AMPLITUDE = 16;
const LIMIT = 800;

function formatEval(value: number): string {
  if (Math.abs(value) >= 900) return value > 0 ? '+M' : '-M';
  const pawns = value / 100;
  return `${pawns >= 0 ? '+' : ''}${pawns.toFixed(2)}`;
}

export function EvalGraph({
  reviews,
  analyzing,
  progress,
  currentPly,
  onSelectPly,
}: EvalGraphProps) {
  const series = evaluationSeries(reviews);
  const accuracy = accuracySummary(reviews);
  const maxPly = Math.max(1, series[series.length - 1]?.ply ?? 1);
  const x = (ply: number) => (ply / maxPly) * WIDTH;
  const y = (value: number) =>
    MID - (Math.max(-LIMIT, Math.min(LIMIT, value)) / LIMIT) * AMPLITUDE;

  const line = series
    .map((point) => `${x(point.ply).toFixed(2)},${y(point.value).toFixed(2)}`)
    .join(' ');
  const area = `${x(0)},${MID} ${line} ${x(maxPly)},${MID}`;
  const current =
    series.find((point) => point.ply === currentPly) ??
    series[series.length - 1] ??
    ({ ply: 0, value: 0 } as EvalPoint);

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-3.5 w-3.5 text-gold-300/60" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ivory-200/35">
            Evaluation
          </p>
        </div>
        <span className="chip !px-2 !py-0.5 !text-[9px]">
          {formatEval(current.value)}
        </span>
      </div>

      {analyzing && (
        <div className="mt-2 flex items-center gap-2 text-[9.5px] font-medium text-ivory-200/45">
          <Loader2 className="h-3 w-3 animate-spin text-gold-300/70" />
          Analysing… {Math.round(progress * 100)}%
        </div>
      )}

      <div className="relative mt-3">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="h-20 w-full overflow-visible"
        >
          <defs>
            <linearGradient id="eval-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9b36a" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#d9b36a" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <line
            x1="0"
            y1={MID}
            x2={WIDTH}
            y2={MID}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="0.4"
            strokeDasharray="1.6 1.6"
          />
          {series.length > 1 && (
            <>
              <polygon points={area} fill="url(#eval-area)" />
              <polyline
                points={line}
                fill="none"
                stroke="#e6c684"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}
          {currentPly > 0 && (
            <line
              x1={x(currentPly)}
              y1="0"
              x2={x(currentPly)}
              y2={HEIGHT}
              stroke="rgba(247,224,166,0.5)"
              strokeWidth="0.6"
              strokeDasharray="1.5 1.5"
            />
          )}
          {series.map((point) => {
            if (!point.quality) return null;
            const meta = MOVE_QUALITY_META[point.quality];
            return (
              <circle
                key={point.ply}
                cx={x(point.ply)}
                cy={y(point.value)}
                r="0.9"
                fill={meta.color}
              >
                <title>
                  Ply {point.ply} · {formatEval(point.value)} · {meta.label}
                </title>
              </circle>
            );
          })}
        </svg>

        <div className="absolute inset-0 flex" aria-hidden="true">
          {series.map((point, index) => {
            const prev = index === 0 ? 0 : series[index - 1].ply;
            const width = ((point.ply - prev) / maxPly) * 100;
            return (
              <button
                key={`col-${point.ply}`}
                type="button"
                onClick={() => onSelectPly(point.ply)}
                className="h-full shrink-0 transition-colors hover:bg-white/[0.04]"
                style={{ width: `${Math.max(width, 0.1)}%` }}
                aria-label={`Jump to ply ${point.ply}`}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ivory-200/30">
            White accuracy
          </p>
          <p className="mt-0.5 font-display text-lg font-semibold text-ivory-50">
            {accuracy.counted ? `${accuracy.white.toFixed(0)}%` : '—'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-ivory-200/30">
            Black accuracy
          </p>
          <p className="mt-0.5 font-display text-lg font-semibold text-ivory-50">
            {accuracy.counted ? `${accuracy.black.toFixed(0)}%` : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}
