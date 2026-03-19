import { Unit } from "../units/Unit";

export class Cell {
  public unit: Unit | null = null;

  constructor(
    public readonly row: number,
    public readonly col: number,
  ) {}

  isEmpty(): boolean {
    return this.unit === null;
  }

  clear(): void {
    this.unit = null;
  }
}
