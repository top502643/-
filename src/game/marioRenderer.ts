import { GRID_ROWS, TILE_SIZE, VIEW_HEIGHT, VIEW_WIDTH } from '../data/marioLevels';
import type {
  CoinPickup,
  EnemyEntity,
  FireballEntity,
  FloatingScore,
  ItemEntity,
  MovingPlatform,
  Particle,
  PowerState,
  StageTheme,
  TileCell,
} from '../types/mario';

export interface RenderContextData {
  theme: StageTheme;
  cameraX: number;
  animTime: number;
  tiles: TileCell[][];
  coins: CoinPickup[];
  platforms: MovingPlatform[];
  enemies: EnemyEntity[];
  items: ItemEntity[];
  fireballs: FireballEntity[];
  particles: Particle[];
  floatingScores: FloatingScore[];
  flagCol: number;
  flagSlideY: number;
  player: {
    x: number;
    y: number;
    width: number;
    height: number;
    vx: number;
    vy: number;
    facing: 1 | -1;
    onGround: boolean;
    power: PowerState;
    invulnTimer: number;
    starTimer: number;
    dead: boolean;
    hiddenInCastle: boolean;
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  theme: StageTheme,
  cameraX: number
) {
  if (theme === 'overworld') {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    skyGrad.addColorStop(0, '#4C8BF5');
    skyGrad.addColorStop(1, '#9CC7FF');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Distant hills
    const hillOffset = -(cameraX * 0.25) % 420;
    for (let x = hillOffset - 420; x < VIEW_WIDTH + 420; x += 420) {
      ctx.fillStyle = '#53B457';
      ctx.beginPath();
      ctx.arc(x + 110, VIEW_HEIGHT - 72, 115, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#3E9643';
      ctx.beginPath();
      ctx.arc(x + 300, VIEW_HEIGHT - 72, 82, Math.PI, 0);
      ctx.fill();
    }

    // Fluffy clouds
    const cloudOffset = -(cameraX * 0.15) % 340;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (let x = cloudOffset - 340; x < VIEW_WIDTH + 340; x += 340) {
      drawCloud(ctx, x + 70, 82, 1);
      drawCloud(ctx, x + 230, 126, 0.78);
    }
  } else if (theme === 'underground') {
    const caveGrad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    caveGrad.addColorStop(0, '#0B0F1E');
    caveGrad.addColorStop(1, '#1A223B');
    ctx.fillStyle = caveGrad;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Subtle cavern pillars
    const pillarOffset = -(cameraX * 0.2) % 280;
    ctx.fillStyle = 'rgba(40, 56, 98, 0.35)';
    for (let x = pillarOffset - 280; x < VIEW_WIDTH + 280; x += 280) {
      ctx.fillRect(x + 60, 72, 34, VIEW_HEIGHT - 144);
      ctx.fillRect(x + 195, 72, 22, VIEW_HEIGHT - 144);
    }
  } else {
    // Sunset / Sky Castle
    const sunsetGrad = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    sunsetGrad.addColorStop(0, '#4A2C6D');
    sunsetGrad.addColorStop(0.55, '#D95D39');
    sunsetGrad.addColorStop(1, '#F5B041');
    ctx.fillStyle = sunsetGrad;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Warm sun disc
    ctx.fillStyle = 'rgba(255, 236, 179, 0.35)';
    ctx.beginPath();
    ctx.arc(VIEW_WIDTH * 0.72, 150, 72, 0, Math.PI * 2);
    ctx.fill();

    const cloudOffset = -(cameraX * 0.18) % 360;
    ctx.fillStyle = 'rgba(255, 225, 195, 0.55)';
    for (let x = cloudOffset - 360; x < VIEW_WIDTH + 360; x += 360) {
      drawCloud(ctx, x + 90, 108, 0.9);
      drawCloud(ctx, x + 260, 160, 0.75);
    }
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.arc(20, -6, 22, 0, Math.PI * 2);
  ctx.arc(42, 0, 18, 0, Math.PI * 2);
  ctx.fillRect(0, 0, 42, 18);
  ctx.fill();
  ctx.restore();
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  cell: TileCell,
  px: number,
  py: number,
  theme: StageTheme,
  animTime: number
) {
  const y = py + cell.bumpOffset;
  const s = TILE_SIZE;

  switch (cell.kind) {
    case 'ground': {
      if (theme === 'underground') {
        ctx.fillStyle = '#25426E';
        ctx.fillRect(px, y, s, s);
        ctx.fillStyle = '#3B649F';
        ctx.fillRect(px, y, s, 6);
        ctx.strokeStyle = '#13233D';
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 1, y + 1, s - 2, s - 2);
      } else if (theme === 'sunset') {
        ctx.fillStyle = '#7A422B';
        ctx.fillRect(px, y, s, s);
        ctx.fillStyle = '#D9822B';
        ctx.fillRect(px, y, s, 7);
        ctx.strokeStyle = '#4B2516';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 1, y + 1, s - 2, s - 2);
      } else {
        ctx.fillStyle = '#A0522D';
        ctx.fillRect(px, y, s, s);
        ctx.fillStyle = '#2E9D3B';
        ctx.fillRect(px, y, s, 8);
        ctx.fillStyle = '#4CD958';
        ctx.fillRect(px, y, s, 3);
        ctx.strokeStyle = '#6E351A';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 1, y + 8, s - 2, s - 9);
      }
      break;
    }
    case 'brick': {
      const base = theme === 'underground' ? '#2E5894' : '#B84A27';
      const mortar = theme === 'underground' ? '#162C4E' : '#5E2210';
      const hi = theme === 'underground' ? '#4C82C9' : '#D96B43';
      ctx.fillStyle = base;
      ctx.fillRect(px, y, s, s);
      ctx.fillStyle = hi;
      ctx.fillRect(px + 2, y + 2, s - 4, 3);
      ctx.strokeStyle = mortar;
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, y + 1, s - 2, s - 2);
      ctx.beginPath();
      ctx.moveTo(px, y + s / 2);
      ctx.lineTo(px + s, y + s / 2);
      ctx.moveTo(px + s / 2, y);
      ctx.lineTo(px + s / 2, y + s / 2);
      ctx.moveTo(px + s / 4, y + s / 2);
      ctx.lineTo(px + s / 4, y + s);
      ctx.moveTo(px + (s * 3) / 4, y + s / 2);
      ctx.lineTo(px + (s * 3) / 4, y + s);
      ctx.stroke();
      break;
    }
    case 'question': {
      const pulse = Math.sin(animTime * 7) > 0 ? '#FBBF24' : '#F59E0B';
      ctx.fillStyle = pulse;
      ctx.fillRect(px, y, s, s);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 1.5, y + 1.5, s - 3, s - 3);
      // Corner rivets
      ctx.fillStyle = '#92400E';
      ctx.fillRect(px + 4, y + 4, 3, 3);
      ctx.fillRect(px + s - 7, y + 4, 3, 3);
      ctx.fillRect(px + 4, y + s - 7, 3, 3);
      ctx.fillRect(px + s - 7, y + s - 7, 3, 3);
      // Question mark
      ctx.fillStyle = '#FFFBEB';
      ctx.font = 'bold 21px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', px + s / 2, y + s / 2 + 1);
      break;
    }
    case 'used': {
      ctx.fillStyle = '#78716C';
      ctx.fillRect(px, y, s, s);
      ctx.strokeStyle = '#44403C';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, y + 1, s - 2, s - 2);
      break;
    }
    case 'hard': {
      ctx.fillStyle = theme === 'underground' ? '#475569' : '#92400E';
      ctx.fillRect(px, y, s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(px + 3, y + 3, s - 6, 4);
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, y + 1, s - 2, s - 2);
      break;
    }
    case 'pipeTopL':
    case 'pipeTopR': {
      const isLeft = cell.kind === 'pipeTopL';
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(px, y, s, s);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(isLeft ? px + 5 : px + 2, y + 2, isLeft ? 8 : 5, s - 4);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(isLeft ? px + s - 4 : px + s - 8, y + 2, isLeft ? 4 : 8, s - 4);
      ctx.strokeStyle = '#052E16';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, y + 1, s - 2, s - 2);
      break;
    }
    case 'pipeBodyL':
    case 'pipeBodyR': {
      const isLeft = cell.kind === 'pipeBodyL';
      const inset = isLeft ? 3 : 0;
      const w = s - 3;
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(px + inset, y, w, s);
      ctx.fillStyle = '#4ADE80';
      ctx.fillRect(px + inset + (isLeft ? 5 : 2), y, isLeft ? 7 : 4, s);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(px + inset + (isLeft ? w - 4 : w - 8), y, isLeft ? 4 : 8, s);
      ctx.strokeStyle = '#052E16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(px + inset + 1, y);
        ctx.lineTo(px + inset + 1, y + s);
      } else {
        ctx.moveTo(px + w - 1, y);
        ctx.lineTo(px + w - 1, y + s);
      }
      ctx.stroke();
      break;
    }
    default:
      break;
  }
}

