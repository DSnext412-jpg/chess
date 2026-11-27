import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine, type PromotionPiece } from '../lib/gameEngine';
import {
  AI_LEVELS,
  chooseAiMove,
  type AiLevel,
} from '../lib/engine/ai';
import { archiveGame, recordPracticeResult } from '../lib/archive';
import { createId } from '../lib/id';
import type { Color, GameSnapshot, Square } from '../types/chess';

export interface PracticeConfig {
  color: Color;
  level: AiLevel;
}

const AI_DELAY = 450;

export function usePracticeGame() {
  const engineRef = useRef<GameEngine | null>(null);
  const configRef = useRef<PracticeConfig | null>(null);
  const [config, setConfig] = useState<PracticeConfig | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [thinking, setThinking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const archivedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!config || !snapshot?.result) return;
    const result = snapshot.result;
    if (archivedRef.current) return;
    const id = createId('practice');
    archivedRef.current = id;

    recordPracticeResult({ result, myColor: config.color });

    const engineName = `Engine · ${AI_LEVELS[config.level].name}`;
    archiveGame({
      id,
      kind: 'practice',
      savedAt: Date.now(),
      roomCode: null,
      mode: snapshot.mode,
      timeControl: null,
      hostName: config.color === 'w' ? 'You' : engineName,
      guestName: config.color === 'w' ? engineName : 'You',
      hostColor: 'w',
      guestColor: 'b',
      myColor: config.color,
      myName: 'You',
      result,
      snapshot,
    });
  }, [snapshot, config]);

  useEffect(() => {
    if (!config || !snapshot) return;
    if (snapshot.result) return;
    if (snapshot.turn === config.color) return;
    const fen = snapshot.fen;
    if (!fen) return;

    setThinking(true);
    const timer = setTimeout(() => {
      const engine = engineRef.current;
      if (!engine) return;
      try {
        const move = chooseAiMove(fen, config.level);
        if (move) {
          engine.tryMove(move.from, move.to, move.promotion, engine.getTurn());
        }
      } finally {
        setThinking(false);
        setSnapshot(engine.getSnapshot());
      }
    }, AI_DELAY);

    return () => clearTimeout(timer);
  }, [snapshot, config]);

  const start = useCallback((next: PracticeConfig) => {
    const engine = new GameEngine('standard');
    engineRef.current = engine;
    configRef.current = next;
    archivedRef.current = null;
    setConfig(next);
    setNotice(null);
    setThinking(false);
    setSnapshot(engine.getSnapshot());
  }, []);

  const move = useCallback(
    (from: Square, to: Square, promotion?: PromotionPiece) => {
      const engine = engineRef.current;
      const cfg = configRef.current;
      if (!engine || !cfg) return;
      if (engine.getResult()) return;
      if (engine.getTurn() !== cfg.color) {
        setNotice('Wait for the engine to move.');
        return;
      }
      const outcome = engine.tryMove(from, to, promotion, cfg.color);
      if (!outcome.ok) {
        setNotice(outcome.error);
        return;
      }
      setNotice(null);
      setSnapshot(engine.getSnapshot());
    },
    [],
  );

  const undo = useCallback(() => {
    const engine = engineRef.current;
    const cfg = configRef.current;
    if (!engine || !cfg) return;
    if (!engine.hasUndo()) return;
    engine.undo();
    while (engine.getTurn() !== cfg.color && engine.hasUndo()) {
      engine.undo();
    }
    setNotice(null);
    setSnapshot(engine.getSnapshot());
  }, []);

  const resign = useCallback(() => {
    const engine = engineRef.current;
    const cfg = configRef.current;
    if (!engine || !cfg || engine.getResult()) return;
    engine.endByResignation(cfg.color === 'w' ? 'b' : 'w');
    setSnapshot(engine.getSnapshot());
  }, []);

  const reset = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.reset('standard');
    archivedRef.current = null;
    setNotice(null);
    setSnapshot(engine.getSnapshot());
  }, []);

  const setLevel = useCallback((level: AiLevel) => {
    setConfig((current) => {
      if (!current) return current;
      const next = { ...current, level };
      configRef.current = next;
      return next;
    });
  }, []);

  const back = useCallback(() => {
    configRef.current = null;
    engineRef.current = null;
    archivedRef.current = null;
    setConfig(null);
    setSnapshot(null);
    setThinking(false);
    setNotice(null);
  }, []);

  return {
    config,
    snapshot,
    thinking,
    notice,
    start,
    move,
    undo,
    resign,
    reset,
    setLevel,
    back,
    clearNotice: () => setNotice(null),
  };
}
