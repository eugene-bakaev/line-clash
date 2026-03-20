export class Base {
  public hp: number;
  public readonly attackDamage: number;

  constructor(
    public readonly maxHp: number,
    public readonly column: number,
    attackDamage: number = 2,
  ) {
    this.hp = maxHp;
    this.attackDamage = attackDamage;
  }

  /** The column the base attacks (adjacent cell toward the battlefield) */
  get attackColumn(): number {
    // Base at col 0 attacks col 1, base at last col attacks col-1
    return this.column === 0 ? 1 : this.column - 1;
  }

  takeDamage(amount: number): void {
    this.hp = Math.max(0, this.hp - amount);
  }

  isDestroyed(): boolean {
    return this.hp <= 0;
  }
}
