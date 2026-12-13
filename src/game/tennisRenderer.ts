import {
  CANVAS_H,
  CANVAS_W,
  CENTER_X,
  COURT_BOTTOM,
  COURT_LEFT,
  COURT_OUTER_LEFT,
  COURT_OUTER_RIGHT,
  COURT_RIGHT,
  COURT_SURFACES,
  COURT_TOP,
  NET_HEIGHT,
  NET_Y,
  SERVE_BOTTOM_Y,
  SERVE_TOP_Y,
} from '../data/tennisConfig';
import type { CourtSurfaceId } from '../types/tennis';

export interface BounceMark {
  x: number;
  y: number;
  life: number;
  isOut: boolean;
}

export interface BallTrailPoint {
  x: number;
  y: number;
  z: number;
  isPower: boolean;
}

export interface TennisRenderData {
  surfaceId: CourtSurfaceId;
  animTime: number;
  p1: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    swingTimer: number;
    swingType: 'normal' | 'lob' | 'power';
  };
  p2: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    swingTimer: number;
    swingType: 'normal' | 'lob' | 'power';
  };
  ball: {
    x: number;
    y: number;
    z: number;
    visible: boolean;
    isPower: boolean;
  };
  trail: BallTrailPoint[];
  bounceMarks: BounceMark[];
  callout: {
    text: string;
    subtext?: string;
    color: string;
    timer: number;
  } | null;
  serveHint: string | null;
}

// 3D Trapezoid Perspective Projection:
// Far baseline (y = COURT_TOP = 64) maps higher & narrower (scale 0.68)
// Near baseline (y = COURT_BOTTOM = 516) maps lower & wider (scale 1.15)
const FAR_Y_SCREEN = 108;
const NEAR_Y_SCREEN = 516;
const FAR_SCALE = 0.68;
const NEAR_SCALE = 1.15;

function getPerspectiveT(y: number): number {
  return (y - COURT_TOP) / (COURT_BOTTOM - COURT_TOP);
}

function project(x: number, y: number, z = 0): { sx: number; sy: number; scale: number } {
  const t = getPerspectiveT(y);
  // Subtle perspective compression at far court (quadratic ease)
  const easedT = t * (0.82 + 0.18 * t);
  const scale = FAR_SCALE + t * (NEAR_SCALE - FAR_SCALE);
  const syBase = FAR_Y_SCREEN + easedT * (NEAR_Y_SCREEN - FAR_Y_SCREEN);
  const sx = CENTER_X + (x - CENTER_X) * scale;
  const sy = syBase - z * scale * 1.1;
  return { sx, sy, scale };
}

function drawQuad(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  fillStyle: string | CanvasGradient
) {
  const tl = project(x1, y1);
  const tr = project(x2, y1);
  const br = project(x2, y2);
  const bl = project(x1, y2);
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  ctx.moveTo(tl.sx, tl.sy);
  ctx.lineTo(tr.sx, tr.sy);
  ctx.lineTo(br.sx, br.sy);
  ctx.lineTo(bl.sx, bl.sy);
  ctx.closePath();
  ctx.fill();
}

function drawCourtLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const p1 = project(x1, y1);
  const p2 = project(x2, y2);
  ctx.beginPath();
  ctx.moveTo(p1.sx, p1.sy);
  ctx.lineTo(p2.sx, p2.sy);
  ctx.stroke();
}

