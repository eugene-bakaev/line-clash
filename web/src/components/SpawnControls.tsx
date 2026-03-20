import { UNIT_LIST } from "@shared/protocol";
import type { PlayerSnapshot } from "../state/snapshot";
import "./SpawnControls.css";

interface SpawnControlsProps {
  player: PlayerSnapshot;
  rows: number;
  currentSpawn: { unitTypeName: string; row: number } | null;
  onSpawn: (unitTypeName: string, row: number) => void;
  onClear: () => void;
  disabled: boolean;
}

export function SpawnControls({ player, rows, currentSpawn, onSpawn, onClear, disabled }: SpawnControlsProps) {
  const isSelected = (unitName: string, row: number) =>
    currentSpawn !== null &&
    currentSpawn.unitTypeName === unitName &&
    currentSpawn.row === row;

  return (
    <div className={`spawn-controls spawn-controls--${player.side}`}>
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="spawn-controls__row">
          {UNIT_LIST.map((unit) => {
            const canAfford = player.resources >= unit.cost;
            const selected = isSelected(unit.name, row);
            return (
              <button
                key={unit.name}
                className={`spawn-btn spawn-btn--${player.side} ${selected ? "spawn-btn--selected" : ""}`}
                disabled={disabled || !canAfford}
                title={`${unit.name} (${unit.cost}💰 ${unit.hp}hp spd:${unit.speed})`}
                onClick={() => {
                  if (selected) {
                    onClear();
                  } else {
                    onSpawn(unit.name, row);
                  }
                }}
              >
                <span className="spawn-btn__name">{unit.abbrev}</span>
                <span className="spawn-btn__cost">{unit.cost}💰</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
