import type { ClockState, Color, TimeControl } from '../types/chess';

export interface TimeControlOption {
  id: string;
  name: string;
  detail: string;
  control: TimeControl | null;
}

export const TIME_CONTROL_OPTIONS: TimeControlOption[] = [
  {
    id: 'unlimited',
    name: 'Unlimited',
    detail: 'No clock — take your time.',
    control: null,
  },
  {
    id: 'bullet',
    name: 'Bullet',
    detail: '1 min · no increment',
    control: { initialMs: 60_000, incrementMs: 0 },
  },
  {
    id: 'blitz',
    name: 'Blitz',
    detail: '3 min · +2 sec',
    control: { initialMs: 180_000, incrementMs: 2_000 },
  },
  {
    id: 'blitz5',
    name: 'Blitz 5',
    detail: '5 min · no increment',
    control: { initialMs: 300_000, incrementMs: 0 },
  },
  {
    id: 'rapid',
    name: 'Rapid',
    detail: '10 min · no increment',
    control: { initialMs: 600_000, incrementMs: 0 },
  },
  {
    id: 'classical',
    name: 'Classical',
    detail: '15 min · +10 sec',
    control: { initialMs: 900_000, incrementMs: 10_000 },
  },
];

export const DEFAULT_TIME_CONTROL_ID = 'rapid';

export function timeControlOption(id: string): TimeControlOption {
  return (
    TIME_CONTROL_OPTIONS.find((option) => option.id === id) ??
    TIME_CONTROL_OPTIONS[TIME_CONTROL_OPTIONS.length - 1]
  );
}

export function timeControlLabel(control: TimeControl | null): string {
  if (!control) return 'Unlimited';
  const minutes = Math.round(control.initialMs / 60_000);
  const seconds = Math.round(control.incrementMs / 1_000);
  return seconds > 0 ? `${minutes} min + ${seconds}` : `${minutes} min`;
}

export function createClockState(control: TimeControl | null): ClockState | null {
  if (!control) return null;
  return {
    whiteMs: control.initialMs,
    blackMs: control.initialMs,
    running: null,
    updatedAt: Date.now(),
  };
}

/** Treats a received clock as freshly measured to avoid clock skew between peers. */
export function normalizeReceivedClock(clock: ClockState | null): ClockState | null {
  return clock ? { ...clock, updatedAt: Date.now() } : null;
}

export function remainingMs(
  clock: ClockState,
  side: Color,
  now = Date.now(),
): number {
  const base = side === 'w' ? clock.whiteMs : clock.blackMs;
  if (clock.running !== side) return Math.max(0, base);
  const elapsed = Math.max(0, now - clock.updatedAt);
  return Math.max(0, base - elapsed);
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function isLowTime(ms: number): boolean {
  return ms > 0 && ms <= 20_000;
}
