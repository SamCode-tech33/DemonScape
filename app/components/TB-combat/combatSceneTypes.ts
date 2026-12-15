import type Phaser from "phaser";
import type PlayerStatsManager from "@/app/state/PlayerStats";
import type { EnemyType } from "../enemies/enemyObjectType";
import type { PlayerAttacks } from "../demonScapeTypes";

export interface CombatSceneState {
  music: Phaser.Sound.BaseSound;
  player: Phaser.Physics.Arcade.Sprite;
  enemy: EnemyType;
  enemySprite: Phaser.Physics.Arcade.Sprite;
  boss: boolean;
  playerTurn: boolean;
  playerAttack: boolean;
  attackVectorBase: Phaser.GameObjects.Graphics | undefined;
  attackVectorSpecial: Phaser.GameObjects.Graphics | undefined;
  attackVectorMagick: Phaser.GameObjects.Graphics | undefined;
  attackVectorBaseText: Phaser.GameObjects.Text | undefined;
  attackVectorSpecialText: Phaser.GameObjects.Text | undefined;
  attackVectorMagickText: Phaser.GameObjects.Text | undefined;
  qte: Phaser.GameObjects.Graphics | undefined;
  qteText: Phaser.GameObjects.Text | undefined;

  playerStats: PlayerStatsManager;
  playerAttacks: PlayerAttacks;

  timerValue: number;
  timerText: Phaser.GameObjects.Text | undefined;
  timerEvent: Phaser.Time.TimerEvent | undefined;
  dodge: Phaser.GameObjects.Graphics | undefined;
  dodgeText: Phaser.GameObjects.Text | undefined;
  parry: Phaser.GameObjects.Graphics | undefined;
  parryText: Phaser.GameObjects.Text | undefined;
  sparklesPlayer?: Phaser.GameObjects.Particles.ParticleEmitter[];
  sparklesDefense?: Phaser.GameObjects.Particles.ParticleEmitter[];
  fireball: Phaser.GameObjects.Sprite;
}

type HasAlpha =
  | Phaser.GameObjects.Components.Alpha
  | Phaser.GameObjects.Components.AlphaSingle;

export type TweenableGameObject = Phaser.GameObjects.GameObject &
  Phaser.GameObjects.Components.Transform &
  HasAlpha;
