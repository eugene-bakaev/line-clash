import { UNIT_TYPES } from "@engine/units/UnitType";
import type { SpawnDecision } from "@engine/game/TurnManager";

const S = UNIT_TYPES.Soldier;
const A = UNIT_TYPES.Archer;
const K = UNIT_TYPES.Knight;

export const demoScript: [SpawnDecision, SpawnDecision][] = [
  [{ unitType: S, row: 1 }, { unitType: S, row: 1 }],
  [{ unitType: A, row: 0 }, null],
  [{ unitType: S, row: 2 }, { unitType: K, row: 1 }],
  [null, null],
  [{ unitType: S, row: 1 }, { unitType: A, row: 0 }],
  [null, null],
  [null, null],
  [{ unitType: S, row: 0 }, { unitType: S, row: 2 }],
  [{ unitType: A, row: 2 }, { unitType: S, row: 0 }],
  [null, null],
  [{ unitType: K, row: 1 }, null],
  [null, { unitType: K, row: 1 }],
  [null, null],
  [null, null],
  [{ unitType: S, row: 0 }, { unitType: S, row: 0 }],
  [{ unitType: S, row: 2 }, { unitType: S, row: 2 }],
  [{ unitType: A, row: 1 }, { unitType: A, row: 1 }],
  [null, null],
  [{ unitType: S, row: 0 }, null],
  [null, { unitType: S, row: 2 }],
  [null, null],
  [{ unitType: K, row: 1 }, { unitType: K, row: 1 }],
  [null, null],
  [null, null],
  [{ unitType: S, row: 0 }, { unitType: S, row: 0 }],
  [{ unitType: S, row: 1 }, { unitType: S, row: 1 }],
  [{ unitType: S, row: 2 }, { unitType: S, row: 2 }],
  [{ unitType: A, row: 0 }, { unitType: A, row: 2 }],
  [null, null],
  [null, null],
  [{ unitType: K, row: 1 }, { unitType: K, row: 1 }],
  [null, null],
  [null, null],
  [null, null],
  [null, null],
  [{ unitType: S, row: 0 }, { unitType: S, row: 2 }],
  [{ unitType: S, row: 2 }, { unitType: S, row: 0 }],
  [null, null],
  [null, null],
  [null, null],
];
