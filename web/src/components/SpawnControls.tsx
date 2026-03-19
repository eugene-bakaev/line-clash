import { UNIT_TYPES } from "@engine/units/UnitType";
import type { UnitType } from "@engine/units/UnitType";
import type { SpawnDecision } from "@engine/game/TurnManager";
import type { PlayerSnapshot } from "../state/snapshot";
import "./SpawnControls.css";

interface SpawnControlsProps {
  player: PlayerSnapshot;
  rows: number;
  currentSpawn: SpawnDecision;
  onSpawn: (decision: SpawnDecision) => void;
  disabled: boolean;
}

const UNIT_LIST: { type: UnitType; abbrev: string }[] = [
  { type: UNIT_TYPES.Soldier, abbrev: "SOL" },
  { type: UNIT_TYPES.Archer, abbrev: "ARC" },
  { type: UNIT_TYPES.Knight, abbrev: "KNI" },
];

export function SpawnControls({ player, rows, currentSpawn, onSpawn, disabled }: SpawnControlsProps) {
  const isSelected = (unitType: UnitType, row: number) =>
    currentSpawn !== null &&
    currentSpawn.unitType === unitType &&
    currentSpawn.row === row;

  return (
    <div className={`spawn-controls spawn-controls--${player.side}`}>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="spawn-controls__row">
          {UNIT_LIST.map(({ type, abbrev }) => {
            const canAfford = player.resources >= type.cost;
            const selected = isSelected(type, row);
            return (
              <button
                key={type.name}
                className={`spawn-btn spawn-btn--${player.side} ${selected ? "spawn-btn--selected" : ""}`}
                disabled={disabled || !canAfford}
                title={`${type.name} (${type.cost}💰 ${type.hp}hp spd:${type.speed})`}
                onClick={() => {
                  if (selected) {
                    onSpawn(null); // deselect
                  } else {
                    onSpawn({ unitType: type, row });
                  }
                }}
              >
                <span className="spawn-btn__name">{abbrev}</span>
                <span className="spawn-btn__cost">{type.cost}💰</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