function drawStadiumAndCourt(ctx: CanvasRenderingContext2D, surfaceId: CourtSurfaceId) {
  const surface = COURT_SURFACES[surfaceId];

  // Upper stadium night/twilight sky & stands
  const skyGrad = ctx.createLinearGradient(0, 0, 0, FAR_Y_SCREEN);
  skyGrad.addColorStop(0, '#091022');
  skyGrad.addColorStop(1, '#1E293B');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_W, FAR_Y_SCREEN + 10);

  // Stadium grandstand bleachers
  ctx.fillStyle = '#172033';
  ctx.fillRect(0, 16, CANVAS_W, 56);
  ctx.fillStyle = '#24314A';
  ctx.fillRect(0, 34, CANVAS_W, 4);
  ctx.fillRect(0, 52, CANVAS_W, 4);

  // Crowd silhouettes
  for (let cx = 14; cx < CANVAS_W; cx += 18) {
    const rowOffset = cx % 36 === 14 ? 0 : 3;
    ctx.fillStyle = cx % 54 === 14 ? '#F59E0B' : cx % 36 === 14 ? '#38BDF8' : '#64748B';
    ctx.beginPath();
    ctx.arc(cx, 27 + rowOffset, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 7, 45 - rowOffset, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stadium back fence & sponsor wall behind far baseline
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 68, CANVAS_W, FAR_Y_SCREEN - 56);
  ctx.fillStyle = surface.outerColor;
  ctx.fillRect(0, FAR_Y_SCREEN - 14, CANVAS_W, CANVAS_H - (FAR_Y_SCREEN - 14));

  // Stadium court apron ambient shadow gradient for depth
  const apronGrad = ctx.createLinearGradient(0, FAR_Y_SCREEN - 14, 0, CANVAS_H);
  apronGrad.addColorStop(0, 'rgba(0,0,0,0.28)');
  apronGrad.addColorStop(0.5, 'rgba(0,0,0,0.04)');
  apronGrad.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = apronGrad;
  ctx.fillRect(0, FAR_Y_SCREEN - 14, CANVAS_W, CANVAS_H - (FAR_Y_SCREEN - 14));

  // Back wall trim bar
  const wallLeft = project(COURT_OUTER_LEFT - 100, COURT_TOP - 22);
  const wallRight = project(COURT_OUTER_RIGHT + 100, COURT_TOP - 22);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(wallLeft.sx, wallLeft.sy - 16, wallRight.sx - wallLeft.sx, 16);
  ctx.fillStyle = '#EAB308';
  ctx.fillRect(wallLeft.sx, wallLeft.sy - 16, wallRight.sx - wallLeft.sx, 2);

  // Inner playing court in 3D perspective
  drawQuad(ctx, COURT_OUTER_LEFT, COURT_TOP, COURT_OUTER_RIGHT, COURT_BOTTOM, surface.innerColor);

  // Grass turf mowing bands in perspective
  if (surface.stripeColor) {
    const bands = 10;
    const stepY = (COURT_BOTTOM - COURT_TOP) / bands;
    for (let i = 0; i < bands; i += 2) {
      drawQuad(
        ctx,
        COURT_OUTER_LEFT,
        COURT_TOP + i * stepY,
        COURT_OUTER_RIGHT,
        COURT_TOP + (i + 1) * stepY,
        surface.stripeColor
      );
    }
  }

  // Subtle sunlit sheen across center court
  const sheen = ctx.createLinearGradient(0, FAR_Y_SCREEN, 0, NEAR_Y_SCREEN);
  sheen.addColorStop(0, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.06)');
  drawQuad(ctx, COURT_OUTER_LEFT, COURT_TOP, COURT_OUTER_RIGHT, COURT_BOTTOM, sheen);

  // Crisp perspective court lines
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.6;

  // Doubles outer box
  drawCourtLine(ctx, COURT_OUTER_LEFT, COURT_TOP, COURT_OUTER_RIGHT, COURT_TOP);
  drawCourtLine(ctx, COURT_OUTER_RIGHT, COURT_TOP, COURT_OUTER_RIGHT, COURT_BOTTOM);
  drawCourtLine(ctx, COURT_OUTER_RIGHT, COURT_BOTTOM, COURT_OUTER_LEFT, COURT_BOTTOM);
  drawCourtLine(ctx, COURT_OUTER_LEFT, COURT_BOTTOM, COURT_OUTER_LEFT, COURT_TOP);

  // Singles sidelines
  drawCourtLine(ctx, COURT_LEFT, COURT_TOP, COURT_LEFT, COURT_BOTTOM);
  drawCourtLine(ctx, COURT_RIGHT, COURT_TOP, COURT_RIGHT, COURT_BOTTOM);

  // Service lines & center service line
  drawCourtLine(ctx, COURT_LEFT, SERVE_TOP_Y, COURT_RIGHT, SERVE_TOP_Y);
  drawCourtLine(ctx, COURT_LEFT, SERVE_BOTTOM_Y, COURT_RIGHT, SERVE_BOTTOM_Y);
  drawCourtLine(ctx, CENTER_X, SERVE_TOP_Y, CENTER_X, SERVE_BOTTOM_Y);

  // Center baseline ticks
  drawCourtLine(ctx, CENTER_X, COURT_TOP, CENTER_X, COURT_TOP + 10);
  drawCourtLine(ctx, CENTER_X, COURT_BOTTOM - 10, CENTER_X, COURT_BOTTOM);

  // Umpire chair on the right sideline for 3D stadium realism
  const chairBase = project(COURT_OUTER_RIGHT + 34, NET_Y);
  ctx.fillStyle = '#334155';
  ctx.fillRect(chairBase.sx - 6, chairBase.sy - 38, 3, 38);
  ctx.fillRect(chairBase.sx + 8, chairBase.sy - 38, 3, 38);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(chairBase.sx - 8, chairBase.sy - 42, 20, 6);
  ctx.fillStyle = '#0EA5E9';
  ctx.fillRect(chairBase.sx - 5, chairBase.sy - 56, 14, 14);
}

