export interface Offset {
  dRow: number;
  dCol: number;
}

export class AttackPattern {
  constructor(
    public readonly offsets: Offset[],
    public readonly damage: number,
  ) {}

  getTargetCells(row: number, col: number, direction: number): { row: number; col: number }[] {
    return this.offsets.map((offset) => ({
      row: row + offset.dRow,
      col: col + offset.dCol * direction,
    }));
  }
}
