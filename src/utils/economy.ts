import { BEGGAR_RANKS, REBIRTH_THRESHOLD, UPGRADE_ITEMS } from '../data/gameData';
import type { BeggarRank, BuyAmount, SavedProgress, UpgradeItem } from '../types/game';

export function getUpgradeCost(item: UpgradeItem, currentLevel: number): number {
  return Math.floor(item.baseCost * Math.pow(item.costMultiplier, currentLevel));
}

export function getBulkUpgradeInfo(
  item: UpgradeItem,
  currentLevel: number,
  buyAmount: BuyAmount,
  availableMoney: number
): { count: number; totalCost: number } {
  if (buyAmount === 1) {
    const cost = getUpgradeCost(item, currentLevel);
    return { count: 1, totalCost: cost };
  }

  if (buyAmount === 10) {
    let totalCost = 0;
    for (let i = 0; i < 10; i++) {
      totalCost += getUpgradeCost(item, currentLevel + i);
    }
    return { count: 10, totalCost };
  }

  // 'max': compute as many as affordable (at least show 1 unit cost if can't afford any)
  let totalCost = 0;
  let count = 0;
  while (count < 100) {
    const nextCost = getUpgradeCost(item, currentLevel + count);
    if (totalCost + nextCost > availableMoney) {
      break;
    }
    totalCost += nextCost;
    count++;
  }

  if (count === 0) {
    return { count: 1, totalCost: getUpgradeCost(item, currentLevel) };
  }
  return { count, totalCost };
}

export interface EconomyStats {
  clickPower: number;
  autoIncomePerSec: number;
  critChance: number;
  critMultiplier: number;
  globalMultiplier: number;
  rebirthMultiplier: number;
  totalCompanionLevels: number;
  totalPropertyLevels: number;
}

export function calculateEconomy(
  levels: Record<string, number>,
  fameMedals: number,
  isFever: boolean
): EconomyStats {
  let rawClick = 50; // 기본 구걸 수익 ₩50
  let rawAuto = 0;
  let critChance = 0.05; // 기본 5% 크리티컬 확률
  let propertyMultiplierBonus = 0;
  let totalCompanionLevels = 0;
  let totalPropertyLevels = 0;

  for (const item of UPGRADE_ITEMS) {
    const lvl = levels[item.id] ?? 0;
    if (lvl <= 0) continue;

    if (item.category === 'companions') {
      totalCompanionLevels += lvl;
    } else if (item.category === 'properties') {
      totalPropertyLevels += lvl;
    }

    if (item.powerType === 'click') {
      rawClick += item.basePower * lvl;
    } else if (item.powerType === 'auto') {
      rawAuto += item.basePower * lvl;
    } else if (item.powerType === 'critChance') {
      critChance += item.basePower * lvl;
    } else if (item.powerType === 'globalMultiplier') {
      propertyMultiplierBonus += item.basePower * lvl;
    }
  }

  const rebirthMultiplier = 1 + fameMedals * 0.5; // 명성 훈장 1개당 +50% 영구 수익
  const feverMultiplier = isFever ? 3 : 1;
  const globalMultiplier = (1 + propertyMultiplierBonus) * rebirthMultiplier * feverMultiplier;

  return {
    clickPower: Math.floor(rawClick * globalMultiplier),
    autoIncomePerSec: Math.floor(rawAuto * globalMultiplier),
    critChance: Math.min(0.6, critChance),
    critMultiplier: 3,
    globalMultiplier,
    rebirthMultiplier,
    totalCompanionLevels,
    totalPropertyLevels,
  };
}

export function getCurrentRank(lifetimeEarnings: number): {
  current: BeggarRank;
  next: BeggarRank | null;
  progressPercent: number;
} {
  let current = BEGGAR_RANKS[0];
  let next: BeggarRank | null = BEGGAR_RANKS[1] ?? null;

  for (let i = 0; i < BEGGAR_RANKS.length; i++) {
    if (lifetimeEarnings >= BEGGAR_RANKS[i].threshold) {
      current = BEGGAR_RANKS[i];
      next = BEGGAR_RANKS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPercent: 100 };
  }

  const span = next.threshold - current.threshold;
  const gained = Math.max(0, lifetimeEarnings - current.threshold);
  const progressPercent = Math.min(100, Math.floor((gained / span) * 100));

  return { current, next, progressPercent };
}

export function calculatePotentialFameMedals(lifetimeEarnings: number): number {
  if (lifetimeEarnings < REBIRTH_THRESHOLD) return 0;
  return Math.max(1, Math.floor(Math.sqrt(lifetimeEarnings / REBIRTH_THRESHOLD)));
}

export function getAchievementProgress(
  type: 'clicks' | 'lifetime' | 'companions' | 'properties' | 'fever' | 'rebirth',
  progress: SavedProgress,
  economy: EconomyStats
): number {
  switch (type) {
    case 'clicks':
      return progress.totalClicks;
    case 'lifetime':
      return progress.lifetimeEarnings;
    case 'companions':
      return economy.totalCompanionLevels;
    case 'properties':
      return economy.totalPropertyLevels;
    case 'fever':
      return progress.feverCount;
    case 'rebirth':
      return progress.rebirthCount;
  }
}