function drawPerspectiveNet(ctx: CanvasRenderingContext2D) {
  const leftBase = project(COURT_OUTER_LEFT - 18, NET_Y, 0);
  const rightBase = project(COURT_OUTER_RIGHT + 18, NET_Y, 0);
  const leftTop = project(COURT_OUTER_LEFT - 18, NET_Y, NET_HEIGHT);
  const rightTop = project(COURT_OUTER_RIGHT + 18, NET_Y, NET_HEIGHT);
  const centerBase = project(CENTER_X, NET_Y, 0);
  const centerTop = project(CENTER_X, NET_Y, NET_HEIGHT - 3);

  // Net shadow projected onto court
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.moveTo(leftBase.sx, leftBase.sy);
  ctx.lineTo(rightBase.sx, rightBase.sy);
  ctx.lineTo(rightBase.sx + 8, rightBase.sy + 11);
  ctx.lineTo(leftBase.sx + 8, leftBase.sy + 11);
  ctx.closePath();
  ctx.fill();

  // Net mesh fill
  ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
  ctx.beginPath();
  ctx.moveTo(leftBase.sx, leftBase.sy);
  ctx.lineTo(rightBase.sx, rightBase.sy);
  ctx.lineTo(rightTop.sx, rightTop.sy);
  ctx.quadraticCurveTo(centerTop.sx, centerTop.sy, leftTop.sx, leftTop.sy);
  ctx.closePath();
  ctx.fill();

  // Vertical net grid strands
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  const cols = 34;
  for (let i = 1; i < cols; i++) {
    const t = i / cols;
    const bx = leftBase.sx + (rightBase.sx - leftBase.sx) * t;
    const by = leftBase.sy;
    const tx = leftTop.sx + (rightTop.sx - leftTop.sx) * t;
    const sag = Math.sin(t * Math.PI) * 3;
    const ty = leftTop.sy + sag;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }

  // Top white net cord tape
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(leftTop.sx, leftTop.sy);
  ctx.quadraticCurveTo(centerTop.sx, centerTop.sy, rightTop.sx, rightTop.sy);
  ctx.stroke();

  // Center strap
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(centerBase.sx - 2, centerTop.sy, 4, centerBase.sy - centerTop.sy);

  // 3D Net Posts
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(leftBase.sx - 4, leftTop.sy - 3, 8, leftBase.sy - leftTop.sy + 4);
  ctx.fillRect(rightBase.sx - 4, rightTop.sy - 3, 8, rightBase.sy - rightTop.sy + 4);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(leftBase.sx - 3, leftTop.sy - 3, 3, leftBase.sy - leftTop.sy + 4);
  ctx.fillRect(rightBase.sx - 3, rightTop.sy - 3, 3, rightBase.sy - rightTop.sy + 4);
}

