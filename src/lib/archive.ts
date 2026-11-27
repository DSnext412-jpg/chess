import type {
  Color,
  GameResult,
  GameSnapshot,
  MovementMode,
  TimeControl,
} from '../types/chess';
import { parseSnapshot } from './protocol';

export const ARCHIVE_EVENT = 'chess-session:archive-changed';

const PROFILE_KEY = 'chess-session:profile';
const GAMES_KEY = 'chess-session:games';
const SOLVED_PUZZLES_KEY = 'chess-session:puzzles-solved';
const MAX_GAMES = 40;

export type GameKind = 'online' | 'practice';

export interface StoredGame {
  id: string;
  kind: GameKind;
  savedAt: number;
  roomCode: string | null;
  mode: MovementMode;
  timeControl: TimeControl | null;
  hostName: string;
  guestName: string;
  hostColor: Color;
  guestColor: Color;
  myColor: Color;
  myName: string;
  result: GameResult;
  snapshot: GameSnapshot;
}

export interface PracticeStats {
  games: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface PlayerProfile {
  name: string;
  createdAt: number;
  updatedAt: number;
  puzzleSolvedIds: string[];
  practice: PracticeStats;
}

export interface ArchiveStats {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  puzzles: number;
  practiceGames: number;
  practiceWins: number;
}

const DEFAULT_PROFILE: PlayerProfile = {
  name: '',
  createdAt: 0,
  updatedAt: 0,
  puzzleSolvedIds: [],
  practice: { games: 0, wins: 0, losses: 0, draws: 0 },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readRaw(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage can be unavailable */
  }
}

function emitChange(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(ARCHIVE_EVENT));
}

