import { AttackPattern } from "../combat/AttackPattern";

export class UnitType {
  constructor(
    public readonly name: string,
    public readonly cost: number,
    public readonly hp: number,
    public readonly speed: number,
    public readonly attackPattern: AttackPattern,
  ) {}
}

export const UNIT_TYPES = {
  Soldier: new UnitType("Soldier", 2, 3, 1, new AttackPattern([{ dRow: 0, dCol: 1 }], 2)),
  Archer: new UnitType("Archer", 3, 2, 1, new AttackPattern([{ dRow: 0, dCol: 3 }], 2)),
  Knight: new UnitType(
    "Knight",
    5,
    5,
    2,
    new AttackPattern(
      [
        { dRow: 0, dCol: 1 },
        { dRow: 1, dCol: 0 },
        { dRow: -1, dCol: 0 },
        { dRow: 0, dCol: -1 },
      ],
      3,
    ),
  ),
} as const;
