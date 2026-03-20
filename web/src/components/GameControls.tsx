import "./GameControls.css";

interface GameControlsProps {
  isPlaying: boolean;
  isPlanning: boolean;
  isOver: boolean;
  turnNumber: number;
  onCommit: () => void;
  onReset: () => void;
}

export function GameControls({
  isPlaying,
  isPlanning,
  isOver,
  turnNumber,
  onCommit,
  onReset,
}: GameControlsProps) {
  return (
    <div className="game-controls">
      <div className="game-controls__left">
        <button
          className="game-controls__btn game-controls__btn--commit"
          onClick={onCommit}
          disabled={!isPlanning || isOver}
        >
          ⚔ Fight!
        </button>
        <button className="game-controls__btn game-controls__btn--reset" onClick={onReset}>
          ↺ Reset
        </button>
      </div>
      <div className="game-controls__right">
        <span className="game-controls__turn">Turn {turnNumber}</span>
        {isPlaying && <span className="game-controls__playing">Playing...</span>}
      </div>
    </div>
  );
}
