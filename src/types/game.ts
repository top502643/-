export type GameState = 'TITLE_MENU' | 'PLAYING';

export type ShopTab = 'skills' | 'companions' | 'properties' | 'empire';

export type BuyAmount = 1 | 10 | 'max';

export interface BeggarRank {
  id: string;
  level: number;
  title: string;
  subtitle: string;
  threshold: number;
  portraitUrl: string;
  stageUrl: string;
  quote: string;
}

export interface UpgradeItem {
  id: string;
  category: 'skills' | 'companions' | 'properties';
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  basePower: number;
  powerType: 'click' | 'auto' | 'critChance' | 'globalMultiplier';
  iconKey: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  rewardMoney: number;
  conditionType: 'clicks' | 'lifetime' | 'companions' | 'properties' | 'fever' | 'rebirth';
  targetValue: number;
}

export interface FloatingCoin {
  id: number;
  x: number;
  y: number;
  amount: number;
  isCrit: boolean;
  isFever: boolean;
}

export interface StreetEvent {
  id: number;
  title: string;
  description: string;
  xPercent: number;
  yPercent: number;
  rewardMoney: number;
  kind: 'pigeon' | 'wallet' | 'vip' | 'clover';
  expiresAt: number;
}

export interface SavedProgress {
  money: number;
  lifetimeEarnings: number;
  totalClicks: number;
  feverCount: number;
  rebirthCount: number;
  fameMedals: number;
  levels: Record<string, number>;
  claimedAchievements: string[];
  lastSavedAt: number;
  muted: boolean;
}
