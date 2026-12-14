import type { SceneOneState } from "../components/levelOne/SceneOneTypes";
import type { ConsumableItem } from "../state/Inventory";

export const fireScroll: ConsumableItem = {
  name: "Minor Fireball Scroll",
  type: "scroll",
  texture: "minor-fireball-scroll",
  effect(scene: Phaser.Scene & SceneOneState): void {
    scene.playerAttacks.flame.active = true;
  },
};