function drawFlagAndCastle(
  ctx: CanvasRenderingContext2D,
  flagCol: number,
  flagSlideY: number,
  cameraX: number
) {
  const flagX = flagCol * TILE_SIZE - cameraX + TILE_SIZE / 2;
  const groundY = (GRID_ROWS - 2) * TILE_SIZE;
  const topY = groundY - TILE_SIZE * 7.5;

  // Pole base block
  ctx.fillStyle = '#78350F';
  ctx.fillRect(flagX - 12, groundY - 16, 24, 16);

  // Pole
  ctx.fillStyle = '#E7E5E4';
  ctx.fillRect(flagX - 3, topY, 6, groundY - topY - 16);

  // Golden finial ball
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.arc(flagX, topY, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#854D0E';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Flag banner
  const currentFlagY = Math.max(topY + 12, Math.min(groundY - 52, flagSlideY));
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.moveTo(flagX - 3, currentFlagY);
  ctx.lineTo(flagX - 42, currentFlagY + 15);
  ctx.lineTo(flagX - 3, currentFlagY + 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#052E16';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Castle 4 tiles past flagpole
  const castleX = (flagCol + 4) * TILE_SIZE - cameraX;
  const castleW = 144;
  const castleH = 126;
  const castleY = groundY - castleH;

  // Main brick keep
  ctx.fillStyle = '#B45309';
  ctx.fillRect(castleX, castleY + 36, castleW, castleH - 36);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(castleX + 32, castleY, castleW - 64, 44);

  // Battlements
  ctx.fillStyle = '#92400E';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(castleX + i * 24 + 4, castleY + 28, 16, 10);
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(castleX + 36 + i * 26, castleY - 8, 16, 10);
  }

  // Castle gate
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(castleX + castleW / 2, groundY - 32, 20, Math.PI, 0);
  ctx.fillRect(castleX + castleW / 2 - 20, groundY - 32, 40, 32);
  ctx.fill();
}

function drawMario(
  ctx: CanvasRenderingContext2D,
  p: RenderContextData['player'],
  cameraX: number,
  animTime: number
) {
  if (p.hiddenInCastle) return;
  if (p.invulnTimer > 0 && Math.floor(animTime * 20) % 2 === 0) return;

  const sx = p.x - cameraX;
  const sy = p.y;
  const w = p.width;
  const h = p.height;

  const isStar = p.starTimer > 0;
  const starHue = Math.floor(animTime * 360) % 360;

  const shirtColor = isStar
    ? `hsl(${starHue}, 90%, 55%)`
    : p.power === 'fire'
      ? '#F8FAFC'
      : '#DC2626';
  const overallColor = isStar
    ? `hsl(${(starHue + 120) % 360}, 85%, 45%)`
    : p.power === 'fire'
      ? '#DC2626'
      : '#2563EB';
  const hatColor = shirtColor;

  ctx.save();
  ctx.translate(sx + w / 2, sy);
  ctx.scale(p.facing, 1);

  const runSwing = p.onGround && Math.abs(p.vx) > 20 ? Math.sin(animTime * 18) * 4 : 0;

  // Boots
  ctx.fillStyle = '#78350F';
  drawRoundedRect(ctx, -w / 2 + 2 - runSwing * 0.5, h - 9, 11, 9, 3);
  drawRoundedRect(ctx, w / 2 - 13 + runSwing * 0.5, h - 9, 11, 9, 3);

  // Overalls / Torso
  const bodyTop = h * 0.42;
  const bodyH = h * 0.44;
  ctx.fillStyle = shirtColor;
  drawRoundedRect(ctx, -w / 2 + 2, bodyTop, w - 4, bodyH * 0.55, 4);

  ctx.fillStyle = overallColor;
  drawRoundedRect(ctx, -w / 2 + 3, bodyTop + bodyH * 0.35, w - 6, bodyH * 0.65, 4);

  // Gold overall buttons
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-5, bodyTop + bodyH * 0.45, 3, 3);
  ctx.fillRect(3, bodyTop + bodyH * 0.45, 3, 3);

  // Gloves/Hands
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(w / 2 - 2 + runSwing * 0.3, bodyTop + bodyH * 0.45, 4, 0, Math.PI * 2);
  ctx.fill();

  // Head
  const headR = w * 0.44;
  const headY = headR + 5;
  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.fillStyle = '#FB923C';
  ctx.beginPath();
  ctx.arc(headR * 0.85, headY + 1, 4, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  ctx.fillStyle = '#1C1917';
  ctx.fillRect(3, headY - 4, 3, 5);

  // Mustache
  ctx.fillStyle = '#451A03';
  drawRoundedRect(ctx, 1, headY + 3, headR * 0.85, 4, 2);

  // Cap
  ctx.fillStyle = hatColor;
  ctx.beginPath();
  ctx.arc(0, headY - 3, headR + 1, Math.PI, 0);
  ctx.fill();
  // Cap brim
  drawRoundedRect(ctx, -2, headY - 6, headR + 6, 4.5, 2);

  // Cap M emblem
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(2, headY - 10, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawEnemy(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  cameraX: number,
  animTime: number
) {
  const sx = e.x - cameraX;
  const sy = e.y;

  if (e.type === 'goomba') {
    if (e.state === 'squished') {
      ctx.fillStyle = '#78350F';
      drawRoundedRect(ctx, sx, sy + e.height - 10, e.width, 10, 4);
      return;
    }

    const wobble = Math.sin(animTime * 12) * 2;
    // Feet
    ctx.fillStyle = '#292524';
    drawRoundedRect(ctx, sx + 3, sy + e.height - 8 + wobble * 0.4, 11, 8, 3);
    drawRoundedRect(ctx, sx + e.width - 14, sy + e.height - 8 - wobble * 0.4, 11, 8, 3);

    // Stem
    ctx.fillStyle = '#FDE68A';
    drawRoundedRect(ctx, sx + 7, sy + e.height * 0.48, e.width - 14, e.height * 0.4, 4);

    // Mushroom cap
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.moveTo(sx + 2, sy + e.height * 0.55);
    ctx.quadraticCurveTo(sx + e.width / 2, sy - 4, sx + e.width - 2, sy + e.height * 0.55);
    ctx.closePath();
    ctx.fill();

    // Angry brows & eyes
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx + 8, sy + 11, 5, 7);
    ctx.fillRect(sx + e.width - 13, sy + 11, 5, 7);
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(sx + 10, sy + 13, 3, 4);
    ctx.fillRect(sx + e.width - 13, sy + 13, 3, 4);

    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + 7, sy + 9);
    ctx.lineTo(sx + 14, sy + 12);
    ctx.moveTo(sx + e.width - 7, sy + 9);
    ctx.lineTo(sx + e.width - 14, sy + 12);
    ctx.stroke();
  } else {
    // Koopa Troopa
    if (e.state === 'shell' || e.state === 'slide') {
      ctx.fillStyle = '#16A34A';
      drawRoundedRect(ctx, sx + 1, sy + 6, e.width - 2, e.height - 6, 10);
      ctx.fillStyle = '#FDE047';
      ctx.fillRect(sx + 4, sy + e.height - 9, e.width - 8, 5);
      ctx.strokeStyle = '#052E16';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 3, sy + 8, e.width - 6, e.height - 10);
      return;
    }

    ctx.save();
    ctx.translate(sx + e.width / 2, sy);
    ctx.scale(e.facing, 1);

    // Legs
    const step = Math.sin(animTime * 11) * 3;
    ctx.fillStyle = '#FACC15';
    drawRoundedRect(ctx, -10 + step, e.height - 8, 9, 8, 3);
    drawRoundedRect(ctx, 2 - step, e.height - 8, 9, 8, 3);

    // Green shell
    ctx.fillStyle = '#16A34A';
    drawRoundedRect(ctx, -13, 10, 22, e.height - 16, 8);
    ctx.strokeStyle = '#DCFCE7';
    ctx.lineWidth = 2;
    ctx.strokeRect(-10, 14, 15, e.height - 24);

    // Head
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(9, 11, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(10, 7, 3, 4);

    ctx.restore();
  }
}

function drawItem(
  ctx: CanvasRenderingContext2D,
  item: ItemEntity,
  cameraX: number,
  animTime: number
) {
  const sx = item.x - cameraX;
  const sy = item.y;

  if (item.type === 'popupCoin') {
    const spinW = Math.max(4, Math.abs(Math.cos(animTime * 16)) * 16);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(sx + item.width / 2, sy + item.height / 2, spinW / 2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }

  if (item.type === 'mushroom') {
    ctx.fillStyle = '#FEF3C7';
    drawRoundedRect(ctx, sx + 7, sy + 14, item.width - 14, 16, 4);
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(sx + item.width / 2, sy + 15, item.width / 2 - 1, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx + 10, sy + 10, 4, 0, Math.PI * 2);
    ctx.arc(sx + item.width - 10, sy + 10, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1C1917';
    ctx.fillRect(sx + 11, sy + 18, 2.5, 5);
    ctx.fillRect(sx + item.width - 13.5, sy + 18, 2.5, 5);
  } else if (item.type === 'flower') {
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(sx + item.width / 2 - 2.5, sy + 16, 5, 14);
    const petalColor = Math.sin(animTime * 14) > 0 ? '#EF4444' : '#F97316';
    ctx.fillStyle = petalColor;
    ctx.beginPath();
    ctx.ellipse(sx + item.width / 2, sy + 10, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(sx + item.width / 2, sy + 10, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'star') {
    const glow = Math.sin(animTime * 18) > 0 ? '#FDE047' : '#F59E0B';
    ctx.fillStyle = glow;
    ctx.beginPath();
    const cx = sx + item.width / 2;
    const cy = sy + item.height / 2;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 15 : 7;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export function renderMarioWorld(ctx: CanvasRenderingContext2D, data: RenderContextData) {
  const { cameraX, animTime, tiles, theme } = data;
  drawBackdrop(ctx, theme, cameraX);

  const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 1);
  const endCol = Math.min(tiles[0].length - 1, Math.ceil((cameraX + VIEW_WIDTH) / TILE_SIZE) + 1);

  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const cell = tiles[r][c];
      if (cell.kind !== 'empty') {
        drawTile(ctx, cell, c * TILE_SIZE - cameraX, r * TILE_SIZE, theme, animTime);
      }
    }
  }

  // Flagpole & Castle
  drawFlagAndCastle(ctx, data.flagCol, data.flagSlideY, cameraX);

  // Moving platforms
  for (const plat of data.platforms) {
    const px = plat.x - cameraX;
    ctx.fillStyle = '#F59E0B';
    drawRoundedRect(ctx, px, plat.y, plat.width, plat.height, 4);
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 1, plat.y + 1, plat.width - 2, plat.height - 2);
  }

  // Floating coins
  for (const coin of data.coins) {
    if (coin.collected) continue;
    const cx = coin.x - cameraX + TILE_SIZE / 2;
    const cy = coin.y + TILE_SIZE / 2;
    const w = Math.max(4, Math.abs(Math.cos(animTime * 5 + coin.id)) * 12);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Items
  for (const item of data.items) {
    if (item.active) {
      drawItem(ctx, item, cameraX, animTime);
    }
  }

  // Enemies
  for (const enemy of data.enemies) {
    if (enemy.alive || enemy.state === 'squished') {
      drawEnemy(ctx, enemy, cameraX, animTime);
    }
  }

  // Fireballs
  for (const fb of data.fireballs) {
    if (!fb.active) continue;
    const fx = fb.x - cameraX;
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(fx, fb.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(fx, fb.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mario
  drawMario(ctx, data.player, cameraX, animTime);

  // Particles
  for (const pt of data.particles) {
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - cameraX, pt.y, pt.size, pt.size);
  }

  // Floating scores
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  for (const fs of data.floatingScores) {
    ctx.fillStyle = fs.color;
    ctx.fillText(fs.text, fs.x - cameraX, fs.y);
  }
}
