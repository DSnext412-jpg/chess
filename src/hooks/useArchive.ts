import { useEffect, useRef, useState } from 'react';
import type { SessionState } from '../session/SessionManager';
import {
  ARCHIVE_EVENT,
  archiveGame,
  loadGames,
  loadProfile,
  type PlayerProfile,
  type StoredGame,
} from '../lib/archive';

/**
 * Reads the locally stored profile and game archive, and keeps the view in
 * sync when either changes (including from another tab).
 */
export function useArchive() {
  const [games, setGames] = useState<StoredGame[]>(() => loadGames());
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());

  useEffect(() => {
    const refresh = () => {
      setGames(loadGames());
      setProfile(loadProfile());
    };
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key.startsWith('chess-session:')
      ) {
        refresh();
      }
    };
    window.addEventListener(ARCHIVE_EVENT, refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(ARCHIVE_EVENT, refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return { games, profile };
}

/**
 * Persists the result of the current online game once, the moment it ends.
 * The id is derived from the room and final position so a reload cannot
 * create a duplicate entry.
 */
export function useSessionArchive(state: SessionState) {
  const archivedRef = useRef<string | null>(null);
  const {
    roomCode,
    role,
    hostName,
    guestName,
    hostColor,
    guestColor,
    timeControl,
    snapshot,
  } = state;

  useEffect(() => {
    const result = snapshot.result;
    if (!result || !roomCode || !role) return;
    if (role === 'spectator') return;

    const id = `online:${roomCode}:${snapshot.history.length}:${result.type}:${
      result.winner ?? 'draw'
    }`;
    if (archivedRef.current === id) return;
    archivedRef.current = id;

    const isHost = role === 'host';
    archiveGame({
      id,
      kind: 'online',
      savedAt: Date.now(),
      roomCode,
      mode: snapshot.mode,
      timeControl,
      hostName,
      guestName,
      hostColor,
      guestColor,
      myColor: isHost ? hostColor : guestColor,
      myName: isHost ? hostName : guestName,
      result,
      snapshot,
    });
  }, [
    snapshot,
    roomCode,
    role,
    hostName,
    guestName,
    hostColor,
    guestColor,
    timeControl,
  ]);
}
