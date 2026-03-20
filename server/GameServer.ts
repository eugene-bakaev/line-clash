import { WebSocket } from "ws";
import { Game } from "../src/game/Game";
import { UNIT_TYPES } from "../src/units/UnitType";
import type { SpawnDecision } from "../src/game/TurnManager";
import type { ClientMessage, ServerMessage, GameSnapshot } from "../shared/protocol";
import { takeSnapshot } from "./snapshot";

type GameState = "planning" | "executing" | "game_over";

const PHASE_DELAY_MS = 400;

export class GameServer {
  private game!: Game;
  private state: GameState = "planning";
  private clients = new Set<WebSocket>();
  private spawnDecisions: [SpawnDecision, SpawnDecision] = [null, null];

  constructor() {
    this.resetGame();
  }

  private resetGame(): void {
    this.game = new Game("Player 1", "Player 2", {
      rows: 3,
      cols: 13,
      baseHp: 5,
      resourcePerTurn: 3,
    });
    this.game.logger.verbose = false;
    this.spawnDecisions = [null, null];
    this.state = "planning";
  }

  handleConnection(ws: WebSocket): void {
    this.clients.add(ws);
    // Send current state
    this.send(ws, { type: "planningPhase", snapshot: this.currentSnapshot() });

    ws.on("message", (data) => {
      try {
        const msg: ClientMessage = JSON.parse(data.toString());
        this.handleMessage(msg);
      } catch {
        this.send(ws, { type: "error", message: "Invalid message" });
      }
    });

    ws.on("close", () => {
      this.clients.delete(ws);
    });
  }

  private handleMessage(msg: ClientMessage): void {
    switch (msg.type) {
      case "spawn": {
        if (this.state !== "planning") return;
        const unitType = (UNIT_TYPES as any)[msg.unitTypeName];
        if (!unitType) return;
        const playerIndex = msg.playerIndex as 0 | 1;
        this.spawnDecisions[playerIndex] = { unitType, row: msg.row };
        // Broadcast updated spawn selections
        this.broadcast({ type: "spawnUpdate", playerIndex, unitTypeName: msg.unitTypeName, row: msg.row });
        break;
      }

      case "clearSpawn": {
        if (this.state !== "planning") return;
        const idx = msg.playerIndex as 0 | 1;
        this.spawnDecisions[idx] = null;
        this.broadcast({ type: "spawnCleared", playerIndex: idx });
        break;
      }

      case "commitReady": {
        if (this.state !== "planning") return;
        this.executeTurn();
        break;
      }

      case "requestReset": {
        this.resetGame();
        this.broadcast({ type: "planningPhase", snapshot: this.currentSnapshot() });
        break;
      }
    }
  }

  private executeTurn(): void {
    this.state = "executing";
    const p1Spawn = this.spawnDecisions[0];
    const p2Spawn = this.spawnDecisions[1];

    const prevUnitIds = new Set(this.game.grid.getAllUnits().map((u) => u.id));

    const phases = [
      () => {
        this.game.turnManager.beginTurn();
        this.broadcast({ type: "phaseUpdate", phase: "idle", snapshot: this.currentSnapshot() });
      },
      () => {
        this.game.turnManager.resourcePhase();
        this.broadcast({ type: "phaseUpdate", phase: "resource", snapshot: this.currentSnapshot() });
      },
      () => {
        this.game.turnManager.spawnPhase(p1Spawn, p2Spawn);
        const currentIds = new Set(this.game.grid.getAllUnits().map((u) => u.id));
        const newlySpawned = [...currentIds].filter((id) => !prevUnitIds.has(id));
        this.broadcast({
          type: "phaseUpdate",
          phase: "spawn",
          snapshot: takeSnapshot(this.game, "spawn", { newlySpawned }),
        });
      },
      () => {
        this.game.turnManager.movePhase();
        this.broadcast({ type: "phaseUpdate", phase: "move", snapshot: this.currentSnapshot() });
      },
      () => {
        const result = this.game.turnManager.attackPhase();
        const attackedCells = new Set<string>();
        for (const a of result.attacks) {
          attackedCells.add(`${a.target.row},${a.target.col}`);
        }
        const killedUnits = result.kills.map((k) => k.unit.id);
        this.broadcast({
          type: "phaseUpdate",
          phase: "attack",
          snapshot: takeSnapshot(this.game, "attack", { attackedCells, killedUnits }),
        });
      },
      () => {
        const p1HpBefore = this.game.player1.base.hp;
        const p2HpBefore = this.game.player2.base.hp;
        const winner = this.game.turnManager.baseDamagePhase();
        const damagedBases = new Set<string>();
        if (this.game.player1.base.hp < p1HpBefore) {
          for (let r = 0; r < this.game.grid.rows; r++) {
            damagedBases.add(`${r},${this.game.player1.base.column}`);
          }
        }
        if (this.game.player2.base.hp < p2HpBefore) {
          for (let r = 0; r < this.game.grid.rows; r++) {
            damagedBases.add(`${r},${this.game.player2.base.column}`);
          }
        }
        if (winner) {
          (this.game as any).winner = winner;
        }

        const snap = takeSnapshot(this.game, "baseDamage", { damagedBases });

        if (this.game.isOver()) {
          this.state = "game_over";
          this.broadcast({ type: "gameOver", snapshot: snap });
        } else {
          this.broadcast({ type: "phaseUpdate", phase: "baseDamage", snapshot: snap });
          this.spawnDecisions = [null, null];
          this.state = "planning";
          this.broadcast({ type: "planningPhase", snapshot: snap });
        }
      },
    ];

    let i = 0;
    const runNext = () => {
      if (i < phases.length) {
        phases[i]();
        i++;
        if (i < phases.length) {
          setTimeout(runNext, PHASE_DELAY_MS);
        }
      }
    };
    runNext();
  }

  private currentSnapshot(): GameSnapshot {
    return takeSnapshot(this.game);
  }

  private send(ws: WebSocket, msg: ServerMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  private broadcast(msg: ServerMessage): void {
    const data = JSON.stringify(msg);
    for (const ws of this.clients) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(data);
      }
    }
  }
}
