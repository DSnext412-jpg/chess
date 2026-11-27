import { useSyncExternalStore } from 'react';
import type { Color, MovementMode, Square, TimeControl } from '../types/chess';
import type { PromotionPiece } from '../lib/gameEngine';
import type { RequestType } from '../types/protocol';
import { sessionManager } from '../session/SessionManager';

export interface SessionActions {
  hostRoom: (
    name: string,
    mode: MovementMode,
    timeControl: TimeControl | null,
  ) => void;
  joinRoom: (code: string, name: string) => void;
  spectateRoom: (code: string, name: string) => void;
  move: (from: Square, to: Square, promotion?: PromotionPiece) => void;
  requestAction: (
    type: RequestType,
    payload?: { mode: MovementMode },
  ) => void;
  respondRequest: (accept: boolean) => void;
  resign: () => void;
  offerDraw: () => void;
  endSession: () => void;
  retry: () => void;
  reset: () => void;
  reconnect: () => void;
  changeWaitingMode: (mode: MovementMode) => void;
  changeWaitingTimeControl: (timeControl: TimeControl | null) => void;
  clearNotice: () => void;
  getInviteLink: () => string;
  getWatchLink: () => string;
}

const actions: SessionActions = {
  hostRoom: (name, mode, timeControl) =>
    sessionManager.hostRoom(name, mode, timeControl),
  joinRoom: (code, name) => sessionManager.joinRoom(code, name),
  spectateRoom: (code, name) => sessionManager.spectateRoom(code, name),
  move: (from, to, promotion) => sessionManager.move(from, to, promotion),
  requestAction: (type, payload) =>
    sessionManager.requestAction(type, payload),
  respondRequest: (accept) => sessionManager.respondRequest(accept),
  resign: () => sessionManager.resign(),
  offerDraw: () => sessionManager.offerDraw(),
  endSession: () => sessionManager.endSession(),
  retry: () => sessionManager.retry(),
  reset: () => sessionManager.reset(),
  reconnect: () => sessionManager.reconnect(),
  changeWaitingMode: (mode) => sessionManager.changeWaitingMode(mode),
  changeWaitingTimeControl: (timeControl) =>
    sessionManager.changeWaitingTimeControl(timeControl),
  clearNotice: () => sessionManager.clearNotice(),
  getInviteLink: () => sessionManager.getInviteLink(),
  getWatchLink: () => sessionManager.getWatchLink(),
};

export function useSession() {
  const state = useSyncExternalStore(
    sessionManager.subscribe,
    sessionManager.getState,
    sessionManager.getState,
  );

  const myColor: Color | null =
    state.role && state.role !== 'spectator'
      ? state.role === 'host'
        ? state.hostColor
        : state.guestColor
      : null;

  return { state, myColor, actions };
}
