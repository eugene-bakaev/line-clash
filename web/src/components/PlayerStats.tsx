import type { PlayerSnapshot } from "../state/snapshot";
import "./PlayerStats.css";

interface PlayerStatsProps {
  player: PlayerSnapshot;
}

export function PlayerStats({ player }: PlayerStatsProps) {
  const hpPercent = (player.baseHp / player.baseMaxHp) * 100;

  return (
    <div className={`player-stats player-stats--${player.side}`}>
      <div className="player-stats__name">{player.name}</div>
      <div className="player-stats__hp">
        <div className="player-stats__hp-bar">
          <div
            className="player-stats__hp-fill"
            style={{ width: `${hpPercent}%` }}
          />
        </div>
        <span className="player-stats__hp-text">
          {player.baseHp}/{player.baseMaxHp}
        </span>
      </div>
      <div className="player-stats__resources">
        <span className="player-stats__resource-icon">💰</span>
        {player.resources}
      </div>
    </div>
  );
}
