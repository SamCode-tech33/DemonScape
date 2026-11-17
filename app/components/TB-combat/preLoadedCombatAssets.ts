import type { CombatSceneState } from "./combatSceneTypes";

export const preLoadedCombatAssets = (
  scene: Phaser.Scene & CombatSceneState,
) => {
  //fireball
  scene.load.spritesheet("fireball", "assets/combat/attacks/fireball.png", {
    frameWidth: 64,
    frameHeight: 64,
  });

  //fireball explostion
  scene.load.spritesheet(
    "fireballExplosion",
    "assets/combat/attacks/explosion.png",
    {
      frameWidth: 64,
      frameHeight: 64,
    },
  );
};
