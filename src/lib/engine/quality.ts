import type { MoveQuality } from '../../types/review';

export interface QualityMeta {
  label: string;
  symbol: string;
  color: string;
  background: string;
}

export const MOVE_QUALITY_META: Record<MoveQuality, QualityMeta> = {
  brilliant: {
    label: 'Brilliant',
    symbol: '!!',
    color: '#7fe7ff',
    background: 'rgba(34, 211, 238, 0.18)',
  },
  great: {
    label: 'Great',
    symbol: '!',
    color: '#8fb8ff',
    background: 'rgba(79, 156, 249, 0.18)',
  },
  best: {
    label: 'Best',
    symbol: '★',
    color: '#8bd88b',
    background: 'rgba(111, 179, 107, 0.18)',
  },
  excellent: {
    label: 'Excellent',
    symbol: '✓',
    color: '#9ad7a0',
    background: 'rgba(120, 190, 130, 0.14)',
  },
  good: {
    label: 'Good',
    symbol: '✓',
    color: '#a9b6a9',
    background: 'rgba(160, 180, 160, 0.12)',
  },
  inaccuracy: {
    label: 'Inaccuracy',
    symbol: '?!',
    color: '#ecc060',
    background: 'rgba(230, 184, 77, 0.18)',
  },
  mistake: {
    label: 'Mistake',
    symbol: '?',
    color: '#ec9a55',
    background: 'rgba(224, 138, 60, 0.2)',
  },
  blunder: {
    label: 'Blunder',
    symbol: '??',
    color: '#ef7d7d',
    background: 'rgba(225, 91, 91, 0.22)',
  },
};

export const MOVE_QUALITY_ORDER: MoveQuality[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'blunder',
];
