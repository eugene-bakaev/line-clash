// ─── Snapshot types (serializable over JSON) ───

export interface UnitSnapshot {
  id: number;
  typeName: string;
  ownerSide: "left" | "right";
  hp: number;
  maxHp: number;
  row: number;
  col: number;
  direction: number;
}

export interface CellSnapshot {
  row: number;
  col: number;
  unit: UnitSnapshot | null;
}

export interface PlayerSnapshot {
  name: string;
  side: "left" | "right";
  resources: number;
  baseHp: number;
  baseMaxHp: number;
  baseColumn: number;
}

export type ThreatSide = "p1" | "p2" | "both";
export type PhaseName = "resource" | "spawn" | "move" | "attack" | "baseDamage";

export interface GameSnapshot {
  turnNumber: number;
  phase: PhaseName | "idle";
  isOver: boolean;
  winnerName: string | null;
  grid: CellSnapshot[][];
  rows: number;
  cols: number;
  player1: PlayerSnapshot;
  player2: PlayerSnapshot;
  events: string[];
  threatMap: Record<string, ThreatSide>;
  newlySpawned: number[];
  attackedCells: string[];
  killedUnits: number[];
  damagedBases: string[];
}

// ─── Unit info for client display (no engine dependency) ───

export interface UnitInfo {
  name: string;
  abbrev: string;
  cost: number;
  hp: number;
  speed: number;
}

export const UNIT_LIST: UnitInfo[] = [
  { name: "Soldier", abbrev: "SOL", cost: 2, hp: 3, speed: 1 },
  { name: "Archer", abbrev: "ARC", cost: 3, hp: 2, speed: 1 },
  { name: "Knight", abbrev: "KNI", cost: 5, hp: 5, speed: 2 },
];

// ─── Client → Server messages ───

export type ClientMessage =
  | { type: "spawn"; playerIndex: number; unitTypeName: string; row: number }
  | { type: "clearSpawn"; playerIndex: number }
  | { type: "commitReady" }
  | { type: "requestReset" };

// ─── Server → Client messages ───

export type ServerMessage =
  | { type: "planningPhase"; snapshot: GameSnapshot }
  | { type: "phaseUpdate"; phase: PhaseName | "idle"; snapshot: GameSnapshot }
  | { type: "spawnUpdate"; playerIndex: number; unitTypeName: string; row: number }
  | { type: "spawnCleared"; playerIndex: number }
  | { type: "gameOver"; snapshot: GameSnapshot }
  | { type: "error"; message: string };
