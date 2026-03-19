export class Base {
  public hp: number;

  constructor(
    public readonly maxHp: number,
    public readonly column: number,
  ) {
    this.hp = maxHp;
  }

  takeDamage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
  }

  isDestroyed(): boolean {
    return this.hp <= 0;
  }
}