function drawStandingPlayer(
  ctx: CanvasRenderingContext2D,
  p: TennisRenderData['p1'],
  isBottomPlayer: boolean,
  animTime: number
) {
  const { sx, sy, scale } = project(p.x, p.y, 0);
  const jersey = isBottomPlayer ? '#EF4444' : '#0284C7';
  const jerseyShade = isBottomPlayer ? '#991B1B' : '#075985';
  const shorts = isBottomPlayer ? '#F8FAFC' : '#0F172A';

  const speed = Math.hypot(p.vx, p.vy);
  const stride = speed > 20 ? Math.sin(animTime * 16) * 5 * scale : 0;

  ctx.save();

  // Cast shadow on court
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(sx + 4 * scale, sy + 2 * scale, 15 * scale, 6.5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swing motion arc in 3D space
  if (p.swingTimer > 0) {
    const progress = 1 - p.swingTimer / 0.26;
    const baseAngle = isBottomPlayer ? -Math.PI / 2 : Math.PI / 2;
    ctx.strokeStyle =
      p.swingType === 'power'
        ? 'rgba(250, 204, 21, 0.92)'
        : p.swingType === 'lob'
          ? 'rgba(56, 189, 248, 0.85)'
          : 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = (p.swingType === 'power' ? 5 : 3.5) * scale;
    ctx.beginPath();
    ctx.ellipse(
      sx,
      sy - 20 * scale,
      34 * scale,
      20 * scale,
      0,
      baseAngle - 0.8 + progress * 0.5,
      baseAngle + 0.8 + progress * 0.5
    );
    ctx.stroke();
  }

  // Shoes & Legs
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(sx - 9 * scale + stride, sy - 5 * scale, 6 * scale, 5 * scale);
  ctx.fillRect(sx + 3 * scale - stride, sy - 5 * scale, 6 * scale, 5 * scale);

  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(sx - 7.5 * scale + stride * 0.7, sy - 16 * scale, 4.5 * scale, 12 * scale);
  ctx.fillRect(sx + 3 * scale - stride * 0.7, sy - 16 * scale, 4.5 * scale, 12 * scale);

  // Shorts
  ctx.fillStyle = shorts;
  ctx.beginPath();
  ctx.roundRect(sx - 10 * scale, sy - 23 * scale, 20 * scale, 9 * scale, 3 * scale);
  ctx.fill();

  // Torso with 3D side shading
  ctx.fillStyle = jersey;
  ctx.beginPath();
  ctx.roundRect(sx - 11.5 * scale, sy - 39 * scale, 23 * scale, 18 * scale, 5 * scale);
  ctx.fill();
  ctx.fillStyle = jerseyShade;
  ctx.beginPath();
  ctx.roundRect(sx + 4 * scale, sy - 39 * scale, 7.5 * scale, 18 * scale, 3 * scale);
  ctx.fill();

  // Racket arm + Racket
  const racketSwing =
    p.swingTimer > 0
      ? (isBottomPlayer ? -1.1 : 2.1) + (1 - p.swingTimer / 0.26) * 1.6
      : isBottomPlayer
        ? -0.45
        : 2.55;
  ctx.save();
  ctx.translate(sx + 10 * scale, sy - 30 * scale);
  ctx.rotate(racketSwing);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2.8 * scale;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(13 * scale, 0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.strokeStyle = isBottomPlayer ? '#FACC15' : '#FFFFFF';
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  ctx.ellipse(22 * scale, 0, 9.5 * scale, 6.8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head + Visor/Cap
  ctx.fillStyle = '#FDBA74';
  ctx.beginPath();
  ctx.arc(sx, sy - 46 * scale, 8 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isBottomPlayer ? '#FFFFFF' : '#0F172A';
  ctx.beginPath();
  ctx.arc(sx, sy - 48 * scale, 8.2 * scale, Math.PI, 0);
  ctx.fill();
  // Cap brim facing court
  ctx.fillRect(
    sx - 6 * scale,
    isBottomPlayer ? sy - 50 * scale : sy - 47 * scale,
    12 * scale,
    3 * scale
  );

  ctx.restore();
}

export function renderTennisCourt(ctx: CanvasRenderingContext2D, data: TennisRenderData) {
  drawStadiumAndCourt(ctx, data.surfaceId);

  // Chalk bounce rings projected onto court surface
  for (const mark of data.bounceMarks) {
    const p = project(mark.x, mark.y, 0);
    ctx.save();
    ctx.globalAlpha = Math.min(1, mark.life * 1.4);
    ctx.strokeStyle = mark.isOut ? '#EF4444' : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2 * p.scale;
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy, 8 * p.scale, 4.5 * p.scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Far player (behind net)
  drawStandingPlayer(ctx, data.p2, false, data.animTime);

  // Ball behind net if y < NET_Y
  const drawBallAndTrail = () => {
    if (!data.ball.visible) return;

    for (let i = 0; i < data.trail.length; i++) {
      const pt = data.trail[i];
      const proj = project(pt.x, pt.y, pt.z);
      const alpha = ((i + 1) / data.trail.length) * 0.48;
      const radius = (3 + ((i + 1) / data.trail.length) * 4.5) * proj.scale;
      ctx.fillStyle = pt.isPower
        ? `rgba(249, 115, 22, ${alpha})`
        : `rgba(250, 204, 21, ${alpha})`;
      ctx.beginPath();
      ctx.arc(proj.sx, proj.sy, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const groundProj = project(data.ball.x, data.ball.y, 0);
    const ballProj = project(data.ball.x, data.ball.y, data.ball.z);
    const shadowScale = Math.max(0.45, 1 - data.ball.z / 180) * groundProj.scale;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(groundProj.sx, groundProj.sy, 8 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const r = (6.8 + Math.min(3.5, data.ball.z / 50)) * ballProj.scale;
    ctx.fillStyle = data.ball.isPower ? '#F97316' : '#EAB308';
    ctx.beginPath();
    ctx.arc(ballProj.sx, ballProj.sy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FEF9C3';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  if (data.ball.y < NET_Y) {
    drawBallAndTrail();
    drawPerspectiveNet(ctx);
  } else {
    drawPerspectiveNet(ctx);
    drawBallAndTrail();
  }

  // Near player (in front of net)
  drawStandingPlayer(ctx, data.p1, true, data.animTime);

  // Serve prompt
  if (data.serveHint) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.beginPath();
    ctx.roundRect(CENTER_X - 185, CANVAS_H - 42, 370, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.font = 'bold 13px "IBM Plex Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.serveHint, CENTER_X, CANVAS_H - 27);
  }

  // Center referee callout
  if (data.callout && data.callout.timer > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.beginPath();
    ctx.roundRect(CENTER_X - 140, NET_Y - 38, 280, 62, 12);
    ctx.fill();
    ctx.strokeStyle = data.callout.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = data.callout.color;
    ctx.font = 'bold 24px "Do Hyeon", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(data.callout.text, CENTER_X, data.callout.subtext ? NET_Y - 14 : NET_Y - 7);

    if (data.callout.subtext) {
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 12px "IBM Plex Sans KR", sans-serif';
      ctx.fillText(data.callout.subtext, CENTER_X, NET_Y + 10);
    }
    ctx.restore();
  }
}
