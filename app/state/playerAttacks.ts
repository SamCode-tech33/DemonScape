import type { PlayerAttacks } from "../components/demonScapeTypes";
import {
  flameAttack,
  jumpAttack,
  baseAttack,
} from "../components/TB-combat/combatLogic";

export const playerAttacks: PlayerAttacks = {
  jump: {
    active: true,
    equipped: true,
    type: "str",
    modifier: 1.5,
    attack: jumpAttack,
  },
  base: {
    active: true,
    equipped: true,
    type: "str",
    modifier: 1.0,
    attack: baseAttack,
  },
  flame: {
    active: false,
    equipped: true,
    type: "int",
    modifier: 1.2,
    attack: flameAttack,
  },
};
