import {
  Award,
  Briefcase,
  Building2,
  Cat,
  Coffee,
  Coins,
  Eye,
  FileText,
  Landmark,
  Megaphone,
  Monitor,
  Palmtree,
  QrCode,
  RefreshCw,
  Signpost,
  Sparkles,
  TrendingUp,
  Utensils,
  Video,
  Volume2,
} from 'lucide-react';
import { ACHIEVEMENTS, REBIRTH_THRESHOLD, UPGRADE_ITEMS } from '../data/gameData';
import type { BuyAmount, SavedProgress, ShopTab, UpgradeItem } from '../types/game';
import {
  type EconomyStats,
  calculatePotentialFameMedals,
  getAchievementProgress,
  getBulkUpgradeInfo,
} from '../utils/economy';
import { formatKRW } from '../utils/format';

interface UpgradeShopProps {
  activeTab: ShopTab;
  onSelectTab: (tab: ShopTab) => void;
  buyAmount: BuyAmount;
  onChangeBuyAmount: (amount: BuyAmount) => void;
  progress: SavedProgress;
  economy: EconomyStats;
  onBuyUpgrade: (item: UpgradeItem) => void;
  onClaimAchievement: (achievementId: string) => void;
  onRequestRebirth: () => void;
}

const TABS: { id: ShopTab; label: string }[] = [
  { id: 'skills', label: '구걸 스킬' },
  { id: 'companions', label: '알바 고용' },
  { id: 'properties', label: '부동산' },
  { id: 'empire', label: '업적 및 환생' },
];

const BUY_AMOUNTS: { id: BuyAmount; label: string }[] = [
  { id: 1, label: '1회' },
  { id: 10, label: '10회' },
  { id: 'max', label: '최대' },
];

function renderItemIcon(iconKey: string) {
  const cls = 'w-5 h-5 text-stone-700';
  switch (iconKey) {
    case 'can':
      return <Coins className={cls} aria-hidden="true" />;
    case 'eyes':
      return <Eye className={cls} aria-hidden="true" />;
    case 'sign':
      return <Signpost className={cls} aria-hidden="true" />;
    case 'speaker':
      return <Volume2 className={cls} aria-hidden="true" />;
    case 'goldbox':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'qr':
      return <QrCode className={cls} aria-hidden="true" />;
    case 'cat':
      return <Cat className={cls} aria-hidden="true" />;
    case 'flyer':
      return <FileText className={cls} aria-hidden="true" />;
    case 'snack':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'video':
      return <Video className={cls} aria-hidden="true" />;
    case 'chart':
      return <TrendingUp className={cls} aria-hidden="true" />;
    case 'briefcase':
      return <Briefcase className={cls} aria-hidden="true" />;
    case 'monitor':
      return <Monitor className={cls} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={cls} aria-hidden="true" />;
    case 'building':
      return <Building2 className={cls} aria-hidden="true" />;
    case 'tower':
      return <Landmark className={cls} aria-hidden="true" />;
    case 'island':
      return <Palmtree className={cls} aria-hidden="true" />;
    default:
      return <Megaphone className={cls} aria-hidden="true" />;
  }
}

function getEffectLabel(item: UpgradeItem): string {
  switch (item.powerType) {
    case 'click':
      return `클릭당 기본 +${formatKRW(item.basePower)}`;
    case 'auto':
      return `초당 기본 +${formatKRW(item.basePower)}`;
    case 'critChance':
      return `크리티컬 확률 +${Math.round(item.basePower * 100)}%p`;
    case 'globalMultiplier':
      return `전체 수익 +${Math.round(item.basePower * 100)}%`;
  }
}

