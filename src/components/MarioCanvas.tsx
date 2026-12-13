import { useEffect, useRef } from 'react';
import { GRID_ROWS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from '../data/marioLevels';
import { renderMarioWorld } from '../game/marioRenderer';
import type {
  CoinPickup,
  EnemyEntity,
  FireballEntity,
  FloatingScore,
  GameScreenState,
  HudSnapshot,
  InputState,
  ItemEntity,
  MovingPlatform,
  Particle,
  PowerState,
  StageConfig,
  TileCell,
  TileKind,
} from '../types/mario';
import { marioAudio } from '../utils/marioAudio';

interface MarioCanvasProps {
  stage: StageConfig;
  runKey: number;
  screenState: GameScreenState;
  initialPower: PowerState;
  initialScore: number;
  initialCoins: number;
  initialLives: number;
  inputRef: React.MutableRefObject<InputState>;
  onHudUpdate: (hud: HudSnapshot) => void;
  onStageClear: (finalScore: number, finalCoins: number, finalLives: number, finalPower: PowerState, timeBonus: number) => void;
  onGameOver: (finalScore: number, finalCoins: number) => void;
}

function isSolidTile(kind: TileKind): boolean {
  return kind !== 'empty';
}

function parseStageMap(stage: StageConfig) {
  const rows = stage.map.length;
  const cols = stage.map[0].length;
  const tiles: TileCell[][] = [];
  const coins: CoinPickup[] = [];
  const enemies: EnemyEntity[] = [];
  let flagCol = cols - 10;
  let coinId = 1;
  let enemyId = 1;

  for (let r = 0; r < rows; r++) {
    const rowCells: TileCell[] = [];
    const line = stage.map[r];
    for (let c = 0; c < cols; c++) {
      const ch = line[c] ?? '.';
      let cell: TileCell = { kind: 'empty', bumpOffset: 0, bumpVel: 0 };

      if (ch === '#') cell = { kind: 'ground', bumpOffset: 0, bumpVel: 0 };
      else if (ch === 'B') cell = { kind: 'brick', bumpOffset: 0, bumpVel: 0 };
      else if (ch === '?') cell = { kind: 'question', reward: 'coin', bumpOffset: 0, bumpVel: 0 };
      else if (ch === 'M') cell = { kind: 'question', reward: 'powerup', bumpOffset: 0, bumpVel: 0 };
      else if (ch === '*') cell = { kind: 'question', reward: 'star', bumpOffset: 0, bumpVel: 0 };
      else if (ch === 'H') cell = { kind: 'hard', bumpOffset: 0, bumpVel: 0 };
      else if (ch === '[') cell = { kind: 'pipeTopL', bumpOffset: 0, bumpVel: 0 };
      else if (ch === ']') cell = { kind: 'pipeTopR', bumpOffset: 0, bumpVel: 0 };
      else if (ch === '{') cell = { kind: 'pipeBodyL', bumpOffset: 0, bumpVel: 0 };
      else if (ch === '}') cell = { kind: 'pipeBodyR', bumpOffset: 0, bumpVel: 0 };
      else if (ch === 'F') flagCol = c;
      else if (ch === 'o') {
        coins.push({
          id: coinId++,
          x: c * TILE_SIZE,
          y: r * TILE_SIZE,
          collected: false,
        });
      } else if (ch === 'G') {
        enemies.push({
          id: enemyId++,
          type: 'goomba',
          state: 'walk',
          x: c * TILE_SIZE + 3,
          y: r * TILE_SIZE + 4,
          vx: -62,
          vy: 0,
          width: 30,
          height: 32,
          facing: -1,
          alive: true,
          squishTimer: 0,
        });
      } else if (ch === 'K') {
        enemies.push({
          id: enemyId++,
          type: 'koopa',
          state: 'walk',
          x: c * TILE_SIZE + 3,
          y: r * TILE_SIZE - 4,
          vx: -58,
          vy: 0,
          width: 30,
          height: 40,
          facing: -1,
          alive: true,
          squishTimer: 0,
        });
      }

      rowCells.push(cell);
    }
    tiles.push(rowCells);
  }

  const platforms: MovingPlatform[] = (stage.movingPlatforms ?? []).map((p) => ({
    x: p.col * TILE_SIZE,
    y: p.row * TILE_SIZE,
    width: p.widthTiles * TILE_SIZE,
    height: 14,
    minX: p.col * TILE_SIZE,
    maxX: (p.col + p.rangeTiles) * TILE_SIZE,
    vx: p.speed,
  }));

  return { tiles, coins, enemies, platforms, flagCol, cols };
}

export function MarioCanvas({
  stage,
  runKey,
  screenState,
  initialPower,
  initialScore,
  initialCoins,
  initialLives,
  inputRef,
  onHudUpdate,
  onStageClear,
  onGameOver,
}: MarioCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenStateRef = useRef<GameScreenState>(screenState);
  screenStateRef.current = screenState;

  const callbacksRef = useRef({ onHudUpdate, onStageClear, onGameOver });
  callbacksRef.current = { onHudUpdate, onStageClear, onGameOver };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const world = parseStageMap(stage);
    const maxWorldWidth = world.cols * TILE_SIZE;
    const groundTopY = (GRID_ROWS - 2) * TILE_SIZE;

    let score = initialScore;
    let coinsCount = initialCoins;
    let lives = initialLives;
    let timeLeft = stage.timeLimit;
    let animTime = 0;
    let cameraX = 0;

    let itemId = 1;
    let fireballId = 1;
    let comboStomp = 0;
    let prevJumpPressed = false;
    let prevFirePressed = false;
    let fireCooldown = 0;
    let coyoteTimer = 0;
    let jumpBufferTimer = 0;
    let hudSyncAccum = 0;

    const items: ItemEntity[] = [];
    const fireballs: FireballEntity[] = [];
    const particles: Particle[] = [];
    const floatingScores: FloatingScore[] = [];

    const player = {
      x: TILE_SIZE * 2.5,
      y: groundTopY - (initialPower === 'small' ? 32 : 48),
      width: 26,
      height: initialPower === 'small' ? 32 : 48,
      vx: 0,
      vy: 0,
      facing: 1 as 1 | -1,
      onGround: false,
      power: initialPower as PowerState,
      invulnTimer: 0,
      starTimer: 0,
      dead: false,
      deathTimer: 0,
      hiddenInCastle: false,
    };

    let clearPhase: 'none' | 'slide' | 'walk' | 'done' = 'none';
    let flagSlideY = groundTopY - TILE_SIZE * 7.5 + 12;

    const addScore = (pts: number, x: number, y: number, label?: string, color = '#FFFFFF') => {
      score += pts;
      floatingScores.push({
        x,
        y,
        text: label ?? `+${pts}`,
        life: 0.75,
        color,
      });
    };

    const addCoin = (x: number, y: number) => {
      coinsCount += 1;
      marioAudio.playCoin();
      addScore(100, x, y - 10, '+100', '#FDE047');
      if (coinsCount >= 100) {
        coinsCount -= 100;
        lives += 1;
        marioAudio.playOneUp();
        addScore(0, x, y - 26, '1UP!', '#4ADE80');
      }
    };

    const setPlayerPower = (next: PowerState) => {
      const oldH = player.height;
      const newH = next === 'small' ? 32 : 48;
      player.y -= newH - oldH;
      player.height = newH;
      player.power = next;
    };

    const damagePlayer = () => {
      if (player.invulnTimer > 0 || player.starTimer > 0 || player.dead) return;
      if (player.power === 'fire' || player.power === 'big') {
        marioAudio.playPowerDown();
        setPlayerPower('small');
        player.invulnTimer = 1.8;
      } else {
        killPlayer();
      }
    };

    const killPlayer = () => {
      if (player.dead) return;
      player.dead = true;
      player.deathTimer = 1.6;
      player.vx = 0;
      player.vy = -480;
      marioAudio.playDeath();
    };

    const respawnAfterDeath = () => {
      lives -= 1;
      if (lives <= 0) {
        callbacksRef.current.onGameOver(score, coinsCount);
        return;
      }
      // Reset player to safe start or nearest checkpoint
      const checkpointX = player.x > maxWorldWidth * 0.45 ? maxWorldWidth * 0.42 : TILE_SIZE * 2.5;
      player.x = checkpointX;
      player.y = TILE_SIZE * 4;
      player.vx = 0;
      player.vy = 0;
      player.dead = false;
      player.invulnTimer = 2.0;
      player.starTimer = 0;
      setPlayerPower('small');
      cameraX = Math.max(0, player.x - VIEW_WIDTH * 0.35);
      marioAudio.startBgm(stage.theme);
    };

    const spawnBrickShards = (col: number, row: number) => {
      const cx = col * TILE_SIZE + TILE_SIZE / 2;
      const cy = row * TILE_SIZE + TILE_SIZE / 2;
      const dirs = [
        { vx: -110, vy: -340 },
        { vx: 110, vy: -340 },
        { vx: -75, vy: -220 },
        { vx: 75, vy: -220 },
      ];
      for (const d of dirs) {
        particles.push({
          x: cx,
          y: cy,
          vx: d.vx,
          vy: d.vy,
          size: 8,
          color: stage.theme === 'underground' ? '#4C82C9' : '#B84A27',
          life: 0.9,
          gravity: true,
        });
      }
    };

    const triggerBlockHit = (col: number, row: number) => {
      const cell = world.tiles[row]?.[col];
      if (!cell) return;

      if (cell.kind === 'brick') {
        if (player.power === 'big' || player.power === 'fire') {
          cell.kind = 'empty';
          marioAudio.playBrickBreak();
          spawnBrickShards(col, row);
          addScore(50, col * TILE_SIZE + 18, row * TILE_SIZE);
        } else {
          cell.bumpVel = -140;
          marioAudio.playBlockBump();
        }
      } else if (cell.kind === 'question') {
        const reward = cell.reward ?? 'coin';
        cell.kind = 'used';
        cell.bumpVel = -150;

        const spawnX = col * TILE_SIZE + 3;
        const spawnY = row * TILE_SIZE;

        if (reward === 'coin') {
          addCoin(spawnX + 12, spawnY);
          items.push({
            id: itemId++,
            type: 'popupCoin',
            x: spawnX,
            y: spawnY - 24,
            vx: 0,
            vy: -260,
            width: 30,
            height: 30,
            emergeY: spawnY - 36,
            active: true,
            life: 0.45,
          });
        } else if (reward === 'powerup') {
          const itemType = player.power === 'small' ? 'mushroom' : 'flower';
          marioAudio.playBlockBump();
          items.push({
            id: itemId++,
            type: itemType,
            x: spawnX,
            y: spawnY - 8,
            vx: itemType === 'mushroom' ? 85 : 0,
            vy: 0,
            width: 30,
            height: 30,
            emergeY: spawnY - 31,
            active: true,
            life: 99,
          });
        } else if (reward === 'star') {
          marioAudio.playBlockBump();
          items.push({
            id: itemId++,
            type: 'star',
            x: spawnX,
            y: spawnY - 8,
            vx: 115,
            vy: -220,
            width: 30,
            height: 30,
            emergeY: spawnY - 31,
            active: true,
            life: 99,
          });
        }
      } else if (cell.kind === 'used' || cell.kind === 'hard') {
        marioAudio.playBlockBump();
      }
    };

    const resolveMapHorizontal = (ent: { x: number; y: number; width: number; height: number; vx: number }) => {
      const topRow = Math.floor((ent.y + 3) / TILE_SIZE);
      const bottomRow = Math.floor((ent.y + ent.height - 3) / TILE_SIZE);

      if (ent.vx > 0) {
        const rightCol = Math.floor((ent.x + ent.width) / TILE_SIZE);
        for (let r = topRow; r <= bottomRow; r++) {
          const cell = world.tiles[r]?.[rightCol];
          if (cell && isSolidTile(cell.kind)) {
            ent.x = rightCol * TILE_SIZE - ent.width;
            return true;
          }
        }
      } else if (ent.vx < 0) {
        const leftCol = Math.floor(ent.x / TILE_SIZE);
        for (let r = topRow; r <= bottomRow; r++) {
          const cell = world.tiles[r]?.[leftCol];
          if (cell && isSolidTile(cell.kind)) {
            ent.x = (leftCol + 1) * TILE_SIZE;
            return true;
          }
        }
      }
      return false;
    };

    const resolveMapVertical = (
      ent: { x: number; y: number; width: number; height: number; vy: number },
      onHeadBump?: (col: number, row: number) => void
    ): 'ground' | 'ceiling' | 'none' => {
      const leftCol = Math.floor((ent.x + 4) / TILE_SIZE);
      const rightCol = Math.floor((ent.x + ent.width - 4) / TILE_SIZE);

      if (ent.vy >= 0) {
        const bottomRow = Math.floor((ent.y + ent.height) / TILE_SIZE);
        for (let c = leftCol; c <= rightCol; c++) {
          const cell = world.tiles[bottomRow]?.[c];
          if (cell && isSolidTile(cell.kind)) {
            ent.y = bottomRow * TILE_SIZE - ent.height;
            ent.vy = 0;
            return 'ground';
          }
        }
      } else {
        const topRow = Math.floor(ent.y / TILE_SIZE);
        let hitCeiling = false;
        let hitCol = leftCol;
        const centerX = ent.x + ent.width / 2;
        let bestDist = Infinity;

        for (let c = leftCol; c <= rightCol; c++) {
          const cell = world.tiles[topRow]?.[c];
          if (cell && isSolidTile(cell.kind)) {
            hitCeiling = true;
            const tileCenter = c * TILE_SIZE + TILE_SIZE / 2;
            const dist = Math.abs(centerX - tileCenter);
            if (dist < bestDist) {
              bestDist = dist;
              hitCol = c;
            }
          }
        }
        if (hitCeiling) {
          ent.y = (topRow + 1) * TILE_SIZE;
          ent.vy = 0;
          if (onHeadBump) onHeadBump(hitCol, topRow);
          return 'ceiling';
        }
      }
      return 'none';
    };

    const aabbOverlap = (
      a: { x: number; y: number; width: number; height: number },
      b: { x: number; y: number; width: number; height: number }
    ) =>
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y;

    let lastTimestamp = performance.now();
    let rafId = 0;

    // Initial HUD sync
    callbacksRef.current.onHudUpdate({
      score,
      coins: coinsCount,
      lives,
      timeLeft: Math.ceil(timeLeft),
      worldLabel: stage.worldLabel,
      stageName: stage.name,
      power: player.power,
      starActive: false,
    });

    const stepFrame = (now: number) => {
      const rawDt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;
      const dt = Math.min(0.033, Math.max(0.001, rawDt));

      if (screenStateRef.current === 'PLAYING') {
        animTime += dt;

        // Update block bump animations
        for (let r = 0; r < GRID_ROWS; r++) {
          for (let c = 0; c < world.cols; c++) {
            const cell = world.tiles[r][c];
            if (cell.bumpVel !== 0 || cell.bumpOffset !== 0) {
              cell.bumpOffset += cell.bumpVel * dt;
              cell.bumpVel += 980 * dt;
              if (cell.bumpOffset >= 0) {
                cell.bumpOffset = 0;
                cell.bumpVel = 0;
              }
            }
          }
        }

        // Update particles & floating scores
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.gravity) pt.vy += 980 * dt;
          pt.life -= dt;
          if (pt.life <= 0) particles.splice(i, 1);
        }
        for (let i = floatingScores.length - 1; i >= 0; i--) {
          const fs = floatingScores[i];
          fs.y -= 42 * dt;
          fs.life -= dt;
          if (fs.life <= 0) floatingScores.splice(i, 1);
        }

        // Handle Stage Clear cutscene
        if (clearPhase !== 'none') {
          if (clearPhase === 'slide') {
            player.vx = 0;
            player.vy = 0;
            player.x = world.flagCol * TILE_SIZE + TILE_SIZE / 2 - player.width + 2;
            flagSlideY = Math.min(groundTopY - 52, flagSlideY + 260 * dt);
            if (player.y + player.height < groundTopY - 16) {
              player.y += 240 * dt;
            }
            if (flagSlideY >= groundTopY - 52 && player.y + player.height >= groundTopY - 18) {
              clearPhase = 'walk';
              player.facing = 1;
              player.y = groundTopY - player.height;
            }
          } else if (clearPhase === 'walk') {
            player.x += 130 * dt;
            const castleDoorX = (world.flagCol + 4) * TILE_SIZE + 62;
            if (player.x >= castleDoorX) {
              clearPhase = 'done';
              player.hiddenInCastle = true;
              const timeBonus = Math.max(0, Math.ceil(timeLeft)) * 50;
              score += timeBonus;
              callbacksRef.current.onStageClear(
                score,
                coinsCount,
                lives,
                player.power,
                timeBonus
              );
            }
          }
        } else if (player.dead) {
          player.deathTimer -= dt;
          player.y += player.vy * dt;
          player.vy += 1200 * dt;
          if (player.deathTimer <= 0) {
            respawnAfterDeath();
          }
        } else {
          // Active gameplay timers
          timeLeft = Math.max(0, timeLeft - dt);
          if (timeLeft <= 0) {
            killPlayer();
          }
          if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
          if (player.starTimer > 0) player.starTimer = Math.max(0, player.starTimer - dt);
          if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);

          // Moving platforms update
          for (const plat of world.platforms) {
            plat.x += plat.vx * dt;
            if (plat.x <= plat.minX) {
              plat.x = plat.minX;
              plat.vx = Math.abs(plat.vx);
            } else if (plat.x >= plat.maxX) {
              plat.x = plat.maxX;
              plat.vx = -Math.abs(plat.vx);
            }
          }

          // Input handling
          const inp = inputRef.current;
          const moveSpeed = player.starTimer > 0 ? 310 : 255;
          const accel = player.onGround ? 1850 : 1250;
          const friction = player.onGround ? 1950 : 380;

          if (inp.left && !inp.right) {
            player.vx = Math.max(-moveSpeed, player.vx - accel * dt);
            player.facing = -1;
          } else if (inp.right && !inp.left) {
            player.vx = Math.min(moveSpeed, player.vx + accel * dt);
            player.facing = 1;
          } else {
            if (Math.abs(player.vx) <= friction * dt) {
              player.vx = 0;
            } else {
              player.vx -= Math.sign(player.vx) * friction * dt;
            }
          }

          // Coyote & Jump Buffer
          if (player.onGround) {
            coyoteTimer = 0.085;
            comboStomp = 0;
          } else {
            coyoteTimer = Math.max(0, coyoteTimer - dt);
          }

          const jumpJustPressed = inp.jump && !prevJumpPressed;
          prevJumpPressed = inp.jump;
          if (jumpJustPressed) {
            jumpBufferTimer = 0.11;
          } else {
            jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);
          }

          if (jumpBufferTimer > 0 && coyoteTimer > 0) {
            player.vy = -605;
            player.onGround = false;
            coyoteTimer = 0;
            jumpBufferTimer = 0;
            marioAudio.playJump(player.power !== 'small');
          }

          // Variable jump cut when releasing jump early
          if (!inp.jump && player.vy < -220) {
            player.vy += 1750 * dt;
          }

          // Fireball shooting
          const fireJustPressed = inp.fire && !prevFirePressed;
          prevFirePressed = inp.fire;
          if (fireJustPressed && player.power === 'fire' && fireCooldown <= 0) {
            const activeFbs = fireballs.filter((f) => f.active).length;
            if (activeFbs < 2) {
              fireCooldown = 0.22;
              marioAudio.playFireball();
              fireballs.push({
                id: fireballId++,
                x: player.facing === 1 ? player.x + player.width : player.x - 4,
                y: player.y + 18,
                vx: player.facing * 410,
                vy: 120,
                bounces: 0,
                active: true,
              });
            }
          }

          // Gravity
          player.vy = Math.min(720, player.vy + 1480 * dt);

          // Move X
          player.x += player.vx * dt;
          if (player.x < cameraX) {
            player.x = cameraX;
            player.vx = 0;
          }
          if (player.x + player.width > maxWorldWidth) {
            player.x = maxWorldWidth - player.width;
          }
          if (resolveMapHorizontal(player)) {
            player.vx = 0;
          }

          // Move Y
          const prevBottom = player.y + player.height;
          player.y += player.vy * dt;
          player.onGround = false;

          const vRes = resolveMapVertical(player, triggerBlockHit);
          if (vRes === 'ground') {
            player.onGround = true;
          }

          // Moving platform ride check
          if (player.vy >= 0) {
            for (const plat of world.platforms) {
              const withinX =
                player.x + player.width - 4 > plat.x && player.x + 4 < plat.x + plat.width;
              const crossedTop =
                prevBottom <= plat.y + 6 && player.y + player.height >= plat.y;
              if (withinX && crossedTop) {
                player.y = plat.y - player.height;
                player.vy = 0;
                player.onGround = true;
                player.x += plat.vx * dt;
                break;
              }
            }
          }

          // Pit fall death
          if (player.y > VIEW_HEIGHT + 40) {
            killPlayer();
          }

          // Flagpole reach check
          const flagX = world.flagCol * TILE_SIZE + TILE_SIZE / 2;
          if (player.x + player.width >= flagX - 4 && player.x <= flagX + 12) {
            clearPhase = 'slide';
            marioAudio.playStageClear();
            const heightRatio = Math.max(0, Math.min(1, (groundTopY - player.y) / (TILE_SIZE * 7)));
            const flagPts = Math.round((400 + heightRatio * 2000) / 100) * 100;
            addScore(flagPts, flagX, player.y, `+${flagPts}`, '#4ADE80');
          }

          // Collect floating coins
          for (const coin of world.coins) {
            if (coin.collected) continue;
            if (
              aabbOverlap(player, {
                x: coin.x + 6,
                y: coin.y + 4,
                width: TILE_SIZE - 12,
                height: TILE_SIZE - 8,
              })
            ) {
              coin.collected = true;
              addCoin(coin.x + 18, coin.y);
            }
          }

          // Update & collect Items
          for (const item of items) {
            if (!item.active) continue;
            if (item.type === 'popupCoin') {
              item.y += item.vy * dt;
              item.vy += 900 * dt;
              item.life -= dt;
              if (item.life <= 0) item.active = false;
              continue;
            }

            if (item.y > item.emergeY && item.vy === 0) {
              item.y = Math.max(item.emergeY, item.y - 75 * dt);
              continue;
            }

            if (item.type === 'mushroom' || item.type === 'star') {
              item.vy = Math.min(600, item.vy + 1350 * dt);
              item.x += item.vx * dt;
              if (resolveMapHorizontal(item)) {
                item.vx = -item.vx;
              }
              item.y += item.vy * dt;
              const res = resolveMapVertical(item);
              if (res === 'ground' && item.type === 'star') {
                item.vy = -370;
              }
              if (item.y > VIEW_HEIGHT + 50) item.active = false;
            }

            if (aabbOverlap(player, item)) {
              item.active = false;
              marioAudio.playPowerUp();
              if (item.type === 'mushroom') {
                if (player.power === 'small') setPlayerPower('big');
                addScore(1000, item.x, item.y, '+1000', '#4ADE80');
              } else if (item.type === 'flower') {
                setPlayerPower('fire');
                addScore(1000, item.x, item.y, '+1000', '#FB923C');
              } else if (item.type === 'star') {
                player.starTimer = 8.5;
                addScore(1000, item.x, item.y, 'STAR!', '#FDE047');
              }
            }
          }

          // Update Fireballs
          for (const fb of fireballs) {
            if (!fb.active) continue;
            fb.vy = Math.min(540, fb.vy + 1450 * dt);
            fb.x += fb.vx * dt;
            const fbBox = { x: fb.x - 6, y: fb.y - 6, width: 12, height: 12, vx: fb.vx, vy: fb.vy };
            if (resolveMapHorizontal(fbBox)) {
              fb.active = false;
              continue;
            }
            fb.y += fb.vy * dt;
            fbBox.y = fb.y - 6;
            const vFb = resolveMapVertical(fbBox);
            if (vFb === 'ground') {
              fb.y = fbBox.y + 6;
              fb.vy = -310;
              fb.bounces += 1;
              if (fb.bounces > 5) fb.active = false;
            } else if (vFb === 'ceiling') {
              fb.active = false;
            }
            if (fb.x < cameraX - 50 || fb.x > cameraX + VIEW_WIDTH + 80 || fb.y > VIEW_HEIGHT + 40) {
              fb.active = false;
            }

            // Fireball hits enemies
            for (const enemy of world.enemies) {
              if (!enemy.alive || enemy.state === 'squished') continue;
              if (aabbOverlap({ x: fb.x - 7, y: fb.y - 7, width: 14, height: 14 }, enemy)) {
                fb.active = false;
                enemy.alive = false;
                marioAudio.playKick();
                addScore(200, enemy.x + 15, enemy.y, '+200', '#FB923C');
                break;
              }
            }
          }

          // Update Enemies
          for (const enemy of world.enemies) {
            if (enemy.state === 'squished') {
              enemy.squishTimer -= dt;
              continue;
            }
            if (!enemy.alive) continue;

            // Activate only when near viewport
            if (enemy.x > cameraX + VIEW_WIDTH + 160 || enemy.x < cameraX - 240) {
              continue;
            }

            if (enemy.state !== 'shell') {
              enemy.vy = Math.min(680, enemy.vy + 1400 * dt);
              enemy.x += enemy.vx * dt;
              if (resolveMapHorizontal(enemy)) {
                enemy.vx = -enemy.vx;
                enemy.facing = enemy.vx > 0 ? 1 : -1;
              }
              enemy.y += enemy.vy * dt;
              resolveMapVertical(enemy);
              if (enemy.y > VIEW_HEIGHT + 50) {
                enemy.alive = false;
                continue;
              }
            }

            // Sliding shell knocks out other enemies
            if (enemy.state === 'slide') {
              for (const other of world.enemies) {
                if (other.id === enemy.id || !other.alive || other.state === 'squished') continue;
                if (aabbOverlap(enemy, other)) {
                  other.alive = false;
                  marioAudio.playKick();
                  addScore(500, other.x + 15, other.y, '+500', '#FDE047');
                }
              }
            }

            // Player vs Enemy collision
            if (aabbOverlap(player, enemy)) {
              if (player.starTimer > 0) {
                enemy.alive = false;
                marioAudio.playKick();
                addScore(200, enemy.x + 15, enemy.y, '+200', '#FDE047');
                continue;
              }

              const playerBottom = player.y + player.height;
              const isStomp = player.vy > 40 && playerBottom - player.vy * dt <= enemy.y + 18;

              if (isStomp) {
                player.vy = -370;
                comboStomp += 1;
                const pts = Math.min(1600, 100 * Math.pow(2, comboStomp - 1));

                if (enemy.type === 'goomba') {
                  enemy.state = 'squished';
                  enemy.alive = false;
                  enemy.squishTimer = 0.45;
                  marioAudio.playStomp();
                  addScore(pts, enemy.x + 15, enemy.y);
                } else {
                  if (enemy.state === 'walk') {
                    enemy.state = 'shell';
                    enemy.vx = 0;
                    enemy.height = 30;
                    enemy.y += 10;
                    marioAudio.playStomp();
                    addScore(pts, enemy.x + 15, enemy.y);
                  } else if (enemy.state === 'shell') {
                    enemy.state = 'slide';
                    const dir = player.x + player.width / 2 < enemy.x + enemy.width / 2 ? 1 : -1;
                    enemy.vx = dir * 350;
                    marioAudio.playKick();
                    addScore(400, enemy.x + 15, enemy.y);
                  } else if (enemy.state === 'slide') {
                    enemy.state = 'shell';
                    enemy.vx = 0;
                    marioAudio.playStomp();
                  }
                }
              } else if (enemy.type === 'koopa' && enemy.state === 'shell') {
                // Kick stationary shell from the side
                enemy.state = 'slide';
                const dir = player.x + player.width / 2 < enemy.x + enemy.width / 2 ? 1 : -1;
                enemy.vx = dir * 350;
                enemy.x += dir * 8;
                marioAudio.playKick();
                addScore(400, enemy.x + 15, enemy.y);
              } else {
                damagePlayer();
              }
            }
          }

          // Smooth one-way horizontal camera follow
          const targetCamX = player.x - VIEW_WIDTH * 0.36;
          if (targetCamX > cameraX) {
            cameraX = Math.min(maxWorldWidth - VIEW_WIDTH, targetCamX);
          }
        }

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.1) {
          hudSyncAccum = 0;
          callbacksRef.current.onHudUpdate({
            score,
            coins: coinsCount,
            lives,
            timeLeft: Math.ceil(timeLeft),
            worldLabel: stage.worldLabel,
            stageName: stage.name,
            power: player.power,
            starActive: player.starTimer > 0,
          });
        }
      }

      renderMarioWorld(ctx, {
        theme: stage.theme,
        cameraX,
        animTime,
        tiles: world.tiles,
        coins: world.coins,
        platforms: world.platforms,
        enemies: world.enemies.filter((e) => e.alive || (e.state === 'squished' && e.squishTimer > 0)),
        items,
        fireballs,
        particles,
        floatingScores,
        flagCol: world.flagCol,
        flagSlideY,
        player,
      });

      rafId = window.requestAnimationFrame(stepFrame);
    };

    rafId = window.requestAnimationFrame(stepFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [stage, runKey, initialPower, initialScore, initialCoins, initialLives, inputRef]);

  return (
    <canvas
      ref={canvasRef}
      width={VIEW_WIDTH}
      height={VIEW_HEIGHT}
      className="w-full h-auto block bg-stone-900 select-none"
    />
  );
}
