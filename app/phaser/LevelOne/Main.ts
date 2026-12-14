import playerMovement from "@/app/components/playerMovement";
import { setupDepthSorting } from "@/app/components/depthSetting";
import type { DepthSorter } from "@/app/components/depthSetting";
import {
  pathingZombie1,
  pathingZombie2,
  pathingZombie3,
  pathingAlch2,
  pathingAlch1,
  pathingSkel,
} from "@/app/components/npcLogic";
import npcInteractionLogic from "@/app/components/npcInteractionLogic";
import itemInteractionLogic from "@/app/components/itemInteractionLogic";
import PlayerStatsManager from "@/app/state/PlayerStats";
import {
  playerAnimation,
  zombieAnimation,
  cultHeadAnimation,
  alchTwinsAnimation,
  skelManAnimation,
  maleCultistAnimation,
  femaleCultistAnimation,
} from "@/app/components/animationSettings";
import {
  cultHeadEvent,
  demonGhost,
  walkBackCultHead,
  fillerNpcs,
} from "@/app/components/levelOne/eventLogic";
import {
  cultHeadNpc,
  saraNpc,
  boxNpc,
  alchTwinsNpc,
  skelNpc,
  ghostNpc,
} from "@/app/components/importantNpcs";
import { demonCultMembers } from "@/app/components/fillerNpcs";
import playerSprite from "@/app/components/player";
import {
  mapLayering,
  collisions,
} from "@/app/components/levelOne/mapLayeringAndCollision";
import preLoadedAssets from "@/app/components/levelOne/preLoadedAssets";
import type {
  WASDAndArrowKeys,
  SaveState,
  PlayerAttacks,
} from "@/app/components/demonScapeTypes";
import keySettings from "@/app/components/keySettings";
import { zombies } from "@/app/components/enemyNpcs";
import {
  Alch2Dialogue,
  girlsLeftWallDialogue,
  guysAlterDialogue,
  hallwayGirlsDialogue,
  singleTriggerDialogue,
  threeMenGroup,
  skelComment1,
} from "@/app/components/levelOne/floatingDialogue";
import {
  portal,
  door,
  normalChest,
  puzzleChest,
  puzzleBooks,
  pottedPlant,
  returnPortal,
  brazierFire,
  brazier,
} from "@/app/components/levelOne/interactableObjects";
import type { SceneOneState } from "@/app/components/levelOne/SceneOneTypes";
import { saveGame } from "@/app/phaser/saveGame";
import floatXP from "@/app/components/floatXP";
import { baseZombie } from "@/app/components/enemies/zombie/baseZombie/enemy";
import { bossZombie } from "@/app/components/enemies/zombie/bossZombie/enemy";
import { cultHead } from "@/app/components/enemies/cultHead/enemy";
import InventoryRegistry from "@/app/state/Inventory";
import { fireScroll } from "@/app/data/consumables";
export default class Main extends Phaser.Scene implements SceneOneState {
  public player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  //layers
  public map!: Phaser.Tilemaps.Tilemap;
  public floorLayer!: Phaser.Tilemaps.TilemapLayer;
  public rugLayer!: Phaser.Tilemaps.TilemapLayer;
  public wallsLayer!: Phaser.Tilemaps.TilemapLayer;
  public wallThingsLayer!: Phaser.Tilemaps.TilemapLayer;
  public hiddenFloorLayer!: Phaser.Tilemaps.TilemapLayer;
  public floorObjectsLayer!: Phaser.Tilemaps.TilemapLayer;
  public largeFloorObjects!: Phaser.Tilemaps.TilemapLayer;
  public surfaceItemsLayer!: Phaser.Tilemaps.TilemapLayer;
  public fire1!: Phaser.Tilemaps.TilemapLayer;
  public fire2!: Phaser.Tilemaps.TilemapLayer;
  public fire3!: Phaser.Tilemaps.TilemapLayer;
  public runes!: Phaser.Tilemaps.TilemapLayer;
  public alchemy1!: Phaser.Tilemaps.TilemapLayer;
  public alchemy2!: Phaser.Tilemaps.TilemapLayer;

  // registry properties

  public playerStats!: PlayerStatsManager;
  public inventory!: InventoryRegistry;
  public playerAttacks!: PlayerAttacks;

