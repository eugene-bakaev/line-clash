import { Unit } from "../units/Unit";
import { Player } from "../game/Player";
import { AttackEvent, KillEvent } from "../combat/CombatResolver";
import { Base } from "../base/Base";
import { Grid } from "../game/Grid";

export class GameLogger {
  public verbose: boolean = true;
  private turnEvents: string[] = [];

  turnStart(turnNumber: number): void {
    this.turnEvents = [];
    if (this.verbose) {
      console.log(`\n══════════ Turn ${turnNumber} ══════════`);
    }
  }

  phase(name: string): void {
    if (this.verbose) console.log(`  [${name}]`);
  }

  resourceGain(player: Player, amount: number): void {
    if (this.verbose) {
      console.log(`    ${player.name} +${amount} resources (total: ${player.resources})`);
    }
  }

  unitSpawned(unit: Unit): void {
    const msg = `${unit.owner.name} spawns ${unit.type.name}#${unit.id} at row ${unit.row}`;
    this.turnEvents.push(msg);
    if (this.verbose) console.log(`    ${msg}`);
  }

  unitMoved(unit: Unit, fromCol: number): void {
    if (this.verbose) {
      console.log(
        `    ${unit.type.name}#${unit.id} (${unit.row}, ${fromCol}) → (${unit.row}, ${unit.col})`,
      );
    }
  }

  unitBlocked(unit: Unit): void {
    if (this.verbose) {
      console.log(`    ${unit.type.name}#${unit.id} blocked at (${unit.row}, ${unit.col})`);
    }
  }

  attack(event: AttackEvent): void {
    const msg = `${event.attacker.type.name}#${event.attacker.id} hits ${event.target.type.name}#${event.target.id} for ${event.damage} dmg`;
    this.turnEvents.push(msg);
    if (this.verbose) console.log(`    ${msg}`);
  }

  kill(event: KillEvent): void {
    const msg = `✘ ${event.unit.type.name}#${event.unit.id} killed`;
    this.turnEvents.push(msg);
    if (this.verbose) console.log(`    ${msg}`);
  }

  baseAttack(player: Player, target: Unit, damage: number): void {
    const msg = `🏰 ${player.name}'s base hits ${target.type.name}#${target.id} for ${damage} dmg`;
    this.turnEvents.push(msg);
    if (this.verbose) console.log(`    ${msg}`);
  }

  baseDamage(base: Base, attacker: Unit, damage: number): void {
    const owner = attacker.direction === 1 ? "right" : "left";
    const msg = `${attacker.type.name}#${attacker.id} damages ${owner} base! (${base.hp}/${base.maxHp})`;
    this.turnEvents.push(msg);
    if (this.verbose) console.log(`    ${msg}`);
  }

  noBaseDamage(): void {
    if (this.verbose) console.log(`    No units at enemy base`);
  }

  gameOver(winner: Player): void {
    console.log(`\n🏆 ${winner.name} wins! Enemy base destroyed.`);
  }

  spawnPass(player: Player): void {
    if (this.verbose) console.log(`    ${player.name} passes`);
  }

