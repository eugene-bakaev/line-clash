import { Base } from "../base/Base";

export type Side = "left" | "right";

export class Player {
  public resources: number = 0;

  constructor(
    public readonly name: string,
    public readonly side: Side,
    public readonly base: Base,
  ) {}

  get direction(): number {
    return this.side === "left" ? 1 : -1;
  }

  get spawnCol(): number {
    return this.side === "left" ? this.base.column + 1 : this.base.column - 1;
  }

  gainResources(amount: number): void {
    this.resources += amount;
  }

  spendResources(amount: number): boolean {
    if (this.resources < amount) return false;
    this.resources -= amount;
    return true;
  }

  canAfford(cost: number): boolean {
    return this.resources >= cost;
  }
}
