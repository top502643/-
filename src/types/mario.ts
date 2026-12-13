export type GameScreenState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'STAGE_CLEAR'
  | 'GAME_OVER'
  | 'VICTORY';

export type PowerState = 'small' | 'big' | 'fire';

export type StageTheme = 'overworld' | 'underground' | 'sunset';

export type TileKind =
  | 'empty'
  | 'ground'
  | 'brick'
  | 'question'
  | 'used'
  | 'hard'
  | 'pipeTopL'
  | 'pipeTopR'
  | 'pipeBodyL'
  | 'pipeBodyR';

export type QuestionReward = 'coin' | 'powerup' | 'star';

export interface TileCell {
  kind: TileKind;
  reward?: QuestionReward;
  bumpOffset: number;
  bumpVel: number;
}

export interface CoinPickup {
  id: number;
  x: number;
  y: number;
  collected: boolean;
}

export interface MovingPlatform {
  x: number;
  y: number;
  width: number;
  height: number;
  minX: number;
  maxX: number;
  vx: number;
}

export interface EnemyEntity {
  id: number;
  type: 'goomba' | 'koopa';
  state: 'walk' | 'shell' | 'slide' | 'squished';
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  facing: 1 | -1;
  alive: boolean;
  squishTimer: number;
}

export interface ItemEntity {
  id: number;
  type: 'mushroom' | 'flower' | 'star' | 'popupCoin';
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  emergeY: number;
  active: boolean;
  life: number;
}

export interface FireballEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  bounces: number;
  active: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  gravity: boolean;
}

export interface FloatingScore {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

export interface StageConfig {
  id: string;
  worldLabel: string;
  name: string;
  theme: StageTheme;
  timeLimit: number;
  map: string[];
  movingPlatforms?: Array<{
    col: number;
    row: number;
    widthTiles: number;
    rangeTiles: number;
    speed: number;
  }>;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  fire: boolean;
}

export interface HudSnapshot {
  score: number;
  coins: number;
  lives: number;
  timeLeft: number;
  worldLabel: string;
  stageName: string;
  power: PowerState;
  starActive: boolean;
}
