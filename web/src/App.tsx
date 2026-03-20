import { useGameRunner } from "./hooks/useGameRunner";
import { GameBoard } from "./components/GameBoard";
import { PlayerStats } from "./components/PlayerStats";
import { EventLog } from "./components/EventLog";
import { GameControls } from "./components/GameControls";
import { SpawnControls } from "./components/SpawnControls";
import "./App.css";

const PHASE_LABELS: Record<string, string> = {
  idle: "",
  resource: "💰 Resource Phase",
  spawn: "🏗 Spawn Phase",
  move: "🏃 Move Phase",
  attack: "⚔ Attack Phase",
  baseDamage: "🏰 Base Damage Phase",
};

export function App() {
  const {
    snapshot,
    allEvents,
    isPlaying,
    isPlanning,
    connected,
    p1Spawn,
    p2Spawn,
    setP1Spawn,
    setP2Spawn,
    commitTurn,
    reset,
  } = useGameRunner();

  if (!connected || !snapshot) {
    return (
      <div className="app">
        <h1 className="app__title">⚔ Line Clash</h1>
        <div className="app__status">Connecting to server...</div>
      </div>
    );
  }

  const phaseLabel = isPlanning
    ? "⏳ Choose your units!"
    : PHASE_LABELS[snapshot.phase] ?? "";

  const phaseClass = isPlanning ? "planning" : snapshot.phase;

  return (
    <div className="app">
      <h1 className="app__title">⚔ Line Clash</h1>

      <GameControls
        isPlaying={isPlaying}
        isPlanning={isPlanning}
        isOver={snapshot.isOver}
        turnNumber={snapshot.turnNumber}
        onCommit={commitTurn}
        onReset={reset}
      />

      <div className="app__players">
        <PlayerStats player={snapshot.player1} />
        <PlayerStats player={snapshot.player2} />
      </div>

      <div className="app__phase-container">
        {phaseLabel && (
          <div className={`app__phase app__phase--${phaseClass}`}>
            {phaseLabel}
          </div>
        )}
      </div>

      <div className="app__battlefield">
        <SpawnControls
          player={snapshot.player1}
          rows={snapshot.rows}
          currentSpawn={p1Spawn}
          onSpawn={(unitTypeName, row) => setP1Spawn({ unitTypeName, row })}
          onClear={() => setP1Spawn(null)}
          disabled={!isPlanning}
        />
        <GameBoard snapshot={snapshot} />
        <SpawnControls
          player={snapshot.player2}
          rows={snapshot.rows}
          currentSpawn={p2Spawn}
          onSpawn={(unitTypeName, row) => setP2Spawn({ unitTypeName, row })}
          onClear={() => setP2Spawn(null)}
          disabled={!isPlanning}
        />
      </div>

      {snapshot.isOver && snapshot.winnerName && (
        <div className="app__winner">
          🏆 {snapshot.winnerName} wins!
        </div>
      )}

      <EventLog events={allEvents} />
    </div>
  );
}