  public keys!: WASDAndArrowKeys;
  public spaceKey!: Phaser.Input.Keyboard.Key;
  public cultHead!: Phaser.Physics.Arcade.Sprite;
  public alchTwin!: Phaser.Physics.Arcade.Sprite;
  public alchTwin2!: Phaser.Physics.Arcade.Sprite;
  public npcs!: Phaser.Physics.Arcade.Group;
  public boxNpc!: Phaser.Physics.Arcade.Sprite;
  public sara!: Phaser.Physics.Arcade.Sprite;
  public ghost!: Phaser.GameObjects.Sprite;
  public skel!: Phaser.Physics.Arcade.Sprite;
  public zom1!: Phaser.Physics.Arcade.Sprite;
  public zom2!: Phaser.Physics.Arcade.Sprite;
  public zom3!: Phaser.Physics.Arcade.Sprite;
  public controls!: Phaser.GameObjects.Text;
  public backgroundMusic!: Phaser.Sound.BaseSound;
  public void!: number;
  public isJumping = false;
  public animatedTorches: Phaser.GameObjects.Sprite[] = [];
  public animatedAlchemy: Phaser.GameObjects.Sprite[] = [];
  public interactionBox!: Phaser.GameObjects.Graphics | undefined;
  public interactionKey!: Phaser.GameObjects.Text | undefined;
  public noInteraction!: Phaser.GameObjects.Text | undefined;
  public activeNpc: { name: string; scene: string } | null = null;
  public redScreen!: Phaser.GameObjects.Rectangle;
  public ghostCompanion!: Phaser.Physics.Arcade.Sprite;
  public chatBubbleAlch2!: Phaser.GameObjects.Graphics | undefined;
  public chatTextAlch2!: Phaser.GameObjects.Text | undefined;
  public approachBox!: Phaser.GameObjects.Graphics | undefined;
  public approachText!: Phaser.GameObjects.Text | undefined;
  public alchEvent: boolean = false;
  public zomNum: number = 0;
  public zomDeathCount: number = 0;
  public alchSceneNum: number = 1;
  public saraOneSceneNum: number = 1;
  public cultHeadSceneNum: number = 1;
  public ghostFollow: boolean = false;
  public lastDirection: string = "down";
  public movementDisabled: boolean = false;
  public pendingSave?: SaveState;
  public isLoadingSave?: boolean = true;
  public isNewGame?: boolean;
  public slot!: 1 | 2 | 3;
  public savedPlayerPosition?: { x: number; y: number };
  public portal!: Phaser.GameObjects.Sprite;
  public door!: Phaser.GameObjects.Sprite;
  public puzzleBook1!: Phaser.GameObjects.Sprite;
  public puzzleBook2!: Phaser.GameObjects.Sprite;
  public normalChest!: Phaser.Physics.Arcade.Sprite;
  public puzzleChest!: Phaser.Physics.Arcade.Sprite;
  public skelTalk: boolean = false;
  public itemInteractionBox: Phaser.GameObjects.Graphics | undefined;
  public itemInteractionKey: Phaser.GameObjects.Text | undefined;
  public level1Complete: boolean = false;
  public levelUpPending = false;
  public pottedPlant!: Phaser.Physics.Arcade.Sprite;
  public portalActive: boolean = false;
  public portalSafe: boolean = false;
  public returnPortal!: Phaser.GameObjects.Sprite;
  public ported: boolean = false;
  public returnPorted: boolean = false;
  public skelCommentBubble!: Phaser.GameObjects.Graphics | undefined;
  public skelComment!: Phaser.GameObjects.Text | undefined;
  public skelPatrol!: Phaser.Tweens.TweenChain;
  public skelCommentTimer!: Phaser.Time.TimerEvent;
  public skelPatrolTimer!: Phaser.Time.TimerEvent;
  public puzzleSolved: boolean = false;
  public brazierFire1!: Phaser.GameObjects.Sprite;
  public brazierFire2!: Phaser.GameObjects.Sprite;
  public brazierFire3!: Phaser.GameObjects.Sprite;
  public brazierFire4!: Phaser.GameObjects.Sprite;
  public brazierFire5!: Phaser.GameObjects.Sprite;
  public brazierFire6!: Phaser.GameObjects.Sprite;
  public brazier1!: Phaser.Physics.Arcade.Sprite;
  public brazier2!: Phaser.Physics.Arcade.Sprite;
  public brazier3!: Phaser.Physics.Arcade.Sprite;
  public brazier4!: Phaser.Physics.Arcade.Sprite;
  public brazier5!: Phaser.Physics.Arcade.Sprite;
  public brazier6!: Phaser.Physics.Arcade.Sprite;

