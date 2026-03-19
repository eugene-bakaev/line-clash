import type { GameSnapshot } from "../state/snapshot";
import { CellView } from "./CellView";
import "./GameBoard.css";

interface GameBoardProps {
  snapshot: GameSnapshot;
}

export function GameBoard({ snapshot }: GameBoardProps) {
  const { grid, cols, player1, player2, threatMap, newlySpawned, attackedCells, damagedBases } = snapshot;

  const newlySpawnedSet = new Set(newlySpawned);

  return (
    <div
      className="game-board"
      style={{ "--cols": cols } as React.CSSProperties}
    >
      {grid.flatMap((row) =>
        row.map((cell) => {
          let isBase: "left" | "right" | null = null;
          if (cell.col === player1.baseColumn) isBase = "left";
          else if (cell.col === player2.baseColumn) isBase = "right";

          const threat = threatMap[`${cell.row},${cell.col}`];
          const isNewlySpawned = cell.unit ? newlySpawnedSet.has(cell.unit.id) : false;
          const isAttacked = attackedCells.has(`${cell.row},${cell.col}`);
          const isBaseDamaged = damagedBases.has(`${cell.row},${cell.col}`);

          return (
            <CellView
              key={`${cell.row}-${cell.col}`}
              cell={cell}
              threat={threat}
              isBase={isBase}
              isNewlySpawned={isNewlySpawned}
              isAttacked={isAttacked}
              isBaseDamaged={isBaseDamaged}
            />
          );
        }),
      )}
    </div>
  );
}
