import { useCallback, useEffect, useRef, useState } from "react";
import { Game } from "@engine/game/Game";
import type { SpawnDecision } from "@engine/game/TurnManager";
import { GameSnapshot, takeSnapshot } from "../state/snapshot";

type PhaseStep =
  | { type: "beginTurn" }
  | { type: "resource" }
  | { type: "spawn"; p1: SpawnDecision; p2: SpawnDecision }
  | { type: "move" }
  | { type: "attack" }
  | { type: "baseDamage" };

export function useGameRunner() {
  const gameRef = useRef<Game | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [allEvents, setAllEvents] = useState<string[]>([]);

  // Phase queue for stepping through a turn
  const phaseQueue = useRef<PhaseStep[]>([]);
  const prevUnitIds = useRef<Set<number>>(new Set());

  // Player spawn selections (set by UI, consumed when turn starts)
  const [p1Spawn, setP1Spawn] = useState<SpawnDecision>(null);
  const [p2Spawn, setP2Spawn] = useState<SpawnDecision>(null);

  // Whether we're in the planning window (between turns, waiting for players)
  const [isPlanning, setIsPlanning] = useState(false);

  const initGame = useCallback(() => {
    const g = new Game("Alice", "Bob", {
      rows: 3,
      cols: 13,
      baseHp: 5,
      resourcePerTurn: 3,
    });
    g.logger.verbose = false;
    gameRef.current = g;
    phaseQueue.current = [];
    prevUnitIds.current = new Set();
    setAllEvents([]);
    setIsPlaying(false);
    setIsPlanning(true);
    setP1Spawn(null);
    setP2Spawn(null);
    setSnapshot(takeSnapshot(g));
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  /** Commit both players' choices and start the turn phases */
  const commitTurn = useCallback(() => {
    const game = gameRef.current;
    if (!game || game.isOver()) return;

    phaseQueue.current = [
      { type: "beginTurn" },
      { type: "resource" },
      { type: "spawn", p1: p1Spawn, p2: p2Spawn },
      { type: "move" },
      { type: "attack" },
      { type: "baseDamage" },
    ];
    setIsPlanning(false);
    setP1Spawn(null);
    setP2Spawn(null);
    setIsPlaying(true);
  }, [p1Spawn, p2Spawn]);

  const executeNextPhase = useCallback(() => {
    const game = gameRef.current;
    if (!game || game.isOver()) {
      setIsPlaying(false);
      return;
    }

    // If no phases queued, go back to planning
    if (phaseQueue.current.length === 0) {
      setIsPlaying(false);
      if (!game.isOver()) {
        setIsPlanning(true);
      }
      return;
    }

    const step = phaseQueue.current.shift()!;

    switch (step.type) {
      case "beginTurn": {
        prevUnitIds.current = new Set(game.grid.getAllUnits().map((u) => u.id));
        game.turnManager.beginTurn();
        setSnapshot(takeSnapshot(game, "idle"));
        break;
      }
      case "resource": {
        game.turnManager.resourcePhase();
        const snap = takeSnapshot(game, "resource");
        setSnapshot(snap);
        syncEvents(snap);
        break;
      }
      case "spawn": {
        game.turnManager.spawnPhase(step.p1, step.p2);
        const currentIds = new Set(game.grid.getAllUnits().map((u) => u.id));
        const newlySpawned = [...currentIds].filter((id) => !prevUnitIds.current.has(id));
        prevUnitIds.current = currentIds;
        const snap = takeSnapshot(game, "spawn", { newlySpawned });
        setSnapshot(snap);
        syncEvents(snap);
        break;
      }
      case "move": {
        game.turnManager.movePhase();
        const snap = takeSnapshot(game, "move");
        setSnapshot(snap);
        syncEvents(snap);
        break;
      }
      case "attack": {
        const result = game.turnManager.attackPhase();
        const attackedCells = new Set<string>();
        for (const a of result.attacks) {
          attackedCells.add(`${a.target.row},${a.target.col}`);
        }
        const killedUnits = result.kills.map((k) => k.unit.id);
        const snap = takeSnapshot(game, "attack", { attackedCells, killedUnits });
        setSnapshot(snap);
        syncEvents(snap);
        break;
      }
      case "baseDamage": {
        const p1HpBefore = game.player1.base.hp;
        const p2HpBefore = game.player2.base.hp;
        const winner = game.turnManager.baseDamagePhase();
        const damagedBases = new Set<string>();
        if (game.player1.base.hp < p1HpBefore) {
          for (let r = 0; r < game.grid.rows; r++) {
            damagedBases.add(`${r},${game.player1.base.column}`);
          }
        }
        if (game.player2.base.hp < p2HpBefore) {
          for (let r = 0; r < game.grid.rows; r++) {
            damagedBases.add(`${r},${game.player2.base.column}`);
          }
        }
        if (winner) {
          (game as any).winner = winner;
        }
        game.logger.renderGrid(game.grid, game.player1, game.player2, game.turnManager.getTurnNumber());
        const snap = takeSnapshot(game, "baseDamage", { damagedBases });
        setSnapshot(snap);
        syncEvents(snap);
        if (game.isOver()) {
          setIsPlaying(false);
          setIsPlanning(false);
        }
        break;
      }
    }
  }, []);

  const syncEvents = (snap: GameSnapshot) => {
    setAllEvents((prev) => {
      const turnHeader = `── Turn ${snap.turnNumber} · ${snap.phase} ──`;
      const lastHeaderIdx = prev.findLastIndex((e) => e.startsWith(`── Turn ${snap.turnNumber}`));
      if (lastHeaderIdx >= 0) {
        const before = prev.slice(0, lastHeaderIdx);
        return [...before, turnHeader, ...snap.events];
      }
      return [...prev, turnHeader, ...snap.events];
    });
  };

  const executeRef = useRef(executeNextPhase);
  executeRef.current = executeNextPhase;

  useEffect(() => {
    if (!isPlaying) return;
    const phaseDelay = Math.max(150, speed / 5);
    const id = setInterval(() => {
      executeRef.current();
    }, phaseDelay);
    return () => clearInterval(id);
  }, [isPlaying, speed]);

  return {
    snapshot,
    allEvents,
    isPlaying,
    isPlanning,
    speed,
    p1Spawn,
    p2Spawn,
    setP1Spawn,
    setP2Spawn,
    commitTurn,
    reset: initGame,
    setSpeed,
  };
}
