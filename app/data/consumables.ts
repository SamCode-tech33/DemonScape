import type GamePause from "../phaser/LevelOne/GamePause";
import type { ConsumableItem } from "../state/Inventory";

export const fireScroll: ConsumableItem = {
  name: "Minor Fireball Scroll",
  type: "fire-scroll",
  texture: "minor-fireball-scroll",
  effect(scene: Phaser.Scene & GamePause): void {
    scene.playerAttacks.flame.active = true;
  },
};
