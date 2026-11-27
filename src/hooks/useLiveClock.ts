import { useEffect, useState } from 'react';
import type { ClockState } from '../types/chess';
import { remainingMs } from '../lib/clock';

export interface LiveClock {
  whiteMs: number;
  blackMs: number;
  configured: boolean;
}

export function useLiveClock(clock: ClockState | null): LiveClock {
  const [now, setNow] = useState(() => Date.now());
  const running = clock?.running ?? null;
  const updatedAt = clock?.updatedAt ?? 0;

  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [running, updatedAt]);

  if (!clock) return { whiteMs: 0, blackMs: 0, configured: false };
  return {
    whiteMs: remainingMs(clock, 'w', now),
    blackMs: remainingMs(clock, 'b', now),
    configured: true,
  };
}
