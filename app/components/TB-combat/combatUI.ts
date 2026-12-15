import type { CombatSceneState, TweenableGameObject } from "./combatSceneTypes";

const popOut = (
  scene: Phaser.Scene,
  targets: TweenableGameObject[],
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  delay = 0,
  onComplete?: () => void,
) => {
  targets.forEach((t) => {
    t.setPosition(fromX, fromY);
    t.setScale(0.2);
    t.setAlpha(0);
  });

  scene.tweens.add({
    targets,
    x: toX,
    y: toY,
    scale: 1,
    alpha: 0.5,
    duration: 500,
    delay,
    ease: "Back.Out",
    onComplete,
  });
};

const floaty = (scene: Phaser.Scene, targets: TweenableGameObject[]) => {
  scene.tweens.add({
    targets,
    y: "+=11",
    duration: 1000,
    yoyo: true,
    repeat: -1,
    ease: "Sine.InOut",
  });
};

const createSparkles = (
  scene: Phaser.Scene & CombatSceneState,
  x: number,
  y: number,
) => {
  const particles = scene.add.particles(x, y, "spark", {
    emitting: true,
    speed: { min: 20, max: 80 },
    angle: { min: 0, max: 360 },
    scale: { start: 0.8, end: 0 },
    alpha: { start: 0.9, end: 0 },
    lifespan: { min: 800, max: 1400 },
    quantity: 2,
    frequency: 250,
    gravityY: -20,
    blendMode: "ADD",
  });
  particles.setDepth(52);
  return particles;
};

export const showPlayerUI = (scene: Phaser.Scene & CombatSceneState) => {
  if (scene.attackVectorBase) return;

  const cx = scene.player.x;
  const cy = scene.player.y;

  // === FINAL POSITIONS ===
  const baseX = cx - 200;
  const baseY = cy - 200;

  const specialX = cx + 200;
  const specialY = cy - 200;

  const magickX = cx;
  const magickY = cy - 250;

  scene.sparklesPlayer = [];

  // === BASE (Q) ===
  if (scene.playerAttacks.jump.active) {
    scene.attackVectorBase = scene.add
      .graphics()
      .fillStyle(0x000000, 0.5)
      .lineStyle(3, 0xff0000, 1)
      .fillRoundedRect(-64, -32, 128, 64, 32)
      .strokeRoundedRect(-64, -32, 128, 64, 32)
      .setDepth(50)
      .setAlpha(0.3);

    scene.attackVectorBaseText = scene.add
      .text(0, 0, "Q-Jump", {
        fontSize: "24px",
        color: "#FF0000",
      })
      .setOrigin(0.5)
      .setDepth(51);

    popOut(
      scene,
      [scene.attackVectorBase, scene.attackVectorBaseText],
      cx,
      cy,
      baseX,
      baseY,
      100,
      () => {
        if (scene.attackVectorBase && scene.attackVectorBaseText) {
          floaty(scene, [scene.attackVectorBase, scene.attackVectorBaseText]);
        }
      },
    );
    scene.sparklesPlayer.push(createSparkles(scene, baseX, baseY));
  }

  // === SPECIAL (E) ===
  if (scene.playerAttacks.base.active) {
    scene.attackVectorSpecial = scene.add
      .graphics()
      .fillStyle(0x000000, 0.5)
      .lineStyle(3, 0xff0000, 1)
      .fillRoundedRect(-64, -32, 128, 64, 32)
      .strokeRoundedRect(-64, -32, 128, 64, 32)
      .setDepth(50)
      .setAlpha(0.3);

    scene.attackVectorSpecialText = scene.add
      .text(0, 0, "E-Punch", {
        fontSize: "24px",
        color: "#FF0000",
      })
      .setOrigin(0.5)
      .setDepth(51);

    popOut(
      scene,
      [scene.attackVectorSpecial, scene.attackVectorSpecialText],
      cx,
      cy,
      specialX,
      specialY,
      100,
      () => {
        if (scene.attackVectorSpecial && scene.attackVectorSpecialText) {
          floaty(scene, [
            scene.attackVectorSpecial,
            scene.attackVectorSpecialText,
          ]);
        }
      },
    );
    scene.sparklesPlayer.push(createSparkles(scene, specialX, specialY));
  }

  // === MAGICK (W) ===
  if (scene.playerAttacks.flame.active) {
    scene.attackVectorMagick = scene.add
      .graphics()
      .fillStyle(0x000000, 0.5)
      .lineStyle(3, 0xff0000, 1)
      .fillRoundedRect(-64, -32, 128, 64, 32)
      .strokeRoundedRect(-64, -32, 128, 64, 32)
      .setDepth(50)
      .setAlpha(0.3);

    scene.attackVectorMagickText = scene.add
      .text(0, 0, "W-Fireball", {
        fontSize: "24px",
        color: "#FF0000",
      })
      .setOrigin(0.5)
      .setDepth(51);
    popOut(
      scene,
      [scene.attackVectorMagick, scene.attackVectorMagickText],
      cx,
      cy,
      magickX,
      magickY,
      100,
      () => {
        if (scene.attackVectorMagick && scene.attackVectorMagickText) {
          floaty(scene, [
            scene.attackVectorMagick,
            scene.attackVectorMagickText,
          ]);
        }
      },
    );
    scene.sparklesPlayer.push(createSparkles(scene, magickX, magickY));
  }
};

