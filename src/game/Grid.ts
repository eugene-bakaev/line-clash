import { Cell } from "./Cell";
import { Unit } from "../units/Unit";

export class Grid {
  public readonly cells: Cell[][];

  constructor(
    public readonly rows: number,
    public readonly cols: number,
  ) {
    this.cells = [];
    for (let r = 0; r < rows; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < cols; c++) {
        row.push(new Cell(r, c));
      }
      this.cells.push(row);
    }
  }

  getCell(row: number, col: number): Cell | null {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      return null;
    }
    return this.cells[row][col];
  }

  placeUnit(unit: Unit): boolean {
    const cell = this.getCell(unit.row, unit.col);
    if (!cell || !cell.isEmpty()) {
      return false;
    }
    cell.unit = unit;
    return true;
  }

  removeUnit(unit: Unit): void {
    const cell = this.getCell(unit.row, unit.col);
    if (cell && cell.unit === unit) {
      cell.clear();
    }
  }

  moveUnit(unit: Unit, newRow: number, newCol: number): boolean {
    const target = this.getCell(newRow, newCol);
    if (!target || !target.isEmpty()) {
      return false;
    }
    this.removeUnit(unit);
    unit.row = newRow;
    unit.col = newCol;
    target.unit = unit;
    return true;
  }

  getAllUnits(): Unit[] {
    const units: Unit[] = [];
    for (const row of this.cells) {
      for (const cell of row) {
        if (cell.unit) {
          units.push(cell.unit);
        }
      }
    }
    return units;
  }

  getUnitsOwnedBy(owner: unknown): Unit[] {
    return this.getAllUnits().filter((u) => u.owner === owner);
  }
}
