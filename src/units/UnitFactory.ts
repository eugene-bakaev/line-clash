import { Unit } from "./Unit";
import { UnitType } from "./UnitType";
import { Player } from "../game/Player";

export class UnitFactory {
  create(type: UnitType, owner: Player, row: number): Unit {
    return new Unit(type, owner, owner.direction, row, owner.spawnCol);
  }
}
