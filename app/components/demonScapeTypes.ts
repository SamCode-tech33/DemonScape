import type PlayerStatsManager from "@/app/state/PlayerStats";
import InventoryRegistry from "../state/Inventory";

export type WASDAndArrowKeys = {
  up: Phaser.Input.Keyboard.Key;
  down: Phaser.Input.Keyboard.Key;
  left: Phaser.Input.Keyboard.Key;
  right: Phaser.Input.Keyboard.Key;
  w: Phaser.Input.Keyboard.Key;
  a: Phaser.Input.Keyboard.Key;
  s: Phaser.Input.Keyboard.Key;
  d: Phaser.Input.Keyboard.Key;
  space: Phaser.Input.Keyboard.Key;
  shift: Phaser.Input.Keyboard.Key;
};

export type EnemyStats = {
  health: number;
  maxHealth: number;
  magic: number;
  maxMagic: number;
  experience: number;
};

export type NpcsInteraction = {
  name: string;
  sprite?: Phaser.GameObjects.Sprite | Phaser.Physics.Arcade.Sprite;
  floatRect: number;
  floatText: number;
  scene: string;
  range: number;
}[];

export type NpcInRange = {
  name: string;
  sprite?: Phaser.GameObjects.Sprite | Phaser.Physics.Arcade.Sprite;
  floatRect: number;
  floatText: number;
  scene: string;
} | null;

export type ItemsInteraction = {
  name: string;
  sprite?: Phaser.GameObjects.Sprite | Phaser.Physics.Arcade.Sprite;
  float: number;
  range: number;
}[];

export type ItemInRange = {
  name: string;
  sprite?: Phaser.GameObjects.Sprite | Phaser.Physics.Arcade.Sprite;
  float: number;
} | null;

export interface DialogueChoice {
  text: string;
  next: number;
  sus?: number;
}

export interface DialogueNode {
  text: string;
  dialogueLine: string;
  emote: string;
  choices?: DialogueChoice[];
}
export interface ConvoSceneState {
  currentNodeIndex: number;
  dialogueText: Phaser.GameObjects.Text;
  choiceTexts: Phaser.GameObjects.Text[];
  music: Phaser.Sound.BaseSound;
  voiceDialogue: Phaser.Sound.BaseSound | null;
  dialogueNodes: DialogueNode[];
  speechInterval: NodeJS.Timeout | null;
  speakerText: Phaser.GameObjects.Text;
  playerSpeaker: Phaser.GameObjects.Text;
  emoteText: Phaser.GameObjects.Text;
  emoteBg: Phaser.GameObjects.Rectangle;
  dialogueScene: number;
  fromScene: string;
  speakerName: string;
  voiceLoop: boolean;
  manyOptionsNode: number;
  playerStats?: PlayerStatsManager;
  susText: Phaser.GameObjects.Text;
  suspiciousType: boolean;
}
export interface SaveState {
  userId: string;
  slot: 1 | 2 | 3;
  inventory: InventoryRegistry;
  scene: {
    alchSceneNum: number;
    saraOneSceneNum: number;
    cultHeadSceneNum: number;
  };

  player: {
    x: number;
    y: number;
    lastDirection: string;
    stats: PlayerStatsManager;
    ghostFollow: boolean;
  };

  combat: {
    zomDeathCount: number;
    zomNum: number;
  };

  flags: {
    alchEvent: boolean;
    movementDisabled: boolean;
    skelTalk: boolean;
  };

  meta: {
    updatedAt: Date;
  };
}
