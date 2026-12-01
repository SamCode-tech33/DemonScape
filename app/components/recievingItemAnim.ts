import type Phaser from "phaser";

// "Item received" popup: the icon fades in above the player's head, holds for a
// moment, then drops to the player's y while fading out, and is destroyed.
// The item name text fades in/out with it.
//
// Usage (when the chest opens):
//   showItemReceived(this, 'minor-fireball-scroll', 'Minor Fireball Scroll');

/**
 * What the popup needs from your scene. Declare these fields on your scene class:
 *
 *   player!: Phaser.GameObjects.Sprite;               // anything with x / y works
 *   recievedItem?: Phaser.GameObjects.Image | null;
 *   receivedItemText?: Phaser.GameObjects.Text | null;
 */
export interface ItemReceivedScene extends Phaser.Scene {
  player: { x: number; y: number };
  recievedItem?: Phaser.GameObjects.Image | null;
  receivedItemText?: Phaser.GameObjects.Text | null;
}

export interface ItemReceivedOptions {
  /** How far above the player the icon appears. */
  offsetY?: number;
  fadeInMs?: number;
  holdMs?: number;
  dropMs?: number;
  depth?: number;
}

export function showItemReceived(
  scene: ItemReceivedScene,
  textureKey: string,
  itemName: string,
  opts: ItemReceivedOptions = {},
): void {
  const {
    offsetY = 64,
    fadeInMs = 250,
    holdMs = 800,
    dropMs = 400,
    depth = 1000,
  } = opts;

  // If a previous popup is still running (e.g. two chests opened quickly), clear it.
  if (scene.recievedItem) {
    const targets: Phaser.GameObjects.GameObject[] = [scene.recievedItem];
    if (scene.receivedItemText) targets.push(scene.receivedItemText);
    scene.tweens.killTweensOf(targets);
    scene.recievedItem.destroy();
    scene.receivedItemText?.destroy();
  }

  const startY = scene.player.y - offsetY;

  const icon = scene.add
    .image(scene.player.x, startY, textureKey)
    .setDepth(depth)
    .setAlpha(0)
    .setScale(0.5);
  scene.recievedItem = icon;

  const resolution = Math.ceil(
    Math.max(
      1,
      ((window.devicePixelRatio || 1) * scene.cameras.main.zoom) /
        scene.scale.displayScale.x,
    ),
  );

  // Text sits just above the icon.
  const textGap = 6;
  const textOffset = icon.displayHeight / 2 + textGap;
  const label = scene.add
    .text(scene.player.x, startY - textOffset, itemName, {
      fontFamily: "mostean",
      fontSize: "8px",
      color: "#ffe8b0",
      stroke: "#3a241e",
      strokeThickness: 2,
      resolution,
    })
    .setOrigin(0.5, 1)
    .setDepth(depth)
    .setAlpha(0);
  scene.receivedItemText = label;

  const baseScale = icon.scale;

  // Small "pop" while fading in.
  icon.setScale(baseScale * 0.7);
  scene.tweens.add({
    targets: icon,
    scale: baseScale,
    duration: fadeInMs,
    ease: "Back.easeOut",
  });

  // 1) fade in
  scene.tweens.add({
    targets: [icon, label],
    alpha: 1,
    duration: fadeInMs,
    ease: "Quad.easeOut",
    onComplete: () => {
      // 2) hold, then 3) drop to the player's y while fading out
      scene.time.delayedCall(holdMs, () => {
        if (!icon.active) return; // destroyed by something else
        const dy = scene.player.y - icon.y;

        scene.tweens.add({
          targets: icon,
          y: scene.player.y,
          alpha: 0,
          duration: dropMs,
          ease: "Quad.easeIn",
          onComplete: () => {
            icon.destroy();
            if (scene.recievedItem === icon) scene.recievedItem = null;
          },
        });

        // Text drifts down by the same amount and fades with it.
        scene.tweens.add({
          targets: label,
          y: label.y + dy,
          alpha: 0,
          duration: dropMs,
          ease: "Quad.easeIn",
          onComplete: () => {
            label.destroy();
            if (scene.receivedItemText === label) scene.receivedItemText = null;
          },
        });
      });
    },
  });
}
