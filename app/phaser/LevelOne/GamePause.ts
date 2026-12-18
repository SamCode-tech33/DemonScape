import type PlayerStatsManager from "@/app/state/PlayerStats";
import type InventoryRegistry from "@/app/state/Inventory";
import type { PlayerAttacks } from "@/app/components/demonScapeTypes";
import type { ConsumableItem } from "@/app/state/Inventory";

export default class GamePause extends Phaser.Scene {
  public music!: Phaser.Sound.BaseSound;
  public playerStats!: PlayerStatsManager;
  public pauseMusic!: Phaser.Sound.BaseSound;
  public inventory!: InventoryRegistry;
  public selectedConsumable: ConsumableItem | undefined = undefined;
  public selectedIndex!: number;
  public highlight!: Phaser.GameObjects.Rectangle;

  public playerAttacks!: PlayerAttacks;

  public fireSpellLearned!: Phaser.GameObjects.Sprite;
  public earthAflame!: Phaser.GameObjects.Sprite;

  public inventoryPage!: Phaser.GameObjects.Container;
  public charPage!: Phaser.GameObjects.Container;
  public susPage!: Phaser.GameObjects.Container;
  public worldPage!: Phaser.GameObjects.Container;
  public rebelPage!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: "GamePause" });
  }

  preload() {
    this.load.image(
      "pause-background",
      "/assets/pause-menu/pause-menu-background.png",
    );
    this.load.image("character", "/assets/main-character1.png");

    this.load.audio("dark-logic", "/assets/music/dark-logic.mp3");

    this.load.spritesheet(
      "fire-spell-learned-effect",
      "/assets/pause-menu/fire-spell-learned-effect.png",
      { frameWidth: 512, frameHeight: 512, endFrame: 35 },
    );

    this.load.spritesheet(
      "earth-aflame",
      "/assets/pause-menu/earth-aflame.png",
      { frameWidth: 512, frameHeight: 512, endFrame: 35 },
    );
  }

  create() {
    this.playerStats = this.registry.get("playerStats") as PlayerStatsManager;
    this.inventory = this.registry.get("inventory") as InventoryRegistry;
    this.playerAttacks = this.registry.get("playerAttacks") as PlayerAttacks;

    this.pauseMusic = this.sound.add("dark-logic", {
      loop: true,
      volume: 1,
    });

    console.log(this.inventory.consumables.length, this.inventory.consumables);

    this.pauseMusic.play();

    const background = this.add
      .image(this.scale.width / 2, this.scale.height / 2, "pause-background")
      .setOrigin(0.5);

    background.displayWidth = this.scale.width;
    background.displayHeight = this.scale.height;

    // Tabs — each has a display name, a keyboard shortcut letter, and a page id
    const tabs = [
      { tabName: "Character", key: "C" },
      { tabName: "Inventory", key: "I" },
      { tabName: "Suspicion", key: "S" },
      { tabName: "World Corruption", key: "W" },
      { tabName: "Rebel Forces", key: "R" },
    ];

    const tabButtons: Phaser.GameObjects.Text[] = [];
    const pages: Record<string, Phaser.GameObjects.Container> = {};
    const menuWidth = this.scale.width;
    const menuHeight = this.scale.height;
    const tabHeight = 50;
    const tabWidth = menuWidth / tabs.length;
    const tabTop = -menuHeight / 2;
    const menu = this.add.container(
      this.scale.width / 2,
      this.scale.height / 2,
    );

    // Main menu background (see-through panel covering the full screen)
    const bg = this.add.graphics();

    bg.fillStyle(0x444444, 0.65);
    bg.lineStyle(1, 0xcccccc, 0.3);

    bg.fillRoundedRect(
      -menuWidth / 2,
      -menuHeight / 2,
      menuWidth,
      menuHeight,
      18,
    );

    bg.strokeRoundedRect(
      -menuWidth / 2,
      -menuHeight / 2,
      menuWidth,
      menuHeight,
      18,
    );

    menu.add(bg);

    // Character image lives inside the menu container so it can be shown/hidden
    // per-tab. It's positioned in the right half of the box.
    const characterImage = this.add
      .image(menuWidth / 4, tabHeight, "character")
      .setOrigin(0.5, 0.5)
      .setScale(0.75);
    characterImage.visible = false;
    menu.add(characterImage);

    this.earthAflame = this.add
      .sprite(0, 0, "earth-aflame")
      .setOrigin(0.5, 0.5);
    this.earthAflame.visible = false;
    menu.add(this.earthAflame);

    this.anims.create({
      key: "earth-aflame",
      frames: this.anims.generateFrameNumbers("earth-aflame", {
        start: 0,
        end: 35,
      }),
      frameRate: 9,
      repeat: -1,
    });

    this.fireSpellLearned = this.add
      .sprite(menuWidth / 4, tabHeight, "fire-spell-learned-effect")
      .setOrigin(0.5, 0.5)
      .setScale(1.5);
    menu.add(this.fireSpellLearned);

    this.anims.create({
      key: "fire-spell-learn",
      frames: this.anims.generateFrameNumbers("fire-spell-learned-effect", {
        start: 0,
        end: 35,
      }),
      frameRate: 18,
      repeat: 0,
    });

    // Tabs that should show the character on the right half of the box
    const tabsWithCharacter = new Set(["Inventory", "Character"]);

    const tabsWithEarthAflame = new Set(["World Corruption"]);

    this.highlight = this.add
      .rectangle(0, 0, 252, 40)
      .setStrokeStyle(4, 0xffffff)
      .setFillStyle(0x000000, 0)
      .setVisible(false)
      .setOrigin(0, 0.5);

    tabs.forEach((tabInfo, index) => {
      const { tabName, key } = tabInfo;

      const tabX = -menuWidth / 2 + index * tabWidth;

      const tab = this.add
        .text(tabX, tabTop, `(${key}) ${tabName}`, {
          fontFamily: "mostean",
          fontSize: "32px",
          color: "gold",
          backgroundColor: "#960000",
          align: "center",
          fixedWidth: tabWidth,
          fixedHeight: tabHeight,
          padding: {
            left: 8,
            right: 8,
            top: 8,
            bottom: 8,
          },
        })
        .setOrigin(0, 0)
        .setInteractive({ useHandCursor: true });

      tabButtons.push(tab);
      menu.add(tab);

      const page = this.add.container(0, 0);
      page.visible = false;

      switch (tabName) {
        case "Character":
          this.charPage = page;
          this.buildCharPage();
          break;
        case "Inventory": {
          this.inventoryPage = page;
          this.buildInventoryPage();
          break;
        }
        case "Suspicion":
          this.susPage = page;
          this.buildSusPage();
          break;
        case "World Corruption":
          this.worldPage = page;
          this.buildWorldPage();
          break;
        case "Rebel Forces":
          this.rebelPage = page;
          this.buildRebelPage();
          break;
        default:
          console.log("error in menu tab selection");
      }

      pages[tabName] = page;
      menu.add(page);

      tab.on("pointerdown", () => switchMenu(tabName));
    });

    const switchMenu = (tabName: string) => {
      Object.values(pages).forEach((page) => {
        page.visible = false;
      });

      pages[tabName].visible = true;

      tabButtons.forEach((button) => {
        button.setBackgroundColor("#721616");
      });

      const active = tabButtons.find((b) => b.text.endsWith(tabName));
      active?.setBackgroundColor("#825656");

      // Character only shows in the right half of the box on these tabs
      characterImage.visible = tabsWithCharacter.has(tabName);
      this.earthAflame.visible = tabsWithEarthAflame.has(tabName);
    };

    switchMenu("Character");

    // Keyboard shortcuts: I / C / S / W / R switch tabs directly
    tabs.forEach(({ tabName, key }) => {
      const keyCode = (
        Phaser.Input.Keyboard.KeyCodes as Record<string, number>
      )[key];
      const keyObj = this.input.keyboard?.addKey(keyCode);
      keyObj?.on("down", () => switchMenu(tabName));
    });

    this.input.keyboard?.on("keydown-ENTER", () => {
      if (pages.Inventory.visible) {
        this.consumeItem();
      }
    });

    const escKey = this.input.keyboard?.addKey(
      Phaser.Input.Keyboard.KeyCodes.ESC,
    );
    escKey?.on("down", () => {
      this.scene.stop("GamePause");
      this.pauseMusic.pause();
      this.scene.resume("SceneOne");
      this.scene.resume("HudScene", {
        enemyStats: {
          enemyPresence: false,
          health: 0,
          maxHealth: 0,
          magic: 0,
          maxMagic: 0,
        },
      });
    });
  }

  private buildCharPage() {
    const contentTop = -this.scale.height / 2 + 50;
    const charStatDisplay = [
      `Health: ${this.playerStats.health} / ${this.playerStats.maxHealth}`,
      `Mana: ${this.playerStats.magic} / ${this.playerStats.maxMagic}`,
      `Experience: ${this.playerStats.experience} / ${this.playerStats.experienceGoal}`,
      `Strength: ${this.playerStats.str}`,
      `Intelligence: ${this.playerStats.int}`,
      `Stamina: ${this.playerStats.sta}`,
      `Wisdom: ${this.playerStats.wis}`,
      `Agility: ${this.playerStats.agi}`,
      `Hit: ${this.playerStats.hit}`,
    ];

    this.charPage.add(
      this.add.text(
        -this.scale.width / 2 + 100,
        contentTop + 20,
        `Level: ${this.playerStats.level}`,
        {
          fontFamily: "mostean",
          fontSize: "56px",
          color: "#ffffff",
        },
      ),
    );
    charStatDisplay.map((stat: string, i: number) =>
      this.charPage.add(
        this.add.text(
          -this.scale.width / 2 + 100,
          contentTop + i * 40 + 150,
          stat,
          {
            fontFamily: "mostean",
            fontSize: "36px",
            color: "#ffffff",
          },
        ),
      ),
    );
    this.charPage.add(
      this.add.text(-this.scale.width / 2 + 800, contentTop + 20, `Equipment`, {
        fontFamily: "mostean",
        fontSize: "48px",
        color: "#ffffff",
      }),
    );
  }

  private buildInventoryPage() {
    const { consumables } = this.inventory;
    const sizeX = 200;
    const sizeY = 32;
    const startX = -this.scale.width / 2 + 48;
    const contentTop = -this.scale.height / 2 + 50;
    const startY = contentTop + 20 + 64 / 2;

    // keep the highlight alive: detach it before destroying the old children
    this.inventoryPage.remove(this.highlight, false);
    this.inventoryPage.removeAll(true); // true = destroy the old slots, icons and labels

    if (!consumables.length) {
      this.highlight.setVisible(false);
      this.selectedConsumable = undefined; // adjust to your type
      this.inventoryPage.add(
        this.add.text(-this.scale.width / 2 + 20, contentTop + 20, "Nothing", {
          fontFamily: "mostean",
          fontSize: "48px",
          color: "#ffffff",
        }),
      );
      return;
    }
    const rowGap = 8;
    const rowH = sizeY + rowGap;
    this.inventoryPage.add(this.highlight);
    this.selectedConsumable = consumables[0];
    this.selectedIndex = 0;

    consumables.forEach((consumable: ConsumableItem, i: number) => {
      const y = startY + i * rowH;
      const iconSize = 32;

      this;

      const slot = this.add
        .rectangle(startX, y, sizeX, sizeY)
        .setOrigin(0, 0.5)
        .setInteractive({ useHandCursor: true });

      const icon = this.add
        .image(startX + 12, y, consumable.texture)
        .setDisplaySize(iconSize, iconSize);

      const label = this.add
        .text(startX + 8 + iconSize + 6, y, consumable.name, {
          fontSize: "24px",
          fontFamily: "mostean",
        })
        .setOrigin(0, 0.5);

      const useButton = this.add
        .rectangle(startX + 204, y, iconSize, iconSize, 0xffd75e, 0.6)
        .setOrigin(0, 0.5)
        .setInteractive({ useHandCursor: true });

      const useButtonLabel = this.add
        .text(startX + 204 + useButton.width / 2, y, "Use", {
          fontSize: "20px",
          fontFamily: "mostean",
          color: "red",
        })
        .setOrigin(0.5, 0.5);

      useButton.on("pointerover", () => {
        useButton.setFillStyle(0xffe58a, 0.85);
      });

      useButton.on("pointerout", () => {
        useButton.setFillStyle(0xffd75e, 0.6);
      });

      slot.on("pointerdown", () => {
        this.selectedConsumable = consumable;
        this.selectedIndex = i;
        this.highlight.setPosition(startX - 8, y).setVisible(true);
        this.inventoryPage.bringToTop(this.highlight);
      });

      useButton.on("pointerdown", () => this.consumeItem());

      this.inventoryPage.add([slot, icon, label, useButton, useButtonLabel]);
    });
    this.selectedIndex = Math.min(
      this.selectedIndex ?? 0,
      consumables.length - 1,
    );
    const newY = startY + this.selectedIndex * rowH;
    this.highlight.setPosition(startX - 8, newY).setVisible(true);
  }

  private consumeItem() {
    this.selectedConsumable?.effect(this);
    this.inventory.consumables.splice(this.selectedIndex, 1);
    if (
      this.selectedConsumable?.type === "fire-scroll" &&
      this.selectedConsumable
    ) {
      this.fireSpellLearned.anims.play("fire-spell-learn", true);
    }
    this.selectedConsumable = undefined;
    console.log(
      this.inventory.consumables.length,
      this.inventory.consumables,
      this.selectedConsumable,
    );
    this.buildInventoryPage();
  }

  private buildSusPage() {
    const contentTop = -this.scale.height / 2 + 50;
    this.susPage.add(
      this.add.text(
        -this.scale.width / 2 + 100,
        contentTop + 20,
        `${this.playerStats.suspicion}% Suspicion`,
        {
          fontFamily: "mostean",
          fontSize: "56px",
          color: "#ffffff",
        },
      ),
    );
  }

  private buildWorldPage() {
    const contentTop = -this.scale.height / 2 + 50;
    this.earthAflame.anims.play("earth-aflame", true);
    this.worldPage.add(
      this.add.text(
        -this.scale.width / 2 + 100,
        contentTop + 20,
        `93% World Corruption`,
        {
          fontFamily: "mostean",
          fontSize: "56px",
          color: "#ffffff",
        },
      ),
    );
  }

  private buildRebelPage() {
    const contentTop = -this.scale.height / 2 + 50;
    this.rebelPage.add(
      this.add.text(-this.scale.width / 2 + 100, contentTop + 20, `Scattered`, {
        fontFamily: "mostean",
        fontSize: "56px",
        color: "#ffffff",
      }),
    );
  }
}
