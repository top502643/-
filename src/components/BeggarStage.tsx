import { useRef, useState } from 'react';
import { Bird, Clover, Crown, Flame, RotateCcw, Volume2, VolumeX, Wallet } from 'lucide-react';
import type { BeggarRank, FloatingCoin, StreetEvent } from '../types/game';
import type { EconomyStats } from '../utils/economy';
import { formatKRW } from '../utils/format';

interface BeggarStageProps {
  money: number;
  lifetimeEarnings: number;
  rankInfo: {
    current: BeggarRank;
    next: BeggarRank | null;
    progressPercent: number;
  };
  economy: EconomyStats;
  fameMedals: number;
  feverProgress: number;
  isFever: boolean;
  feverSecondsLeft: number;
  floatingCoins: FloatingCoin[];
  activeEvent: StreetEvent | null;
  muted: boolean;
  onToggleMute: () => void;
  onBeggarClick: (clientX: number, clientY: number, rect: DOMRect) => void;
  onClaimEvent: () => void;
  onRequestReset: () => void;
}

export function BeggarStage({
  money,
  lifetimeEarnings,
  rankInfo,
  economy,
  fameMedals,
  feverProgress,
  isFever,
  feverSecondsLeft,
  floatingCoins,
  activeEvent,
  muted,
  onToggleMute,
  onBeggarClick,
  onClaimEvent,
  onRequestReset,
}: BeggarStageProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const [stageImgError, setStageImgError] = useState(false);
  const [charImgError, setCharImgError] = useState(false);

  const handleStageInteraction = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) return;
    setIsPressed(true);
    window.setTimeout(() => setIsPressed(false), 110);
    onBeggarClick(e.clientX, e.clientY, rect);
  };

  const handleKeyBeg = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const rect = arenaRef.current?.getBoundingClientRect();
      if (!rect) return;
      setIsPressed(true);
      window.setTimeout(() => setIsPressed(false), 110);
      onBeggarClick(rect.left + rect.width / 2, rect.top + rect.height / 2, rect);
    }
  };

  const renderEventIcon = (kind: StreetEvent['kind']) => {
    switch (kind) {
      case 'pigeon':
        return <Bird className="w-5 h-5 text-amber-700" aria-hidden="true" />;
      case 'wallet':
        return <Wallet className="w-5 h-5 text-emerald-700" aria-hidden="true" />;
      case 'vip':
        return <Crown className="w-5 h-5 text-amber-700" aria-hidden="true" />;
      case 'clover':
        return <Clover className="w-5 h-5 text-emerald-700" aria-hidden="true" />;
    }
  };

  return (
    <section className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 flex flex-col gap-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
        <div className="flex items-center gap-2 text-xs font-semibold text-stone-600">
          <span className="text-stone-900">{rankInfo.current.level}단계</span>
          <span aria-hidden="true">·</span>
          <span>{rankInfo.current.title}</span>
          {fameMedals > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 font-mono tabular-nums">
                명성 보너스 x{economy.rebirthMultiplier.toFixed(1)}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '효과음 켜기' : '효과음 끄기'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-[#F6F4EF] hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {muted ? (
              <>
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>음소거</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>효과음</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-stone-700 bg-[#F6F4EF] hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>초기화</span>
          </button>
        </div>
      </div>

      {/* Economy KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-stone-500">보유 자산</div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-stone-900 truncate">
            {formatKRW(money)}
          </div>
          <div className="font-mono tabular-nums text-xs text-stone-500 truncate">
            {formatKRW(money, false)}
          </div>
        </div>

        <div className="space-y-1 sm:border-l sm:border-stone-200 sm:pl-4">
          <div className="text-xs font-semibold text-stone-500">클릭당 수익</div>
          <div className="font-mono tabular-nums text-xl font-bold text-amber-700">
            +{formatKRW(economy.clickPower)}
          </div>
          <div className="font-mono tabular-nums text-xs text-stone-500">
            크리티컬 {Math.round(economy.critChance * 100)}% (3배)
          </div>
        </div>

        <div className="space-y-1 sm:border-l sm:border-stone-200 sm:pl-4">
          <div className="text-xs font-semibold text-stone-500">초당 자동 수익</div>
          <div className="font-mono tabular-nums text-xl font-bold text-emerald-700">
            +{formatKRW(economy.autoIncomePerSec)}/초
          </div>
          <div className="font-mono tabular-nums text-xs text-stone-500">
            전체 배율 x{economy.globalMultiplier.toFixed(1)}
          </div>
        </div>
      </div>

      {/* Fever Meter */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-stone-800">
            <Flame
              className={`w-4 h-4 ${isFever ? 'text-amber-600' : 'text-stone-400'}`}
              aria-hidden="true"
            />
            <span>
              {isFever
                ? `피버 타임 발동 중 · 수익 3배 (${feverSecondsLeft}초 남음)`
                : '연타 피버 게이지 · 가득 차면 10초간 수익 3배'}
            </span>
          </span>
          <span className="font-mono tabular-nums text-stone-600">
            {isFever ? '300%' : `${Math.round(feverProgress)}%`}
          </span>
        </div>
        <div className="w-full h-2.5 bg-stone-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-150 ${
              isFever ? 'bg-amber-500' : 'bg-amber-600'
            }`}
            style={{ width: `${isFever ? 100 : Math.min(100, feverProgress)}%` }}
          />
        </div>
      </div>

      {/* Main Interactive Arena */}
      <div
        ref={arenaRef}
        className={`relative w-full min-h-[380px] sm:min-h-[430px] rounded-xl overflow-hidden border transition-colors select-none ${
          isFever ? 'border-amber-500 ring-2 ring-amber-400/50' : 'border-stone-300'
        }`}
      >
        {!stageImgError ? (
          <img
            src={rankInfo.current.stageUrl}
            alt={rankInfo.current.subtitle}
            referrerPolicy="no-referrer"
            onError={() => setStageImgError(true)}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-stone-800 to-stone-900" />
        )}

        {/* Measured Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/35 pointer-events-none" />

        {/* Stage Location Text */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-4 text-xs font-medium text-stone-200">
          <span>{rankInfo.current.subtitle}</span>
          <span>캐릭터를 클릭해 구걸하세요</span>
        </div>

        {/* Clickable Beggar Character */}
        <div className="relative z-10 flex flex-col items-center justify-center pt-5 pb-6 px-4">
          <button
            type="button"
            onClick={handleStageInteraction}
            onKeyDown={handleKeyBeg}
            aria-label="거지 캐릭터 클릭하여 동전 모으기"
            className={`group relative w-48 h-48 sm:w-56 sm:h-56 rounded-2xl overflow-hidden bg-[#F6F4EF] border-2 shadow-lg cursor-pointer transition-transform duration-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
              isPressed ? 'scale-95' : 'hover:scale-[1.02]'
            } ${isFever ? 'border-amber-400' : 'border-white/90'}`}
          >
            {!charImgError ? (
              <img
                src={rankInfo.current.portraitUrl}
                alt={rankInfo.current.title}
                referrerPolicy="no-referrer"
                onError={() => setCharImgError(true)}
                className="w-full h-full object-cover pointer-events-none"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-amber-100 text-stone-900 font-display text-xl">
                {rankInfo.current.title}
              </div>
            )}
          </button>

          <p className="mt-4 px-4 py-2 rounded-xl bg-black/65 text-stone-100 text-xs sm:text-sm text-center max-w-md backdrop-blur-xs">
            &ldquo;{rankInfo.current.quote}&rdquo;
          </p>
        </div>

        {/* Random Street Event */}
        {activeEvent && (
          <button
            type="button"
            onClick={onClaimEvent}
            style={{
              left: `${activeEvent.xPercent}%`,
              top: `${activeEvent.yPercent}%`,
            }}
            className="animate-event-bob absolute z-20 -translate-x-1/2 -translate-y-1/2 bg-white hover:bg-amber-50 border-2 border-amber-500 rounded-xl px-3.5 py-2.5 shadow-xl flex items-center gap-2.5 cursor-pointer transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
              {renderEventIcon(activeEvent.kind)}
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-stone-900 whitespace-nowrap">
                {activeEvent.title}
              </div>
              <div className="font-mono tabular-nums text-xs font-bold text-amber-700 whitespace-nowrap">
                +{formatKRW(activeEvent.rewardMoney)} 줍기
              </div>
            </div>
          </button>
        )}

        {/* Floating Coin Popups */}
        {floatingCoins.map((coin) => (
          <div
            key={coin.id}
            style={{ left: coin.x, top: coin.y }}
            className={`animate-float-up pointer-events-none absolute z-30 font-mono tabular-nums font-bold whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] ${
              coin.isCrit
                ? 'text-xl text-amber-300'
                : coin.isFever
                  ? 'text-lg text-yellow-200'
                  : 'text-base text-white'
            }`}
          >
            {coin.isCrit ? '대박! ' : ''}
            +{formatKRW(coin.amount)}
          </div>
        ))}
      </div>

      {/* Rank Evolution Progress */}
      <div className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-stone-700">
            {rankInfo.next
              ? `다음 진화: ${rankInfo.next.title} (${formatKRW(rankInfo.next.threshold)})`
              : '최고 계급 도달: 전설의 재벌 거지'}
          </span>
          <span className="font-mono tabular-nums text-stone-600">
            누적 {formatKRW(lifetimeEarnings)} · {rankInfo.progressPercent}%
          </span>
        </div>
        <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${rankInfo.progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
