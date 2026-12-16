import type { NpcInRange, NpcsInteraction } from "./demonScapeTypes";
import type { SceneOneState } from "./levelOne/SceneOneTypes";

const npcInteractionLogic = (scene: Phaser.Scene & SceneOneState) => {
  const npcs: NpcsInteraction = [
    {
      name: "AlchTwins",
      sprite: scene.alchTwin,
      floatRect: 33,
      floatText: 45.5,
      scene: "AlchTwins",
      range: 48,
    },
    {
      name: "CultHead",
      sprite: scene.cultHead,
      floatRect: 33,
      floatText: 45.5,
      scene: "CultHead",
      range: 48,
    },
    {
      name: "BoxGuy",
      sprite: scene.boxNpc,
      floatRect: 33,
      floatText: 45.5,
      scene: "BoxGuy",
      range: 48,
    },
    {
      name: "SaraOne",
      sprite: scene.sara,
      floatRect: 33,
      floatText: 45.5,
      scene: "SaraOne",
      range: 48,
    },
    {
      name: "Ghost",
      sprite: scene.ghost,
      floatRect: 52,
      floatText: 64.5,
      scene: "Ghost",
      range: 56,
    },
    {
      name: "SkelMan",
      sprite: scene.skel,
      floatRect: 40,
      floatText: 52.5,
      scene: "SkelMan",
      range: 48,
    },
  ];
  let npcInRange: NpcInRange = null;

  const clearInteraction = () => {
    scene.interactionBox?.destroy();
    scene.interactionKey?.destroy();
    scene.noInteraction?.destroy();
    scene.interactionBox = undefined;
    scene.interactionKey = undefined;
    scene.noInteraction = undefined;
    scene.activeNpc = null;
    npcInRange = null;
  };

  // Find the first NPC the player is close enough to
  for (const npc of npcs) {
    if (
      npc.sprite &&
      Math.abs(scene.player.x - npc.sprite.x) < npc.range &&
      Math.abs(scene.player.y - npc.sprite.y - 12) < npc.range
    ) {
      npcInRange = npc;
      break; // stop after first match
    }
  }
  if (npcInRange?.sprite) {
    if (!scene.interactionBox && !scene.interactionKey && !scene.activeNpc) {
      scene.interactionBox = scene.add
        .graphics()
        .fillStyle(0x000000, 0.6)
        .fillRoundedRect(-10, -10, 20, 20, 4)
        .setDepth(10000);

      scene.interactionBox.setPosition(
        npcInRange.sprite.x,
        npcInRange.sprite.y - npcInRange.floatRect,
      );

      if (scene.alchEvent || npcInRange.name === "AlchTwins") {
        scene.interactionKey = scene.add
          .text(
            npcInRange.sprite.x,
            npcInRange.sprite.y - npcInRange.floatText,
            "E",
            {
              fontSize: "24px",
              color: "#ffffff",
              fontFamily: "mostean",
            },
          )
          .setDepth(10000)
          .setResolution(2);
      } else {
        scene.interactionKey = scene.add
          .text(
            npcInRange.sprite.x,
            npcInRange.sprite.y - npcInRange.floatText,
            "E",
            {
              fontSize: "24px",
              color: "#ffffff",
              fontFamily: "mostean",
            },
          )
          .setDepth(10000)
          .setResolution(2);
        scene.noInteraction = scene.add
          .text(
            npcInRange.sprite.x,
            npcInRange.sprite.y - npcInRange.floatText,
            "/",
            {
              fontSize: "24px",
              color: "#ff0000",
            },
          )
          .setDepth(10000)
          .setResolution(2);
      }

      scene.activeNpc = { name: npcInRange.name, scene: npcInRange.scene };

      scene.input.keyboard?.on("keydown-E", () => {
        if (
          (scene.activeNpc &&
            scene.alchEvent &&
            scene.activeNpc.scene !== "none") ||
          (scene.activeNpc &&
            scene.activeNpc.name === "AlchTwins" &&
            scene.activeNpc.scene !== "none")
        ) {
          scene.backgroundMusic.pause();
          scene.scene.pause("SceneOne");
          scene.playerStats.prevSus = scene.playerStats.suspicion;
          if (scene.activeNpc.name === "AlchTwins") {
            scene.scene.launch(scene.activeNpc.scene, {
              alchSceneNum: scene.alchSceneNum,
            });
          } else if (scene.activeNpc.name === "CultHead") {
            scene.scene.launch(scene.activeNpc.scene, {
              cultHeadSceneNum: scene.cultHeadSceneNum,
            });
            if (scene.cultHeadSceneNum < 3) {
              scene.cultHeadSceneNum++;
            }
          } else if (scene.activeNpc.name === "SaraOne") {
            scene.scene.launch(scene.activeNpc.scene, {
              saraOneSceneNum: scene.saraOneSceneNum,
              playerStats: scene.playerStats,
            });
            if (scene.saraOneSceneNum < 2) {
              scene.saraOneSceneNum++;
            }
          } else if (scene.activeNpc.name === "SkelMan") {
            scene.scene.launch(scene.activeNpc.scene, {
              puzzleSolved: scene.puzzleSolved,
            });
          } else {
            scene.scene.launch(scene.activeNpc.scene);
          }
        }
        clearInteraction();
      });
    }
    if (scene.interactionBox) {
      scene.interactionBox.setPosition(
        npcInRange.sprite.x,
        npcInRange.sprite.y - npcInRange.floatRect,
      );
    }
    if (scene.interactionKey) {
      scene.interactionKey.setPosition(
        npcInRange.sprite.x - 4.8,
        npcInRange.sprite.y - npcInRange.floatText,
      );
    }
    if (scene.noInteraction) {
      scene.noInteraction.setPosition(
        npcInRange.sprite.x - 4,
        npcInRange.sprite.y - npcInRange.floatText,
      );
    }
  } else if (scene.activeNpc) {
    clearInteraction();
  }
};

export default npcInteractionLogic;
