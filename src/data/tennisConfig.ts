import type { AiDifficulty, CourtSurfaceConfig, CourtSurfaceId } from '../types/tennis';

export const TENNIS_HERO_IMAGE =
  '/src/assets/images/tennis_stadium_hero_1797064900355.jpg';

export const CANVAS_W = 880;
export const CANVAS_H = 580;

// Doubles outer lines & Singles active boundary
export const COURT_OUTER_LEFT = 140;
export const COURT_OUTER_RIGHT = 740;
export const COURT_LEFT = 185;
export const COURT_RIGHT = 695;
export const COURT_TOP = 64;
export const COURT_BOTTOM = 516;
export const NET_Y = 290;
export const CENTER_X = 440;
export const SERVE_TOP_Y = 172;
export const SERVE_BOTTOM_Y = 408;
export const NET_HEIGHT = 22;

export const COURT_SURFACES: Record<CourtSurfaceId, CourtSurfaceConfig> = {
  hard: {
    id: 'hard',
    name: '하드 코트',
    subtitle: '빠르고 균형 잡힌 바운스',
    outerColor: '#1E293B',
    innerColor: '#1D4ED8',
    bounceFactor: 0.78,
    speedFactor: 1.0,
  },
  clay: {
    id: 'clay',
    name: '클레이 코트',
    subtitle: '높은 바운스와 전략적 랠리',
    outerColor: '#7C2D12',
    innerColor: '#C2592B',
    bounceFactor: 0.85,
    speedFactor: 0.91,
  },
  grass: {
    id: 'grass',
    name: '잔디 코트',
    subtitle: '낮고 날카로운 초고속 바운스',
    outerColor: '#064E3B',
    innerColor: '#15653A',
    stripeColor: '#11532F',
    bounceFactor: 0.71,
    speedFactor: 1.09,
  },
};

export const AI_DIFFICULTIES: Record<
  AiDifficulty,
  { label: string; speed: number; reactionDelay: number; errorMargin: number; powerChance: number }
> = {
  rookie: {
    label: '루키',
    speed: 220,
    reactionDelay: 0.22,
    errorMargin: 36,
    powerChance: 0.12,
  },
  pro: {
    label: '프로',
    speed: 285,
    reactionDelay: 0.1,
    errorMargin: 18,
    powerChance: 0.28,
  },
  master: {
    label: '그랜드 마스터',
    speed: 350,
    reactionDelay: 0.03,
    errorMargin: 6,
    powerChance: 0.45,
  },
};

export function formatTennisPoints(p1Pts: number, p2Pts: number): [string, string] {
  const labels = ['0', '15', '30', '40'];
  if (p1Pts >= 3 && p2Pts >= 3) {
    if (p1Pts === p2Pts) return ['40', '40'];
    return p1Pts > p2Pts ? ['AD', '40'] : ['40', 'AD'];
  }
  return [labels[Math.min(3, p1Pts)] ?? '40', labels[Math.min(3, p2Pts)] ?? '40'];
}