  renderGrid(grid: Grid, player1: Player, player2: Player, turnNumber: number): void {
    const cellW = 6; // 2x width per cell

    // Build threat map: which cells are in attack range and by whom
    // "p1" = player1's units threaten this cell, "p2" = player2's, "both" = both
    const threatMap = new Map<string, "p1" | "p2" | "both">();
    for (const unit of grid.getAllUnits()) {
      const targets = unit.attackPattern.getTargetCells(unit.row, unit.col, unit.direction);
      const side = unit.owner === player1 ? "p1" : "p2";
      for (const t of targets) {
        if (t.row < 0 || t.row >= grid.rows || t.col < 0 || t.col >= grid.cols) continue;
        const key = `${t.row},${t.col}`;
        const existing = threatMap.get(key);
        if (existing && existing !== side) {
          threatMap.set(key, "both");
        } else if (!existing) {
          threatMap.set(key, side);
        }
      }
    }

    // Background color for threatened cells (dim/muted)
    // p1 threat: dim blue bg (48;5;17), p2 threat: dim red bg (48;5;52), both: dim magenta (48;5;53)
    const threatBg = (row: number, col: number): string => {
      const threat = threatMap.get(`${row},${col}`);
      if (!threat) return "";
      switch (threat) {
        case "p1": return "\x1b[48;5;17m";
        case "p2": return "\x1b[48;5;52m";
        case "both": return "\x1b[48;5;53m";
      }
    };

    const cellBg = (row: number, col: number, unit: Unit | null): string => {
      if (unit) {
        return unit.owner === player1 ? "\x1b[44m" : "\x1b[41m";
      }
      return threatBg(row, col);
    };

    const unitCell = (unit: Unit): string => {
      const name = unit.type.name.slice(0, 3).toUpperCase();
      const pad = name.padStart(Math.ceil((cellW - name.length) / 2) + name.length).padEnd(cellW);
      const bg = unit.owner === player1 ? "\x1b[44m" : "\x1b[41m";
      return `${bg}\x1b[1;37m${pad}\x1b[0m`;
    };

    const hpBar = (current: number, max: number, width: number = 20): string => {
      const filled = Math.ceil((current / max) * width);
      const empty = width - filled;
      return `\x1b[32m${"█".repeat(filled)}\x1b[90m${"░".repeat(empty)}\x1b[0m`;
    };

    if (!this.verbose && typeof process !== "undefined" && process.stdout) {
      process.stdout.write("\x1b[2J\x1b[H");
    }

    const gridWidth = grid.cols * cellW;
    const title = `⚔  Line Clash — Turn ${turnNumber}`;
    console.log("");
    console.log(`    ${title}`);
    console.log("");

    // Player stats
    const p1Stats = `${player1.name}  [${hpBar(player1.base.hp, player1.base.maxHp)}] ${player1.base.hp}hp  💰${player1.resources}`;
    const p2Stats = `${player2.name}  [${hpBar(player2.base.hp, player2.base.maxHp)}] ${player2.base.hp}hp  💰${player2.resources}`;
    console.log(`    ${p1Stats}`);
    console.log(`    ${p2Stats}`);
    console.log("");

    // Top border
    console.log(`    ┌${"─".repeat(gridWidth)}┐`);

    for (let r = 0; r < grid.rows; r++) {
      // Top padding row
      let padRow = "    │";
      for (let c = 0; c < grid.cols; c++) {
        const cell = grid.getCell(r, c);
        if (c === player1.base.column) {
          padRow += `\x1b[44m${" ".repeat(cellW)}\x1b[0m`;
        } else if (c === player2.base.column) {
          padRow += `\x1b[41m${" ".repeat(cellW)}\x1b[0m`;
        } else {
          const bg = cellBg(r, c, cell?.unit ?? null);
          padRow += `${bg}${" ".repeat(cellW)}${bg ? "\x1b[0m" : ""}`;
        }
      }
      padRow += "│";
      console.log(padRow);

      // Content row
      let contentRow = "    │";
      for (let c = 0; c < grid.cols; c++) {
        const cell = grid.getCell(r, c);
        if (c === player1.base.column) {
          const label = " 🏰 ".padEnd(cellW);
          contentRow += `\x1b[44;1m${label}\x1b[0m`;
        } else if (c === player2.base.column) {
          const label = " 🏰 ".padEnd(cellW);
          contentRow += `\x1b[41;1m${label}\x1b[0m`;
        } else if (cell?.unit) {
          contentRow += unitCell(cell.unit);
        } else {
          const bg = threatBg(r, c);
          const dot = "·".padStart(Math.ceil(cellW / 2)).padEnd(cellW);
          contentRow += `${bg}\x1b[90m${dot}\x1b[0m`;
        }
      }
      contentRow += "│";
      console.log(contentRow);

      // Bottom padding row
      let botRow = "    │";
      for (let c = 0; c < grid.cols; c++) {
        const cell = grid.getCell(r, c);
        if (c === player1.base.column) {
          botRow += `\x1b[44m${" ".repeat(cellW)}\x1b[0m`;
        } else if (c === player2.base.column) {
          botRow += `\x1b[41m${" ".repeat(cellW)}\x1b[0m`;
        } else if (cell?.unit) {
          const hpText = `${cell.unit.hp}hp`;
          const bg = cell.unit.owner === player1 ? "\x1b[44m" : "\x1b[41m";
          const pad = hpText.padStart(Math.ceil((cellW - hpText.length) / 2) + hpText.length).padEnd(cellW);
          botRow += `${bg}\x1b[37m${pad}\x1b[0m`;
        } else {
          const bg = cellBg(r, c, null);
          botRow += `${bg}${" ".repeat(cellW)}${bg ? "\x1b[0m" : ""}`;
        }
      }
      botRow += "│";
      console.log(botRow);

      // Row separator
      if (r < grid.rows - 1) {
        console.log(`    │${"─".repeat(gridWidth)}│`);
      }
    }

    // Bottom border
    console.log(`    └${"─".repeat(gridWidth)}┘`);

    // Legend
    console.log("");
    console.log(`    \x1b[48;5;17m      \x1b[0m ← attack range  \x1b[48;5;52m      \x1b[0m ← attack range  \x1b[48;5;53m      \x1b[0m ← overlap`);

    // Event log
    if (this.turnEvents.length > 0) {
      console.log("");
      for (const event of this.turnEvents) {
        console.log(`    » ${event}`);
      }
    }
  }
}
