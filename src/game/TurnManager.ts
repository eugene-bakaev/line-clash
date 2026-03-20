import { Grid } from "./Grid";
import { Player } from "./Player";
import { Unit } from "../units/Unit";
import { CombatResolver, CombatResult } from "../combat/CombatResolver";
import { GameLogger } from "../logger/GameLogger";
import { UnitType } from "../units/UnitType";
import { UnitFactory } from "../units/UnitFactory";

export interface SpawnAction {
  unitType: UnitType;
  row: number;
}

export type SpawnDecision = SpawnAction | null;

export type PhaseName = "resource" | "spawn" | "move" | "attack" | "baseDamage";

export class TurnManager {
  private turnNumber = 0;
  private readonly combatResolver = new CombatResolver();
  private readonly unitFactory = new UnitFactory();

  constructor(
    private readonly grid: Grid,
    private readonly player1: Player,
    private readonly player2: Player,
    private readonly logger: GameLogger,
    private readonly resourcePerTurn: number = 3,
  ) {}

  executeTurn(p1Spawn: SpawnDecision, p2Spawn: SpawnDecision): Player | null {
    this.turnNumber++;
    this.logger.turnStart(this.turnNumber);

    this.resourcePhase();
    this.spawnPhase(p1Spawn, p2Spawn);
    this.movePhase();
    this.attackPhase();
    return this.baseDamagePhase();
  }

  /** Start a new turn (increment counter, reset logger). Call phases individually after this. */
  beginTurn(): void {
    this.turnNumber++;
    this.logger.turnStart(this.turnNumber);
  }

  resourcePhase(): void {
    this.logger.phase("Resource");
    this.player1.gainResources(this.resourcePerTurn);
    this.player2.gainResources(this.resourcePerTurn);
    this.logger.resourceGain(this.player1, this.resourcePerTurn);
    this.logger.resourceGain(this.player2, this.resourcePerTurn);
  }

  spawnPhase(p1Spawn: SpawnDecision, p2Spawn: SpawnDecision): void {
    this.logger.phase("Spawn");
    this.trySpawn(this.player1, p1Spawn);
    this.trySpawn(this.player2, p2Spawn);
  }

  private trySpawn(player: Player, decision: SpawnDecision): void {
    if (!decision) {
      this.logger.spawnPass(player);
      return;
    }

    if (!player.canAfford(decision.unitType.cost)) {
      this.logger.spawnPass(player);
      return;
    }

    const unit = this.unitFactory.create(decision.unitType, player, decision.row);
    if (this.grid.placeUnit(unit)) {
      player.spendResources(decision.unitType.cost);
      this.logger.unitSpawned(unit);
    } else {
      this.logger.spawnPass(player);
    }
  }

  movePhase(): void {
    this.logger.phase("Move");
    const units = this.grid.getAllUnits();

    // Sort so units closer to enemy base move first (avoid collisions)
    units.sort((a, b) => {
      if (a.direction === 1) return b.col - a.col; // right-movers: highest col first
      return a.col - b.col; // left-movers: lowest col first
    });

    for (const unit of units) {
      this.moveUnit(unit);
    }
  }

  private moveUnit(unit: Unit): void {
    const fromCol = unit.col;
    let moved = false;

    for (let step = 0; step < unit.speed; step++) {
      const newCol = unit.col + unit.direction;

      // Stop at enemy base column (don't go past it)
      const enemyBase = unit.direction === 1 ? this.player2.base : this.player1.base;
      if (newCol === enemyBase.column) {
        // Unit has reached the enemy base — stay at current position
        break;
      }

      if (this.grid.moveUnit(unit, unit.row, newCol)) {
        moved = true;
      } else {
        break; // blocked
      }
    }

    if (moved) {
      this.logger.unitMoved(unit, fromCol);
    } else {
      this.logger.unitBlocked(unit);
    }
  }

  attackPhase(): CombatResult {
    this.logger.phase("Attack");
    const result = this.combatResolver.resolve(this.grid);

    for (const attack of result.attacks) {
      this.logger.attack(attack);
    }
    for (const kill of result.kills) {
      this.logger.kill(kill);
    }

    if (result.attacks.length === 0) {
      console.log("    No combat");
    }

    return result;
  }

  baseDamagePhase(): Player | null {
    this.logger.phase("Base Damage");

    // 1) Bases attack adjacent enemy units first
    this.baseAttacks(this.player1);
    this.baseAttacks(this.player2);

    // 2) Surviving units adjacent to enemy base deal damage
    let anyDamage = false;
    const units = this.grid.getAllUnits();
    for (const unit of units) {
      const enemyBase = unit.direction === 1 ? this.player2.base : this.player1.base;
      if (unit.col + unit.direction === enemyBase.column) {
        const damage = 1;
        enemyBase.takeDamage(damage);
        this.logger.baseDamage(enemyBase, unit, damage);
        anyDamage = true;
      }
    }

    if (!anyDamage) {
      this.logger.noBaseDamage();
    }

    if (this.player2.base.isDestroyed()) return this.player1;
    if (this.player1.base.isDestroyed()) return this.player2;
    return null;
  }

  private baseAttacks(player: Player): void {
    const base = player.base;
    const attackCol = base.attackColumn;

    for (let r = 0; r < this.grid.rows; r++) {
      const cell = this.grid.getCell(r, attackCol);
      if (cell?.unit && cell.unit.owner !== player) {
        const target = cell.unit;
        target.takeDamage(base.attackDamage);
        this.logger.baseAttack(player, target, base.attackDamage);
        if (target.isDead()) {
          this.logger.kill({ unit: target, killer: target }); // killed by base
          this.grid.removeUnit(target);
        }
      }
    }
  }

  getTurnNumber(): number {
    return this.turnNumber;
  }
}
