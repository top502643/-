export type TennisScreenState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'MATCH_OVER';

export type CourtSurfaceId = 'hard' | 'clay' | 'grass';

export type PlayMode = 'vs_ai' | 'local_2p';

export type AiDifficulty = 'rookie' | 'pro' | 'master';

export type MatchGamesTarget = 3 | 5;

export interface CourtSurfaceConfig {
  id: CourtSurfaceId;
  name: string;
  subtitle: string;
  outerColor: string;
  innerColor: string;
  stripeColor?: string;
  bounceFactor: number;
  speedFactor: number;
}

export interface TennisMatchSettings {
  playMode: PlayMode;
  difficulty: AiDifficulty;
  surface: CourtSurfaceId;
  gamesToWin: MatchGamesTarget;
}

export interface PlayerInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  swing: boolean;
  lob: boolean;
}

export interface TennisScoreSnapshot {
  p1Points: number;
  p2Points: number;
  p1Games: number;
  p2Games: number;
  server: 1 | 2;
  rallyCount: number;
  lastShotKmh: number;
  announcement: string | null;
  phase: 'SERVE_WAIT' | 'RALLY' | 'POINT_OVER';
}

export interface TennisCareerStats {
  matchesPlayed: number;
  matchesWon: number;
  fastestSmashKmh: number;
  longestRally: number;
  muted: boolean;
}
