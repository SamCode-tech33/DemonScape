import { fireScroll } from "../data/consumables";
import type { ItemInRange, ItemsInteraction } from "./demonScapeTypes";
import type { SceneOneState } from "./levelOne/SceneOneTypes";
import { skelComment2 } from "./levelOne/floatingDialogue";
import { showItemReceived } from "./recievingItemAnim";

const itemInteractionLogic = (scene: Phaser.Scene & SceneOneState) => {
  const items: ItemsInteraction = [
    {
      name: "door",
      sprite: scene.door,
      float: 48,
      range: 48,
    },
    {
      name: "chest",
      sprite: scene.puzzleChest,
      float: 16,
      range: 48,
    },
    {
      name: "puzzleBook1",
      sprite: scene.puzzleBook1,
      float: 16,
      range: 48,
    },
    {
      name: "puzzleBook2",
      sprite: scene.puzzleBook2,
      float: 16,
      range: 48,
    },
    {
      name: "pottedPlant",
      sprite: scene.pottedPlant,
      float: 16,
      range: 48,
    },
  ];

  let itemInRange: ItemInRange = null;

  const clearInteraction = () => {
    scene.itemInteractionBox?.destroy();
    scene.itemInteractionKey?.destroy();
    scene.itemInteractionBox = undefined;
    scene.itemInteractionKey = undefined;
    scene.input.keyboard?.off("keydown-F");
    itemInRange = null;
  };

  // Find the first NPC the player is close enough to
  for (const item of items) {
    if (
      item.sprite &&
      Math.abs(scene.player.x - item.sprite.x) < item.range &&
      Math.abs(scene.player.y - item.sprite.y) < item.range
    ) {
      itemInRange = item;
      break; // stop after first match
    } else {
      itemInRange = null;
    }
  }
  if (itemInRange?.sprite) {
    if (!scene.itemInteractionBox && !scene.itemInteractionKey) {
      if (
        (scene.skelTalk && itemInRange.name === "puzzleBook1") ||
        (scene.skelTalk && itemInRange.name === "puzzleBook2")
      ) {
        scene.itemInteractionBox = scene.add
          .graphics()
          .fillStyle(0x000000, 0.6)
          .fillRoundedRect(-5, -5, 10, 10, 4)
          .setDepth(10000);

        scene.itemInteractionBox.setPosition(
          itemInRange.sprite.x - 15,
          itemInRange.sprite.y - itemInRange.float,
        );
        scene.itemInteractionKey = scene.add
          .text(
            itemInRange.sprite.x - 15 + 0.5,
            itemInRange.sprite.y - itemInRange.float,
            "F",
            {
              fontSize: "10px",
              color: "#ffffff",
            },
          )
          .setDepth(10000)
          .setOrigin(0.5, 0.5);
      } else if (scene.level1Complete && itemInRange.name === "door") {
        scene.itemInteractionBox = scene.add
          .graphics()
          .fillStyle(0x000000, 0.6)
          .fillRoundedRect(-5, -5, 10, 10, 4)
          .setDepth(50);

        scene.itemInteractionBox.setPosition(
          itemInRange.sprite.x,
          itemInRange.sprite.y - itemInRange.float,
        );
        scene.itemInteractionKey = scene.add
          .text(
            itemInRange.sprite.x + 0.5,
            itemInRange.sprite.y - itemInRange.float,
            "F",
            {
              fontSize: "10px",
              color: "#ffffff",
            },
          )
          .setDepth(10000)
          .setOrigin(0.5, 0.5);
      } else if (
        itemInRange.name === "chest" &&
        Number(scene.puzzleChest.frame.name) === 0
      ) {
        scene.itemInteractionBox = scene.add
          .graphics()
          .fillStyle(0x000000, 0.6)
          .fillRoundedRect(-5, -5, 10, 10, 4)
          .setDepth(10000);

        scene.itemInteractionBox.setPosition(
          itemInRange.sprite.x,
          itemInRange.sprite.y - itemInRange.float,
        );
        scene.itemInteractionKey = scene.add
          .text(
            itemInRange.sprite.x + 0.5,
            itemInRange.sprite.y - itemInRange.float,
            "F",
            {
              fontSize: "10px",
              color: "#ffffff",
            },
          )
          .setDepth(10000)
          .setOrigin(0.5, 0.5);
      } else if (scene.portalActive && itemInRange.name === "pottedPlant") {
        scene.itemInteractionBox = scene.add
          .graphics()
          .fillStyle(0x000000, 0.6)
          .fillRoundedRect(-5, -5, 10, 10, 4)
          .setDepth(10000);

        scene.itemInteractionBox.setPosition(
          itemInRange.sprite.x,
          itemInRange.sprite.y - itemInRange.float,
        );
        scene.itemInteractionKey = scene.add
          .text(
            itemInRange.sprite.x + 0.5,
            itemInRange.sprite.y - itemInRange.float,
            "F",
            {
              fontSize: "10px",
              color: "#ffffff",
            },
          )
          .setDepth(10000)
          .setOrigin(0.5, 0.5);
      }

      scene.input.keyboard?.once("keydown-F", () => {
        if (itemInRange) {
          if (scene.skelTalk && itemInRange.name === "puzzleBook1") {
            const bookOneFrame = parseInt(scene.puzzleBook1.frame.name, 10);
            const bookTwoFrame = parseInt(scene.puzzleBook2.frame.name, 10);
            const nextBookOneFrame = (bookOneFrame + 1) % 4;
            const nextBooktwoFrame = (bookTwoFrame + 2) % 4;
            scene.puzzleBook1.setFrame(nextBookOneFrame);
            scene.puzzleBook2.setFrame(nextBooktwoFrame);
            portalOn();
          } else if (scene.skelTalk && itemInRange.name === "puzzleBook2") {
            const bookOneFrame = parseInt(scene.puzzleBook1.frame.name, 10);
            const bookTwoFrame = parseInt(scene.puzzleBook2.frame.name, 10);
            const nextBookOneFrame = (bookOneFrame - 3) % 4;
            const nextBooktwoFrame = (bookTwoFrame + 1) % 4;
            scene.puzzleBook1.setFrame(nextBookOneFrame);
            scene.puzzleBook2.setFrame(nextBooktwoFrame);
            portalOn();
          } else if (scene.level1Complete && itemInRange.name === "door") {
            scene.door.setFrame(0);
          } else if (scene.portalActive && itemInRange.name === "pottedPlant") {
            if (scene.portalSafe) {
              scene.portal.setFrame(1);
              scene.portalSafe = false;
            } else {
              scene.portal.setFrame(2);
              scene.portalSafe = true;
              scene.puzzleSolved = true;
              scene.skelPatrolTimer?.remove(false);
              scene.skelPatrol.pause();
              skelComment2(scene);
              scene.skelPatrolTimer = scene.time.delayedCall(5000, () =>
                scene.skelPatrol.play(),
              );
            }
          } else if (
            Number(scene.puzzleChest.frame.name) === 0 &&
            itemInRange.name === "chest"
          ) {
            scene.puzzleChest.setFrame(1);
            scene.inventory.consumables.push(fireScroll);
            showItemReceived(scene, fireScroll.texture, fireScroll.name);
          }
        }
        clearInteraction();
      });
    }
  } else {
    clearInteraction();
  }
  const portalOn = () => {
    console.log(parseInt(scene.puzzleBook1.frame.name, 10));
    if (
      parseInt(scene.puzzleBook1.frame.name, 10) === 2 &&
      parseInt(scene.puzzleBook2.frame.name, 10) === 2
    ) {
      scene.portal.setFrame(1);
      scene.portalActive = true;
      scene.portalSafe = false;
    } else {
      scene.portal.setFrame(0);
      scene.portalActive = false;
      scene.portalSafe = false;
    }
  };
};

export default itemInteractionLogic;
