import "./GameControls.css";

interface GameControlsProps {
  isPlaying: boolean;
  isPlanning: boolean;
  isOver: boolean;
  turnNumber: number;
  speed: number;
  onCommit: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export function GameControls({
  isPlaying,
  isPlanning,
  isOver,
  turnNumber,
  speed,
  onCommit,
  onReset,
  onSpeedChange,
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
        <label className="game-controls__speed">
          Speed:
          <select
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
          >
            <option value={2000}>Slow</option>
            <option value={1000}>Normal</option>
            <option value={500}>Fast</option>
            <option value={200}>Turbo</option>
          </select>
        </label>
      </div>
    </div>
  );
}
