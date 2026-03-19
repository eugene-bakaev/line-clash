import { Game } from "@engine/game/Game";
import { Unit } from "@engine/units/Unit";
import type { PhaseName } from "@engine/game/TurnManager";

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
  /** Unit IDs that were just spawned this phase */
  newlySpawned: number[];
  /** Cell keys "row,col" where attacks just landed */
  attackedCells: Set<string>;
  /** Unit IDs that just died */
  killedUnits: number[];
  /** Cell keys "row,col" of bases being damaged */
  damagedBases: Set<string>;
}

function snapshotUnit(unit: Unit): UnitSnapshot {
  return {
    id: unit.id,
    typeName: unit.type.name,
    ownerSide: unit.owner.side,
    hp: unit.hp,
    maxHp: unit.type.hp,
    row: unit.row,
    col: unit.col,
    direction: unit.direction,
  };
}

function snapshotPlayer(player: import("@engine/game/Player").Player): PlayerSnapshot {
  return {
    name: player.name,
    side: player.side,
    resources: player.resources,
    baseHp: player.base.hp,
    baseMaxHp: player.base.maxHp,
    baseColumn: player.base.column,
  };
}

export function computeThreatMap(game: Game): Record<string, ThreatSide> {
  const map: Record<string, ThreatSide> = {};
  const units = game.grid.getAllUnits();

  for (const unit of units) {
    const side: "p1" | "p2" = unit.owner === game.player1 ? "p1" : "p2";
    const targets = unit.attackPattern.getTargetCells(unit.row, unit.col, unit.direction);

    for (const t of targets) {
      if (t.row < 0 || t.row >= game.grid.rows || t.col < 0 || t.col >= game.grid.cols) continue;
      const key = `${t.row},${t.col}`;
      const existing = map[key];
      if (existing && existing !== side) {
        map[key] = "both";
      } else if (!existing) {
        map[key] = side;
      }
    }
  }

  return map;
}

export function takeSnapshot(
  game: Game,
  phase: PhaseName | "idle" = "idle",
  extras: {
    newlySpawned?: number[];
    attackedCells?: Set<string>;
    killedUnits?: number[];
    damagedBases?: Set<string>;
  } = {},
): GameSnapshot {
  const grid: CellSnapshot[][] = [];
  for (let r = 0; r < game.grid.rows; r++) {
    const row: CellSnapshot[] = [];
    for (let c = 0; c < game.grid.cols; c++) {
      const cell = game.grid.getCell(r, c)!;
      row.push({
        row: r,
        col: c,
        unit: cell.unit ? snapshotUnit(cell.unit) : null,
      });
    }
    grid.push(row);
  }

  const winner = game.getWinner();

  return {
    turnNumber: game.turnManager.getTurnNumber(),
    phase,
    isOver: game.isOver(),
    winnerName: winner ? winner.name : null,
    grid,
    rows: game.grid.rows,
    cols: game.grid.cols,
    player1: snapshotPlayer(game.player1),
    player2: snapshotPlayer(game.player2),
    events: [...(game.logger as any).turnEvents],
    threatMap: computeThreatMap(game),
    newlySpawned: extras.newlySpawned ?? [],
    attackedCells: extras.attackedCells ?? new Set(),
    killedUnits: extras.killedUnits ?? [],
    damagedBases: extras.damagedBases ?? new Set(),
  };
}
