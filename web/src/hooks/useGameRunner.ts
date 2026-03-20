import { useCallback, useEffect, useRef, useState } from "react";
import type { GameSnapshot, ServerMessage, ClientMessage } from "@shared/protocol";

export function useGameRunner() {
  const wsRef = useRef<WebSocket | null>(null);
  const mountedRef = useRef(true);
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [allEvents, setAllEvents] = useState<string[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);

  // Spawn selections for both players (controlled locally, sent to server)
  const [p1Spawn, setP1Spawn] = useState<{ unitTypeName: string; row: number } | null>(null);
  const [p2Spawn, setP2Spawn] = useState<{ unitTypeName: string; row: number } | null>(null);
  const [connected, setConnected] = useState(false);

  const sendMessage = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  const handleMessageRef = useRef<(msg: ServerMessage) => void>(() => {});

  handleMessageRef.current = (msg: ServerMessage) => {
    switch (msg.type) {
      case "planningPhase": {
        setIsPlaying(false);
        setIsPlanning(true);
        setP1Spawn(null);
        setP2Spawn(null);
        setSnapshot(msg.snapshot);
        break;
      }
      case "phaseUpdate": {
        setIsPlaying(true);
        setIsPlanning(false);
        setSnapshot(msg.snapshot);
        syncEvents(msg.snapshot);
        break;
      }
      case "spawnUpdate": {
        const spawn = { unitTypeName: msg.unitTypeName, row: msg.row };
        if (msg.playerIndex === 0) setP1Spawn(spawn);
        else setP2Spawn(spawn);
        break;
      }
      case "spawnCleared": {
        if (msg.playerIndex === 0) setP1Spawn(null);
        else setP2Spawn(null);
        break;
      }
      case "gameOver": {
        setIsPlaying(false);
        setIsPlanning(false);
        setSnapshot(msg.snapshot);
        syncEvents(msg.snapshot);
        break;
      }
      case "error": {
        console.error("[GameServer]", msg.message);
        break;
      }
    }
  };

  function syncEvents(snap: GameSnapshot) {
    if (snap.phase === "idle") return;
    setAllEvents((prev) => {
      const turnHeader = `── Turn ${snap.turnNumber} · ${snap.phase} ──`;
      const lastHeaderIdx = prev.findLastIndex((e) => e.startsWith(`── Turn ${snap.turnNumber}`));
      if (lastHeaderIdx >= 0) {
        const before = prev.slice(0, lastHeaderIdx);
        return [...before, turnHeader, ...snap.events];
      }
      return [...prev, turnHeader, ...snap.events];
    });
  }

  useEffect(() => {
    mountedRef.current = true;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    function connect() {
      if (!mountedRef.current) return;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!mountedRef.current) { ws.close(); return; }
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          handleMessageRef.current(JSON.parse(event.data));
        } catch (e) {
          console.error("Failed to parse server message:", e);
        }
      };

      ws.onclose = () => {
        setConnected(false);
        wsRef.current = null;
        if (mountedRef.current) {
          reconnectTimer = setTimeout(connect, 2000);
        }
      };

      ws.onerror = () => ws.close();
    }

    connect();

    return () => {
      mountedRef.current = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  const setP1SpawnAndSend = useCallback((spawn: { unitTypeName: string; row: number } | null) => {
    setP1Spawn(spawn);
    if (spawn) {
      sendMessage({ type: "spawn", playerIndex: 0, unitTypeName: spawn.unitTypeName, row: spawn.row });
    } else {
      sendMessage({ type: "clearSpawn", playerIndex: 0 });
    }
  }, [sendMessage]);

  const setP2SpawnAndSend = useCallback((spawn: { unitTypeName: string; row: number } | null) => {
    setP2Spawn(spawn);
    if (spawn) {
      sendMessage({ type: "spawn", playerIndex: 1, unitTypeName: spawn.unitTypeName, row: spawn.row });
    } else {
      sendMessage({ type: "clearSpawn", playerIndex: 1 });
    }
  }, [sendMessage]);

  const commitTurn = useCallback(() => {
    sendMessage({ type: "commitReady" });
  }, [sendMessage]);

  const reset = useCallback(() => {
    setAllEvents([]);
    sendMessage({ type: "requestReset" });
  }, [sendMessage]);

  return {
    snapshot,
    allEvents,
    isPlaying,
    isPlanning,
    connected,
    p1Spawn,
    p2Spawn,
    setP1Spawn: setP1SpawnAndSend,
    setP2Spawn: setP2SpawnAndSend,
    commitTurn,
    reset,
  };
}