export const timerUI = (scene: Phaser.Scene & CombatSceneState) => {
  scene.timerValue = 9.0; // seconds with milliseconds
  scene.timerText = scene.add
    .text(
      scene.player.x,
      scene.player.y - 420,
      `Time to Strike: ${scene.timerValue.toFixed(2)}`,
      {
        fontSize: "24px",
        color: "#FFFF00",
      },
    )
    .setOrigin(0.5)
    .setDepth(52);

  // Timer update event
  scene.timerEvent = scene.time.addEvent({
    delay: 50, // update every 50ms
    loop: true,
    callback: () => {
      if (scene.timerValue > 0 && scene.timerText) {
        scene.timerValue -= 0.05; // decrease 50ms per tick
        scene.timerText.setText(
          `Time to Strike: ${Math.max(scene.timerValue, 0).toFixed(2)}`,
        );
      } else if (scene.timerEvent) {
        scene.timerEvent.remove();
      }
    },
  });
};

export const playerUI = (scene: Phaser.Scene & CombatSceneState) => {
  if (scene.playerTurn && !scene.playerAttack) {
    showPlayerUI(scene);
    hideDefenseUI(scene);
  } else if (!scene.playerTurn) {
    showDefenseUI(scene);
    hidePlayerUI(scene);
  } else {
    hidePlayerUI(scene);
  }
};

export const qteUI = (scene: Phaser.Scene & CombatSceneState) => {
  if (scene.playerAttack) {
    scene.qte = scene.add
      .graphics()
      .fillStyle(0x000000, 0.6)
      .lineStyle(3, 0xff0000, 1)
      .fillRoundedRect(
        scene.enemySprite.x + 150,
        scene.enemySprite.y - 300,
        64,
        64,
        24,
      )
      .strokeRoundedRect(
        scene.enemySprite.x + 150,
        scene.enemySprite.y - 300,
        64,
        64,
        24,
      )
      .setDepth(50);

    scene.qteText = scene.add
      .text(
        scene.enemySprite.x + 150 + 32,
        scene.enemySprite.y - 300 + 32,
        "␣",
        {
          fontSize: "32px",
          color: "#FF0000",
        },
      )
      .setOrigin(0.5)
      .setDepth(51);
  } else {
    scene.qte?.destroy();
    scene.qteText?.destroy();
    scene.qte = undefined;
    scene.qte = undefined;
  }
};

export const hidePlayerUI = (scene: Phaser.Scene & CombatSceneState) => {
  scene.attackVectorBase?.destroy();
  scene.attackVectorSpecial?.destroy();
  scene.attackVectorMagick?.destroy();
  scene.attackVectorBaseText?.destroy();
  scene.attackVectorSpecialText?.destroy();
  scene.attackVectorMagickText?.destroy();
  scene.sparklesPlayer?.forEach((s) => {
    s.destroy();
  });
  scene.attackVectorBase = undefined;
  scene.attackVectorSpecial = undefined;
  scene.attackVectorMagick = undefined;
  scene.attackVectorBaseText = undefined;
  scene.attackVectorSpecialText = undefined;
  scene.attackVectorMagickText = undefined;
};

export const hideTimerUI = (scene: Phaser.Scene & CombatSceneState) => {
  scene.timerEvent?.destroy();
  scene.timerText?.destroy();
  scene.timerEvent = undefined;
  scene.timerText = undefined;
};

export const showDefenseUI = (scene: Phaser.Scene & CombatSceneState) => {
  if (scene.dodge) return;

  const cx = scene.player.x;
  const cy = scene.player.y;

  // === DODGE / PARRY (R) ===
  scene.dodge = scene.add
    .graphics()
    .fillStyle(0x000000, 0.5)
    .lineStyle(3, 0xff0000, 1)
    .fillRoundedRect(-64, -32, 128, 64, 32)
    .strokeRoundedRect(-64, -32, 128, 64, 32)
    .setDepth(50)
    .setAlpha(0.3);

  scene.dodgeText = scene.add
    .text(0, 0, "E-Dodge", {
      fontSize: "24px",
      color: "#FF0000",
    })
    .setOrigin(0.5)
    .setDepth(51);

  // === DODGE (F) ===
  scene.parry = scene.add
    .graphics()
    .fillStyle(0x000000, 0.5)
    .lineStyle(3, 0xff0000, 1)
    .fillRoundedRect(-64, -32, 128, 64, 32)
    .strokeRoundedRect(-64, -32, 128, 64, 32)
    .setDepth(50)
    .setAlpha(0.3);

  scene.parryText = scene.add
    .text(0, 0, "Q-Parry", {
      fontSize: "24px",
      color: "#FF0000",
    })
    .setOrigin(0.5)
    .setDepth(51);

  // === FINAL POSITIONS ===
  const dodgeX = cx + 200;
  const dodgeY = cy - 200;

  const parryX = cx - 200;
  const parryY = cy - 200;

  // === POP OUT + FLOATY ===
  popOut(
    scene,
    [scene.dodge, scene.dodgeText],
    cx,
    cy,
    dodgeX,
    dodgeY,
    120,
    () => {
      if (scene.dodge && scene.dodgeText) {
        floaty(scene, [scene.dodge, scene.dodgeText]);
      }
    },
  );

  popOut(
    scene,
    [scene.parry, scene.parryText],
    cx,
    cy,
    parryX,
    parryY,
    160,
    () => {
      if (scene.parry && scene.parryText) {
        floaty(scene, [scene.parry, scene.parryText]);
      }
    },
  );

  // === SPARKLES ===
  scene.sparklesDefense = [
    createSparkles(scene, dodgeX, dodgeY),
    createSparkles(scene, parryX, parryY),
  ];
};

export const hideDefenseUI = (scene: Phaser.Scene & CombatSceneState) => {
  scene.dodge?.destroy();
  scene.parry?.destroy();
  scene.dodgeText?.destroy();
  scene.parryText?.destroy();
  scene.sparklesDefense?.forEach((s) => {
    s.destroy();
  });
  scene.dodge = undefined;
  scene.dodgeText = undefined;
  scene.parry = undefined;
  scene.parry = undefined;
};
