export type ChallengeScreenState = 'TITLE_MENU' | 'PLAYING';

export type TimerPhase = 'READY' | 'RUNNING' | 'RESULT';

export type ChallengeModeId = 'classic10' | 'speed5' | 'marathon15';

export interface ChallengeMode {
  id: ChallengeModeId;
  label: string;
  targetSeconds: number;
  blindAfterSeconds: number;
  description: string;
}

export type GradeTier = 'S+' | 'S' | 'A' | 'B' | 'C' | 'D';

export interface GradeResult {
  tier: GradeTier;
  title: string;
  comment: string;
  textColor: string;
  barColor: string;
}

export interface AttemptRecord {
  id: number;
  modeId: ChallengeModeId;
  targetSeconds: number;
  stoppedSeconds: number;
  diffSeconds: number;
  absError: number;
  grade: GradeTier;
  sabotageEnabled: boolean;
  timestamp: number;
}

export interface StopwatchSaveData {
  bestErrorByMode: Partial<Record<ChallengeModeId, number>>;
  totalAttempts: number;
  perfectOrSCount: number;
  history: AttemptRecord[];
  muted: boolean;
}
