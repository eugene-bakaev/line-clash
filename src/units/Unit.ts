import { UnitType } from "./UnitType";
import type { Player } from "../game/Player";

let nextId = 1;

export class Unit {
  public readonly id: number;
  public hp: number;
  public row: number;
  public col: number;

  constructor(
    public readonly type: UnitType,
    public readonly owner: Player,
    public readonly direction: number, // +1 = right, -1 = left
    row: number,
    col: number,
  ) {
    this.id = nextId++;
    this.hp = type.hp;
    this.row = row;
    this.col = col;
  }

  get speed(): number {
    return this.type.speed;
  }

  get attackPattern() {
    return this.type.attackPattern;
  }

  takeDamage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
  }

  isDead(): boolean {
    return this.hp <= 0;
  }
}