  private tileset!: Phaser.Tilemaps.Tileset;
  public depthSorter!: DepthSorter;

  constructor() {
    super({ key: "SceneOne" });
  }

  getSaveState(): SaveState {
    return {
      userId: this.registry.get("userId"),
      slot: this.registry.get("slot"),

      scene: {
        alchSceneNum: this.alchSceneNum,
        saraOneSceneNum: this.saraOneSceneNum,
        cultHeadSceneNum: this.cultHeadSceneNum,
      },

      player: {
        x: this.player.x,
        y: this.player.y,
        lastDirection: this.lastDirection,
        stats: this.registry.get("playerStats") as PlayerStatsManager,
        ghostFollow: this.ghostFollow,
      },

      combat: {
        zomDeathCount: this.zomDeathCount,
        zomNum: this.zomNum,
      },

      flags: {
        alchEvent: this.alchEvent,
        movementDisabled: this.movementDisabled,
        skelTalk: this.skelTalk,
      },

      meta: {
        updatedAt: new Date(),
      },

      inventory: this.registry.get("inventory") as InventoryRegistry,
    };
  }

  applySaveState(save: SaveState) {
    this.alchSceneNum = save.scene.alchSceneNum;
    this.saraOneSceneNum = save.scene.saraOneSceneNum;
    this.cultHeadSceneNum = save.scene.cultHeadSceneNum;

    this.lastDirection = save.player.lastDirection;
    this.playerStats = PlayerStatsManager.fromSave(save.player.stats);
    this.registry.set("playerStats", this.playerStats);
    this.inventory = InventoryRegistry.fromSave(save.inventory);
    this.registry.set("inventory", this.inventory);
    this.ghostFollow = save.player.ghostFollow;

    this.zomDeathCount = save.combat.zomDeathCount;
    this.zomNum = save.combat.zomNum;

    this.alchEvent = save.flags.alchEvent;
    this.movementDisabled = false;
    this.skelTalk = save.flags.skelTalk;

    this.savedPlayerPosition = {
      x: save.player.x,
      y: save.player.y,
    };
  }

  init() {
    this.slot = this.registry.get("slot") as 1 | 2 | 3;
    this.isNewGame = this.registry.get("isNewGame");

    const save = this.registry.get("saveData");

    this.isLoadingSave = !!(!this.isNewGame && save);

    // defaults ONLY for new game
    this.alchEvent = false;
    this.zomNum = 0;
    this.zomDeathCount = 0;
    this.alchSceneNum = 1;
    this.saraOneSceneNum = 1;
    this.cultHeadSceneNum = 1;
    this.ghostFollow = false;
    this.lastDirection = "down";
    this.movementDisabled = false;
  }

