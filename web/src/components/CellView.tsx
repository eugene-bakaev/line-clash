import type { CellSnapshot, ThreatSide } from "../state/snapshot";
import "./CellView.css";

interface CellViewProps {
  cell: CellSnapshot;
  threat: ThreatSide | undefined;
  isBase: "left" | "right" | null;
  isNewlySpawned: boolean;
  isAttacked: boolean;
  isBaseDamaged: boolean;
}

const UNIT_ABBREV: Record<string, string> = {
  Soldier: "SOL",
  Archer: "ARC",
  Knight: "KNI",
};

export function CellView({ cell, threat, isBase, isNewlySpawned, isAttacked, isBaseDamaged }: CellViewProps) {
  if (isBase) {
    const damageClass = isBaseDamaged ? "cell--base-damaged" : "";
    return (
      <div className={`cell cell--base cell--base-${isBase} ${damageClass}`}>
        <span className="cell__base-icon">🏰</span>
      </div>
    );
  }

  const unit = cell.unit;
  const threatClass = threat ? `cell--threat-${threat}` : "";
  const attackedClass = isAttacked ? "cell--attacked" : "";

  if (unit) {
    const hpPercent = (unit.hp / unit.maxHp) * 100;
    const spawnClass = isNewlySpawned ? "cell--spawning" : "";
    return (
      <div className={`cell cell--unit cell--unit-${unit.ownerSide} ${threatClass} ${spawnClass} ${attackedClass}`}>
        <div className="unit__name">{UNIT_ABBREV[unit.typeName] ?? unit.typeName.slice(0, 3)}</div>
        <div className="unit__hp-bar">
          <div className="unit__hp-fill" style={{ width: `${hpPercent}%` }} />
        </div>
        <div className="unit__hp-text">{unit.hp}hp</div>
      </div>
    );
  }

  return (
    <div className={`cell cell--empty ${threatClass} ${attackedClass}`}>
      <span className="cell__dot">·</span>
    </div>
  );
}
