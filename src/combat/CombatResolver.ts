import { Grid } from "../game/Grid";
import { Unit } from "../units/Unit";

export interface AttackEvent {
  attacker: Unit;
  target: Unit;
  damage: number;
}

export interface KillEvent {
  unit: Unit;
  killer: Unit;
}

export interface CombatResult {
  attacks: AttackEvent[];
  kills: KillEvent[];
}

export class CombatResolver {
  resolve(grid: Grid): CombatResult {
    const attacks: AttackEvent[] = [];
    const units = grid.getAllUnits();

    // Collect all attacks (simultaneous — damage applied after all attacks are resolved)
    const pendingDamage = new Map<Unit, { total: number; lastAttacker: Unit }>();

    for (const unit of units) {
      const targetCells = unit.attackPattern.getTargetCells(unit.row, unit.col, unit.direction);

      for (const pos of targetCells) {
        const cell = grid.getCell(pos.row, pos.col);
        if (cell?.unit && cell.unit.owner !== unit.owner) {
          const target = cell.unit;
          const damage = unit.attackPattern.damage;
          attacks.push({ attacker: unit, target, damage });

          const existing = pendingDamage.get(target);
          if (existing) {
            existing.total += damage;
            existing.lastAttacker = unit;
          } else {
            pendingDamage.set(target, { total: damage, lastAttacker: unit });
          }
        }
      }
    }

    // Apply all damage simultaneously
    const kills: KillEvent[] = [];
    for (const [target, { total, lastAttacker }] of pendingDamage) {
      target.takeDamage(total);
      if (target.isDead()) {
        kills.push({ unit: target, killer: lastAttacker });
        grid.removeUnit(target);
      }
    }

    return { attacks, kills };
  }
}
