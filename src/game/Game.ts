import { Grid } from "./Grid";
import { Player } from "./Player";
import { Base } from "../base/Base";
import { TurnManager, SpawnDecision } from "./TurnManager";
import { GameLogger } from "../logger/GameLogger";

export interface GameConfig {
  rows: number;
  cols: number;
  baseHp: number;
  resourcePerTurn: number;
}

const DEFAULT_CONFIG: GameConfig = {
  rows: 3,
  cols: 13,
  baseHp: 10,
  resourcePerTurn: 3,
};

export class Game {
  public readonly grid: Grid;
  public readonly player1: Player;
  public readonly player2: Player;
  public readonly turnManager: TurnManager;
  public readonly logger: GameLogger;
  private winner: Player | null = null;

  constructor(
    p1Name: string,
    p2Name: string,
    config: Partial<GameConfig> = {},
  ) {
    const cfg = { ...DEFAULT_CONFIG, ...config };
    this.logger = new GameLogger();

    this.grid = new Grid(cfg.rows, cfg.cols);

    const base1 = new Base(cfg.baseHp, 0);
    const base2 = new Base(cfg.baseHp, cfg.cols - 1);

    this.player1 = new Player(p1Name, "left", base1);
    this.player2 = new Player(p2Name, "right", base2);

    this.turnManager = new TurnManager(
      this.grid,
      this.player1,
      this.player2,
      this.logger,
      cfg.resourcePerTurn,
    );

    console.log(`⚔ Line Clash: ${p1Name} vs ${p2Name}`);
    console.log(`  Grid: ${cfg.rows} rows × ${cfg.cols} cols | Base HP: ${cfg.baseHp}`);
  }

  executeTurn(p1Spawn: SpawnDecision, p2Spawn: SpawnDecision): boolean {
    if (this.winner) return true;

    this.winner = this.turnManager.executeTurn(p1Spawn, p2Spawn);
    this.logger.renderGrid(this.grid, this.player1, this.player2, this.turnManager.getTurnNumber());

    if (this.winner) {
      this.logger.gameOver(this.winner);
      return true;
    }
    return false;
  }

  isOver(): boolean {
    return this.winner !== null;
  }

  getWinner(): Player | null {
    return this.winner;
  }
}
