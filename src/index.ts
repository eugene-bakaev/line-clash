import { Game } from "./game/Game";
import { UNIT_TYPES } from "./units/UnitType";
import { SpawnDecision } from "./game/TurnManager";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const game = new Game("Alice", "Bob", {
  rows: 3,
  cols: 13,
  baseHp: 3,
  resourcePerTurn: 3,
});

// Animated mode: clear screen each turn, show only grid + events
game.logger.verbose = false;

const S = UNIT_TYPES.Soldier;
const A = UNIT_TYPES.Archer;
const K = UNIT_TYPES.Knight;

const script: [SpawnDecision, SpawnDecision][] = [
  // Early skirmish
  [{ unitType: S, row: 1 }, { unitType: S, row: 1 }],
  [{ unitType: A, row: 0 }, null],
  [{ unitType: S, row: 2 }, { unitType: K, row: 1 }],
  [null, null],
  [{ unitType: S, row: 1 }, { unitType: A, row: 0 }],
  [null, null],
  [null, null],
  // Mid-game wave
  [{ unitType: S, row: 0 }, { unitType: S, row: 2 }],
  [{ unitType: A, row: 2 }, { unitType: S, row: 0 }],
  [null, null],
  [{ unitType: K, row: 1 }, null],
  [null, { unitType: K, row: 1 }],
  [null, null],
  [null, null],
  [{ unitType: S, row: 0 }, { unitType: S, row: 0 }],
  // Second wave
  [{ unitType: S, row: 2 }, { unitType: S, row: 2 }],
  [{ unitType: A, row: 1 }, { unitType: A, row: 1 }],
  [null, null],
  [{ unitType: S, row: 0 }, null],
  [null, { unitType: S, row: 2 }],
  [null, null],
  [{ unitType: K, row: 1 }, { unitType: K, row: 1 }],
  [null, null],
  [null, null],
  // Late-game all-in
  [{ unitType: S, row: 0 }, { unitType: S, row: 0 }],
  [{ unitType: S, row: 1 }, { unitType: S, row: 1 }],
  [{ unitType: S, row: 2 }, { unitType: S, row: 2 }],
  [{ unitType: A, row: 0 }, { unitType: A, row: 2 }],
  [null, null],
  [null, null],
  [{ unitType: K, row: 1 }, { unitType: K, row: 1 }],
  [null, null],
  [null, null],
  [null, null],
  [null, null],
  [{ unitType: S, row: 0 }, { unitType: S, row: 2 }],
  [{ unitType: S, row: 2 }, { unitType: S, row: 0 }],
  [null, null],
  [null, null],
  [null, null],
];

async function run() {
  for (const [p1, p2] of script) {
    const gameOver = game.executeTurn(p1, p2);
    await sleep(1000);
    if (gameOver) break;
  }

  if (!game.isOver()) {
    console.log(`\n  Game still running after ${script.length} turns.`);
  }
}

run();