function readSolvedPuzzleIds(): string[] {
  const raw = readRaw(SOLVED_PUZZLES_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

function sanitizeProfile(value: unknown): PlayerProfile {
  if (!isRecord(value)) return { ...DEFAULT_PROFILE };
  const practice = isRecord(value.practice) ? value.practice : {};
  const numberOrZero = (input: unknown): number =>
    typeof input === 'number' && Number.isFinite(input) && input >= 0
      ? Math.floor(input)
      : 0;
  const solved = Array.isArray(value.puzzleSolvedIds)
    ? value.puzzleSolvedIds.filter(
        (id): id is string => typeof id === 'string',
      )
    : [];
  const merged = new Set([...solved, ...readSolvedPuzzleIds()]);
  return {
    name: typeof value.name === 'string' ? value.name.slice(0, 20) : '',
    createdAt: numberOrZero(value.createdAt),
    updatedAt: numberOrZero(value.updatedAt),
    puzzleSolvedIds: [...merged].slice(-500),
    practice: {
      games: numberOrZero(practice.games),
      wins: numberOrZero(practice.wins),
      losses: numberOrZero(practice.losses),
      draws: numberOrZero(practice.draws),
    },
  };
}

export function loadProfile(): PlayerProfile {
  const raw = readRaw(PROFILE_KEY);
  if (!raw) {
    const now = Date.now();
    return { ...DEFAULT_PROFILE, createdAt: now, updatedAt: now };
  }
  try {
    return sanitizeProfile(JSON.parse(raw));
  } catch {
    const now = Date.now();
    return { ...DEFAULT_PROFILE, createdAt: now, updatedAt: now };
  }
}

export function saveProfile(profile: PlayerProfile): void {
  writeRaw(PROFILE_KEY, JSON.stringify(profile));
  emitChange();
}

export function updateProfileName(name: string): void {
  const profile = loadProfile();
  saveProfile({
    ...profile,
    name: name.replace(/\s+/g, ' ').trim().slice(0, 20),
    updatedAt: Date.now(),
  });
}

export function clearProfileName(): void {
  const profile = loadProfile();
  saveProfile({ ...profile, name: '', updatedAt: Date.now() });
}

function sanitizeGame(value: unknown): StoredGame | null {
  if (!isRecord(value)) return null;
  const snapshot = parseSnapshot(value.snapshot);
  if (!snapshot) return null;
  if (
    typeof value.id !== 'string' ||
    value.id.length === 0 ||
    value.id.length > 200 ||
    typeof value.savedAt !== 'number' ||
    !Number.isFinite(value.savedAt)
  ) {
    return null;
  }
  const kind: GameKind = value.kind === 'practice' ? 'practice' : 'online';
  const mode: MovementMode = snapshot.mode;
  const hostColor = value.hostColor === 'b' ? 'b' : 'w';
  const guestColor = value.guestColor === 'w' ? 'w' : 'b';
  const myColor = value.myColor === 'b' ? 'b' : 'w';
  const result = value.result;
  if (
    !isRecord(result) ||
    typeof result.type !== 'string' ||
    typeof result.reason !== 'string' ||
    (result.winner !== null && result.winner !== 'w' && result.winner !== 'b')
  ) {
    return null;
  }
  const timeControl =
    isRecord(value.timeControl) &&
    typeof value.timeControl.initialMs === 'number' &&
    typeof value.timeControl.incrementMs === 'number'
      ? {
          initialMs: value.timeControl.initialMs,
          incrementMs: value.timeControl.incrementMs,
        }
      : null;
  return {
    id: value.id,
    kind,
    savedAt: value.savedAt,
    roomCode: typeof value.roomCode === 'string' ? value.roomCode : null,
    mode,
    timeControl,
    hostName: typeof value.hostName === 'string' ? value.hostName.slice(0, 40) : '',
    guestName:
      typeof value.guestName === 'string' ? value.guestName.slice(0, 40) : '',
    hostColor,
    guestColor,
    myColor,
    myName: typeof value.myName === 'string' ? value.myName.slice(0, 40) : '',
    result: {
      type: result.type as GameResult['type'],
      winner: result.winner as Color | null,
      reason: result.reason.slice(0, 80),
    },
    snapshot,
  };
}

export function loadGames(): StoredGame[] {
  const raw = readRaw(GAMES_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeGame)
      .filter((game): game is StoredGame => game !== null)
      .sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

function saveGames(games: StoredGame[]): void {
  writeRaw(GAMES_KEY, JSON.stringify(games.slice(0, MAX_GAMES)));
  emitChange();
}

/** Stores a finished game. Duplicate ids are ignored. */
export function archiveGame(game: StoredGame): boolean {
  const games = loadGames();
  if (games.some((entry) => entry.id === game.id)) return false;
  saveGames([game, ...games].slice(0, MAX_GAMES));
  return true;
}

export function deleteGame(id: string): void {
  saveGames(loadGames().filter((game) => game.id !== id));
}

export function clearGames(): void {
  saveGames([]);
}

export function recordPracticeResult(input: {
  result: GameResult;
  myColor: Color;
}): void {
  const profile = loadProfile();
  const practice = { ...profile.practice };
  practice.games += 1;
  if (!input.result.winner) practice.draws += 1;
  else if (input.result.winner === input.myColor) practice.wins += 1;
  else practice.losses += 1;
  saveProfile({ ...profile, practice, updatedAt: Date.now() });
}

export function recordPuzzleSolved(id: string): void {
  const profile = loadProfile();
  if (profile.puzzleSolvedIds.includes(id)) return;
  saveProfile({
    ...profile,
    puzzleSolvedIds: [...profile.puzzleSolvedIds, id].slice(-500),
    updatedAt: Date.now(),
  });
}

export function computeStats(
  games: StoredGame[],
  profile: PlayerProfile,
): ArchiveStats {
  const online = games.filter((game) => game.kind === 'online');
  let wins = 0;
  let losses = 0;
  let draws = 0;
  for (const game of online) {
    if (!game.result.winner) draws += 1;
    else if (game.result.winner === game.myColor) wins += 1;
    else losses += 1;
  }
  const decided = wins + losses + draws;
  const puzzles = new Set([
    ...profile.puzzleSolvedIds,
    ...readSolvedPuzzleIds(),
  ]).size;
  return {
    games: online.length,
    wins,
    losses,
    draws,
    winRate: decided ? (wins / decided) * 100 : 0,
    puzzles,
    practiceGames: profile.practice.games,
    practiceWins: profile.practice.wins,
  };
}

export function findGame(id: string): StoredGame | null {
  return loadGames().find((game) => game.id === id) ?? null;
}

export function gameResultLabel(game: StoredGame): string {
  if (!game.result.winner) return 'Draw';
  return game.result.winner === game.myColor ? 'Win' : 'Loss';
}

export function opponentName(game: StoredGame): string {
  const opponent =
    game.myColor === game.hostColor ? game.guestName : game.hostName;
  return opponent || 'Opponent';
}