export function UpgradeShop({
  activeTab,
  onSelectTab,
  buyAmount,
  onChangeBuyAmount,
  progress,
  economy,
  onBuyUpgrade,
  onClaimAchievement,
  onRequestRebirth,
}: UpgradeShopProps) {
  const filteredItems = UPGRADE_ITEMS.filter((item) => item.category === activeTab);
  const potentialMedals = calculatePotentialFameMedals(progress.lifetimeEarnings);
  const canRebirth = potentialMedals > 0;

  return (
    <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 flex flex-col gap-5">
      {/* Segmented Navigation & Bulk Buy Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
        <div className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl overflow-x-auto">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab !== 'empire' && (
          <div className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl self-start sm:self-auto shrink-0">
            {BUY_AMOUNTS.map((opt) => {
              const isActive = buyAmount === opt.id;
              return (
                <button
                  key={String(opt.id)}
                  type="button"
                  onClick={() => onChangeBuyAmount(opt.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Upgrade List */}
      {activeTab !== 'empire' ? (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const level = progress.levels[item.id] ?? 0;
            const { count, totalCost } = getBulkUpgradeInfo(
              item,
              level,
              buyAmount,
              progress.money
            );
            const canAfford = progress.money >= totalCost;

            return (
              <div
                key={item.id}
                className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-white border border-stone-200 flex items-center justify-center shrink-0">
                    {renderItemIcon(item.iconKey)}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-sm font-bold text-stone-900 truncate">
                      {item.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600">
                      <span className="font-mono tabular-nums font-semibold text-stone-800">
                        Lv.{level}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-amber-700 font-semibold">
                        {getEffectLabel(item)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyUpgrade(item)}
                  className={`px-4 py-2.5 rounded-xl font-mono tabular-nums text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                    canAfford
                      ? 'bg-amber-600 hover:bg-amber-700 active:scale-95 text-white'
                      : 'bg-stone-200 text-stone-500 border border-stone-300'
                  }`}
                >
                  {count > 1 ? `+${count}강 · ` : '강화 · '}
                  {formatKRW(totalCost)}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Rebirth Panel */}
          <div className="p-5 bg-[#F6F4EF] border border-stone-200 rounded-xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-amber-700">
                  환생 시스템 · 현재 명성 훈장 {progress.fameMedals}개
                </div>
                <h3 className="font-display text-2xl text-stone-900">
                  새로운 인생 시작하기
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  누적 수익 {formatKRW(REBIRTH_THRESHOLD)} 이상 달성 후 환생하면 자산과 업그레이드는 초기화되지만,{' '}
                  <strong className="text-stone-900">명성 훈장(개당 영구 수익 +50%)</strong>을 얻고 훨씬 빠르게 성장합니다.
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-white border border-stone-200 flex items-center justify-center shrink-0">
                <RefreshCw className="w-5 h-5 text-amber-700" aria-hidden="true" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-stone-200">
              <div className="font-mono tabular-nums text-xs text-stone-700">
                {canRebirth ? (
                  <span>
                    지금 환생 시 획득:{' '}
                    <strong className="text-amber-700">명성 훈장 +{potentialMedals}개</strong>
                  </span>
                ) : (
                  <span>
                    환생 조건: {formatKRW(progress.lifetimeEarnings)} /{' '}
                    {formatKRW(REBIRTH_THRESHOLD)}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={!canRebirth}
                onClick={onRequestRebirth}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                  canRebirth
                    ? 'bg-stone-900 hover:bg-stone-800 text-white'
                    : 'bg-stone-200 text-stone-500 border border-stone-300'
                }`}
              >
                {canRebirth ? '환생하기' : '조건 미달성'}
              </button>
            </div>
          </div>

          {/* Achievements List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">업적 도감</h3>
              <span className="font-mono tabular-nums text-xs text-stone-500">
                달성 {progress.claimedAchievements.length} / {ACHIEVEMENTS.length}
              </span>
            </div>

            {ACHIEVEMENTS.map((ach) => {
              const isClaimed = progress.claimedAchievements.includes(ach.id);
              const currentVal = getAchievementProgress(ach.conditionType, progress, economy);
              const isReady = !isClaimed && currentVal >= ach.targetValue;
              const pct = Math.min(100, Math.floor((currentVal / ach.targetValue) * 100));

              return (
                <div
                  key={ach.id}
                  className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center shrink-0">
                      <Award
                        className={`w-5 h-5 ${
                          isClaimed
                            ? 'text-emerald-600'
                            : isReady
                              ? 'text-amber-600'
                              : 'text-stone-400'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="text-sm font-bold text-stone-900">{ach.title}</div>
                      <div className="text-xs text-stone-600">
                        {ach.description} · 보상{' '}
                        <span className="font-mono tabular-nums font-semibold text-amber-700">
                          {formatKRW(ach.rewardMoney)}
                        </span>
                      </div>
                      <div className="font-mono tabular-nums text-xs text-stone-500">
                        진행도 {pct}%
                      </div>
                    </div>
                  </div>

                  {isClaimed ? (
                    <span className="text-xs font-bold text-emerald-700 whitespace-nowrap shrink-0">
                      수령 완료
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => onClaimAchievement(ach.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                        isReady
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-stone-200 text-stone-500 border border-stone-300'
                      }`}
                    >
                      {isReady ? '보상 받기' : '진행 중'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