  preload() {
    preLoadedAssets(this);
  }
  private createWorld() {
    // MAP
    this.tileset = mapLayering(this);

    // MUSIC
    this.backgroundMusic = this.sound.add("bgm-1", {
      loop: true,
      volume: 1,
    });

    this.playerStats = this.registry.get("playerStats") as PlayerStatsManager;
    this.inventory = this.registry.get("inventory") as InventoryRegistry;

    // KEY SETTINGS
    keySettings(this);

    // PLAYER
    playerSprite(this, collisions(this));

    // IMPORTANT NPCS
    cultHeadNpc(this);
    saraNpc(this);
    boxNpc(this);
    alchTwinsNpc(this);
    skelNpc(this);
    ghostNpc(this, 5000, 5000);

    // FILLER NPCS
    demonCultMembers(this);

    //INTERACTABLE OBJECTS

    door(this);
    portal(this);
    normalChest(this);
    puzzleChest(this);
    puzzleBooks(this);
    pottedPlant(this);
    returnPortal(this);
    brazierFire(this);
    brazier(this);

    // ENEMIES
    zombies(this);

    //ANIMATIONS
    playerAnimation(this);
    zombieAnimation(this);
    cultHeadAnimation(this);
    maleCultistAnimation(this);
    femaleCultistAnimation(this);
    alchTwinsAnimation(this);
    skelManAnimation(this);

    //EVENTS

    if (this.alchEvent) {
      fillerNpcs(this);
      hallwayGirlsDialogue(this);
      guysAlterDialogue(this);
      girlsLeftWallDialogue(this);
      threeMenGroup(this);
    }

    if (!this.isLoadingSave && this.cultHeadSceneNum === 1) {
      this.movementDisabled = true;
      this.time.delayedCall(700, () => {
        cultHeadEvent(this);
      });
    } else {
      this.backgroundMusic.play();
    }

    Alch2Dialogue(this);

    this.events.off("resume"); // listeners stack through reset so always turn off resume before setting it.
    // biome-ignore lint/suspicious/noExplicitAny: <explanation> to be properly typed on game completion. too many emerging factors
    this.events.on("resume", (_sys: Phaser.Scenes.Systems, data: any) => {
      this.registry.set("playerStats", this.playerStats);
      if (data?.from === "AlchTwins") {
        if (this.alchSceneNum === 1) {
          this.alchSceneNum++;
          this.movementDisabled = true;
          ghostNpc(this, this.player.x, this.player.y);
          demonGhost(this);

          this.playerStats.health = Math.max(0, this.playerStats.health - 5);
          this.registry.set("playerStats", this.playerStats);
          this.alchEvent = true;
          this.player.anims.stop();
          this.player.anims.play("pass-out", true);

          for (let i = 0; i < 5; i++) {
            this.time.delayedCall(50 * i * 2, () => {
              this.redScreen = this.flashRedScreen();
              this.time.delayedCall(50, () => {
                this.redScreen.destroy();
              });
            });
          }
          const passOutDuration = 2000;
          this.time.delayedCall(passOutDuration, () => {
            this.player.anims.play("get-up", true);
            this.player.once(
              Phaser.Animations.Events.ANIMATION_COMPLETE,
              () => {
                this.movementDisabled = false;
                this.backgroundMusic.stop();
                this.scene.pause("SceneOne");
                this.playerStats.prevSus = this.playerStats.suspicion;
                this.scene.launch("AlchTwins", {
                  alchSceneNum: this.alchSceneNum,
                });
              },
            );
          });
        } else if (this.alchSceneNum === 2) {
          this.alchSceneNum++;
          fillerNpcs(this);
          hallwayGirlsDialogue(this);
          guysAlterDialogue(this);
          girlsLeftWallDialogue(this);
          threeMenGroup(this);
          saveGame();
        }
      } else if (data?.from === "CultHead") {
        if (this.cultHeadSceneNum === 1) {
          walkBackCultHead(this);
          this.cultHeadSceneNum++;
          this.movementDisabled = true;
          this.playerStats.health = Math.max(0, this.playerStats.health - 10);
          this.registry.set("playerStats", this.playerStats);

          this.player.anims.play("pass-out", true);

          for (let i = 0; i < 5; i++) {
            this.time.delayedCall(50 * i * 2, () => {
              this.redScreen = this.flashRedScreen();
              this.time.delayedCall(50, () => {
                this.redScreen.destroy();
              });
            });
          }
          const passOutDuration = 2000;
          this.time.delayedCall(passOutDuration, () => {
            this.player.anims.play("get-up", true);
            this.player.once(
              Phaser.Animations.Events.ANIMATION_COMPLETE,
              () => {
                this.movementDisabled = false;
              },
            );
          });
          saveGame();
        } else if (
          this.cultHeadSceneNum === 4 &&
          this.playerStats.suspicion < 100
        ) {
          (this.npcs.getChildren() as Phaser.Physics.Arcade.Sprite[]).forEach(
            (npc, i) => {
              if (i === 12) {
                this.tweens.add({
                  targets: npc,
                  x: 722,
                  y: 115,
                  duration: 1000,
                  onStart: () => {
                    npc.anims.play("cultist-male-walk-right", true);
                  },
                  onComplete: () => {
                    npc.anims.stop();
                    npc.setFrame(9);
                  },
                });
              }
            },
          );
          this.level1Complete = true;
          saveGame();
        }
      } else if (data?.from === "Ghost") {
        this.tweens.killTweensOf(this.ghost);
        this.ghost.destroy();
        ghostNpc(this, 5000, 5000);
        this.ghostCompanion = this.physics.add
          .sprite(this.player.x, this.player.y + 1, "sgr", 0)
          .setCollideWorldBounds(true);
        this.ghostFollow = true;
        this.ghostCompanion.setDepth(12);
      } else if (data?.from === "SkelMan") {
        this.skelTalk = true;
        this.skelPatrol.play();
      } else if (data?.from === "baseZombie") {
        // Map zomNum to corresponding sprite
        const zomMap: Record<number, Phaser.Physics.Arcade.Sprite> = {
          1: this.zom1,
          2: this.zom2,
          3: this.zom3,
        };

        const zom = zomMap[this.zomNum];
        if (zom) {
          this.tweens.killTweensOf(zom);
          this.zomDeathCount += 1;
          zom.anims.play("z-pass-out");
          floatXP(this, zom.x, zom.y, `+${data.experience}`);

          zom.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
            this.time.delayedCall(500, () => zom.destroy());
            this.time.delayedCall(520, () => zom.setPosition(-9999, -9999));

            if (this.zomDeathCount === 3) {
              this.playerStats.prevSus = this.playerStats.suspicion;
              this.saraOneSceneNum++;
              this.time.delayedCall(1500, () => {
                this.backgroundMusic.pause();
                this.scene.pause("SceneOne");
                this.scene.launch("SaraOne", {
                  saraOneSceneNum: this.saraOneSceneNum,
                });
              });
            }
          });
        }
      } else if (data?.from === "PlayerDeath") {
        this.player.anims.stop();
        this.movementDisabled = true;
        this.player.anims.play("pass-out");
        for (let i = 0; i < 5; i++) {
          this.time.delayedCall(50 * i * 2, () => {
            this.redScreen = this.flashRedScreen();
            this.time.delayedCall(50, () => {
              this.redScreen.destroy();
            });
          });
        }
        this.player.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
          this.time.delayedCall(500, () => {
            this.backgroundMusic.stop();
            this.scene.stop("SceneOne");
            this.scene.stop("HudScene");
            this.scene.launch("GameOver");
          });
        });
      } else if (data?.from === "bossZombie") {
        this.saraOneSceneNum++;
        const zomBoss = this.add
          .sprite(this.player.x, this.player.y - 50, "zWalk", 18)
          .setScale(2)
          .clearTint()
          .setTint(0xff0000);
        if (this.player.y < zomBoss.y) {
          zomBoss.setDepth(12);
        } else {
          zomBoss.setDepth(7);
        }
        this.cultHeadSceneNum = 4;
        zomBoss.anims.play("z-pass-out");
        floatXP(this, zomBoss.x, zomBoss.y, `+${data.experience}`);
        zomBoss.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
          this.time.delayedCall(500, () => zomBoss.destroy());
        });
        saveGame();
      } else if (data?.from === "SaraOne" && this.saraOneSceneNum === 3) {
        this.time.delayedCall(500, () => {
          this.scene.pause("SceneOne");
          this.backgroundMusic.stop();
          this.scene.launch("CombatTB", {
            enemy: bossZombie(),
          });
        });
      } else if (data?.from === "LevelUpScene") {
        this.onLevelUpClosed();
        saveGame();
      }
      if (this.backgroundMusic.isPaused) {
        this.backgroundMusic.resume();
      } else if (!this.backgroundMusic.isPlaying) {
        this.backgroundMusic.play();
      }
    });

    // HUD UPDATES
    this.scene.launch("HudScene");

    // CAMERA
    this.physics.world.setBounds(0, 0, 2555, 1280);
    this.cameras.main.setZoom(2.8);
    this.cameras.main.startFollow(this.player);
    // PATROLS
    pathingAlch1(this);
    this.skelPatrol = pathingSkel(this);
    pathingZombie1(this);
    pathingZombie2(this);
    pathingZombie3(this);

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (pointer.button !== 0) return;
      if (this.movementDisabled) return;

      this.movementDisabled = true;
      this.player.setVelocity(0, 0);
      this.player.anims.stop();

      switch (this.lastDirection) {
        case "up":
          this.player.anims.play("halfslash-up", true);
          break;
        case "left":
          this.player.anims.play("halfslash-left", true);
          break;
        case "down":
          this.player.anims.play("halfslash-down", true);
          break;
        case "right":
          this.player.anims.play("halfslash-right", true);
          break;
      }

      this.player.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
        this.movementDisabled = false;
      });
      if (this.saraOneSceneNum !== 2) return;
      const zombies = [
        { sprite: this.zom1, num: 1 },
        { sprite: this.zom2, num: 2 },
        { sprite: this.zom3, num: 3 },
      ];

      for (const { sprite, num } of zombies) {
        const dist = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          sprite.x,
          sprite.y - 8,
        );

        if (dist < 48) {
          this.time.delayedCall(500, () => {
            this.zomNum = num;
            this.scene.pause("SceneOne");
            this.backgroundMusic.stop();
            this.scene.launch("CombatTB", { enemy: baseZombie() });
          });
          break;
        }
      }
    });
  }
  create() {
    const save = this.registry.get("saveData");

    if (!this.isNewGame && save) {
      console.log("[SceneOne] applying save", save);

      this.applySaveState(save);
      this.registry.remove("saveData");
    }

    this.createWorld();

    // Level up listener
    this.registry.events.on(
      "changedata-playerStats",
      this.onStatsChanged,
      this,
    );

    this.events.on(Phaser.Scenes.Events.RESUME, this.onStatsChanged, this);

    if (this.savedPlayerPosition) {
      this.player.setPosition(
        this.savedPlayerPosition.x,
        this.savedPlayerPosition.y,
      );
    }

    if (this.ghostFollow) {
      this.tweens.killTweensOf(this.ghost);
      this.ghost.destroy();
      ghostNpc(this, 5000, 5000);
      this.ghostCompanion = this.physics.add
        .sprite(this.player.x, this.player.y, "sgr", 0)
        .setCollideWorldBounds(true);
    }
    if (this.alchSceneNum === 3 && !this.ghostFollow) {
      demonGhost(this);
    }
    if (this.zomDeathCount === 3) {
      this.tweens.killTweensOf(this.zom1);
      this.zom1.anims?.stop();
      this.zom1.destroy();
      this.tweens.killTweensOf(this.zom2);
      this.zom2.anims?.stop();
      this.zom2.destroy();
      this.tweens.killTweensOf(this.zom3);
      this.zom3.anims?.stop();
      this.zom3.destroy();
      this.time.delayedCall(6000, () =>
        (this.npcs.getChildren() as Phaser.Physics.Arcade.Sprite[]).forEach(
          (npc, i) => {
            if (i === 12) {
              this.tweens.add({
                targets: npc,
                x: 722,
                y: 115,
                duration: 1000,
                onStart: () => {
                  npc.anims.play("cultist-male-walk-right", true);
                },
                onComplete: () => {
                  npc.anims.stop();
                  npc.setFrame(9);
                },
              });
            }
          },
        ),
      );
      fillerNpcs(this);
      hallwayGirlsDialogue(this);
      guysAlterDialogue(this);
      girlsLeftWallDialogue(this);
      threeMenGroup(this);
    }

    const escKey = this.input.keyboard?.addKey(
      Phaser.Input.Keyboard.KeyCodes.ESC,
    );
    escKey?.on("down", () => {
      this.scene.pause("SceneOne");
      this.scene.pause("HudScene");
      this.backgroundMusic.pause();
      this.scene.launch("GamePause", {
        playerStats: this.playerStats,
      });
    });
    this.depthSorter = setupDepthSorting(this, this.tileset);
    this.boxNpc.setDepth(this.boxNpc.y + 48);
    this.inventory.consumables.push(fireScroll);
  }

  update(_time: number, delta: number) {
    // INTERACTION LOGIC
    npcInteractionLogic(this);
    itemInteractionLogic(this);
    if (this.alchEvent && this.cultHeadSceneNum === 4) {
      singleTriggerDialogue(this, true);
    } else {
      singleTriggerDialogue(this, false);
    }

    // MOVEMENT AND NPC LOGIC
    playerMovement(this);
    pathingAlch2(this);
    this.depthSorter?.update();

    if (this.playerStats.suspicion >= 100) {
      this.playerStats.suspicion = this.playerStats.prevSus;
      this.time.delayedCall(1000, () => {
        this.scene.pause("SceneOne");
        this.backgroundMusic.stop();
        this.scene.launch("CombatTB", {
          enemy: cultHead(),
        });
      });
    }

    if (
      Math.abs(this.player.x - this.portal.x) <= 8 &&
      Math.abs(this.player.y - this.portal.y) <= 8
    ) {
      if (this.portalActive && this.portalSafe && !this.returnPorted) {
        this.player.x = this.returnPortal.x;
        this.player.y = this.returnPortal.y;
        this.player.setFrame(0);
        this.ported = true;
      } else if (this.portalActive && !this.portalSafe) {
        this.movementDisabled = true;
        this.player.x = 1120;
        this.player.setVelocity(0, 0);
        this.player.anims.stop();
        this.player.anims.play("pass-out", true);
        this.skelPatrolTimer?.remove(false);
        this.skelPatrol.pause();
        skelComment1(this);
        this.skelPatrolTimer = this.time.delayedCall(5000, () =>
          this.skelPatrol.play(),
        );
        for (let i = 0; i < 2; i++) {
          this.time.delayedCall(100 * i * 5, () => {
            this.player.setTint(0xff0000);
            this.time.delayedCall(100, () => {
              this.player.clearTint();
            });
          });
        }
        this.player.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
          this.time.delayedCall(500, () => {
            this.playerStats.health -= 15;
            this.player.anims.play("get-up", true);
            this.movementDisabled = false;
            this.game.events.emit("updateHUD", {
              player: this.playerStats,
            });
          });
        });
      }
    }

    if (
      Math.abs(this.player.x - this.returnPortal.x) <= 8 &&
      Math.abs(this.player.y - this.returnPortal.y) <= 8 &&
      !this.ported
    ) {
      this.player.x = this.portal.x;
      this.player.y = this.portal.y;
      this.player.setFrame(17);
      this.returnPorted = true;
    }

    if (
      (this.ported && Math.abs(this.player.x - this.returnPortal.x) > 32) ||
      Math.abs(this.player.y - this.returnPortal.y) > 32
    ) {
      this.ported = false;
    }

    if (
      (this.returnPorted && Math.abs(this.player.x - this.portal.x) > 32) ||
      Math.abs(this.player.y - this.portal.y) > 32
    ) {
      this.returnPorted = false;
    }

    if (this.ghostFollow && this.ghostCompanion) {
      // pick an offset based on the player's lastDirection
      let offsetX = 0;
      let offsetY = 0;

      switch (this.lastDirection) {
        case "up":
          offsetY = 56;
          break;
        case "down":
          offsetY = -56;
          break;
        case "left":
          offsetX = 56;
          break;
        case "right":
          offsetX = -56;
          break;
      }

      const targetX = this.player.x + offsetX;
      const targetY = this.player.y + offsetY;

      // smooth follow with delta scaling
      const speed = 0.05 * (delta / 16.67); // ~5% per frame at 60fps
      this.ghostCompanion.x = Phaser.Math.Linear(
        this.ghostCompanion.x,
        targetX,
        speed,
      );
      this.ghostCompanion.y = Phaser.Math.Linear(
        this.ghostCompanion.y,
        targetY,
        speed,
      );
    }
  }

  private onStatsChanged() {
    if (this.levelUpPending) return;
    if (this.playerStats.experience < this.playerStats.experienceGoal) return;

    this.levelUpPending = true;
    this.time.delayedCall(1000, () => {
      this.scene.pause();
      this.backgroundMusic.pause();
      this.scene.launch("LevelUpScene");
      this.scene.bringToTop("LevelUpScene");
    });
  }
  private onLevelUpClosed() {
    this.levelUpPending = false;
    this.registry.set("playerStats", this.playerStats);
    this.playerStats.health = this.playerStats.maxHealth;
    this.playerStats.magic = this.playerStats.maxMagic;
    this.registry.set("playerStats", this.playerStats);
    this.onStatsChanged(); // chains another level-up if there's still enough XP
  }
  private flashRedScreen() {
    return this.add
      .rectangle(
        this.player.x,
        this.player.y,
        window.innerWidth,
        window.innerHeight,
        0xff0000,
        0.3,
      )
      .setDepth(50)
      .setOrigin(0.5);
  }
}
