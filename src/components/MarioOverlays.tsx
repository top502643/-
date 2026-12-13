import { ArrowLeft, ArrowRight, ArrowUp, Flame } from 'lucide-react';
import type { GameScreenState, InputState, PowerState } from '../types/mario';

interface MarioOverlaysProps {
  screenState: GameScreenState;
  stageLabel: string;
  stageName: string;
  score: number;
  coins: number;
  timeBonus: number;
  highScore: number;
  onResume: () => void;
  onRestartStage: () => void;
  onNextStage: () => void;
  onPlayAgain: () => void;
  onReturnToTitle: () => void;
}

export function MarioOverlays({
  screenState,
  stageLabel,
  stageName,
  score,
  coins,
  timeBonus,
  highScore,
  onResume,
  onRestartStage,
  onNextStage,
  onPlayAgain,
  onReturnToTitle,
}: MarioOverlaysProps) {
  if (screenState === 'PLAYING' || screenState === 'TITLE_MENU') {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-20 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-2xl text-center">
        {screenState === 'PAUSED' && (
          <>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-amber-700">
                WORLD {stageLabel} · {stageName}
              </p>
              <h2 className="font-display text-3xl text-stone-900">일시 정지</h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-3 px-4 bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-sm rounded-xl transition-colors cursor-pointer"
              >
                계속 플레이하기
              </button>
              <button
                type="button"
                onClick={onRestartStage}
                className="w-full py-3 px-4 bg-[#F6F4EF] hover:bg-stone-200 text-stone-800 font-semibold text-sm rounded-xl border border-stone-300 transition-colors cursor-pointer"
              >
                스테이지 처음부터
              </button>
              <button
                type="button"
                onClick={onReturnToTitle}
                className="w-full py-2.5 px-4 text-stone-600 hover:text-stone-900 font-semibold text-xs transition-colors cursor-pointer"
              >
                타이틀 메뉴로 돌아가기
              </button>
            </div>
          </>
        )}

        {screenState === 'STAGE_CLEAR' && (
          <>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-emerald-700">
                WORLD {stageLabel} 정복 완료
              </p>
              <h2 className="font-display text-3xl text-stone-900">스테이지 클리어!</h2>
            </div>

            <div className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-stone-600">남은 시간 보너스</span>
                <span className="font-mono tabular-nums font-bold text-emerald-700">
                  +{timeBonus.toLocaleString('ko-KR')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-600">누적 점수</span>
                <span className="font-mono tabular-nums font-bold text-stone-900">
                  {score.toLocaleString('ko-KR')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-600">보유 동전</span>
                <span className="font-mono tabular-nums font-bold text-amber-700">
                  {coins}개
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onNextStage}
              className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
            >
              다음 스테이지로 출발
            </button>
          </>
        )}

        {(screenState === 'GAME_OVER' || screenState === 'VICTORY') && (
          <>
            <div className="space-y-1">
              <p
                className={`text-xs font-semibold ${
                  screenState === 'VICTORY' ? 'text-amber-700' : 'text-red-600'
                }`}
              >
                {screenState === 'VICTORY' ? '모든 스테이지 완전 정복' : 'GAME OVER'}
              </p>
              <h2 className="font-display text-3xl text-stone-900">
                {screenState === 'VICTORY' ? '왕국 구출 성공!' : '아쉽게 쓰러졌습니다'}
              </h2>
            </div>

            <div className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-stone-600">최종 점수</span>
                <span className="font-mono tabular-nums font-bold text-stone-900">
                  {score.toLocaleString('ko-KR')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-600">최고 기록</span>
                <span className="font-mono tabular-nums font-bold text-amber-700">
                  {Math.max(highScore, score).toLocaleString('ko-KR')}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onPlayAgain}
                className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                다시 도전
              </button>
              <button
                type="button"
                onClick={onReturnToTitle}
                className="flex-1 py-3 px-4 bg-[#EFECE4] hover:bg-stone-200 text-stone-800 font-semibold text-sm rounded-xl border border-stone-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                타이틀 메뉴
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface TouchControlsProps {
  inputRef: React.MutableRefObject<InputState>;
  power: PowerState;
}

export function MarioTouchControls({ inputRef, power }: TouchControlsProps) {
  const bindKey = (key: keyof InputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      inputRef.current[key] = true;
    },
    onPointerUp: () => {
      inputRef.current[key] = false;
    },
    onPointerLeave: () => {
      inputRef.current[key] = false;
    },
    onPointerCancel: () => {
      inputRef.current[key] = false;
    },
  });

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label="왼쪽 이동"
          {...bindKey('left')}
          className="w-14 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border border-slate-600 text-white flex items-center justify-center cursor-pointer touch-none"
        >
          <ArrowLeft className="w-6 h-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="오른쪽 이동"
          {...bindKey('right')}
          className="w-14 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border border-slate-600 text-white flex items-center justify-center cursor-pointer touch-none"
        >
          <ArrowRight className="w-6 h-6" aria-hidden="true" />
        </button>
      </div>

      <p className="hidden md:block text-xs text-slate-400">
        키보드 <span className="font-mono text-slate-200">← →</span> 이동 ·{' '}
        <span className="font-mono text-slate-200">Space</span> 점프 ·{' '}
        <span className="font-mono text-slate-200">Z / Shift</span> 파이어볼
      </p>

      <div className="flex items-center gap-2.5">
        {power === 'fire' && (
          <button
            type="button"
            aria-label="파이어볼 발사"
            {...bindKey('fire')}
            className="px-4 h-12 rounded-xl bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer touch-none"
          >
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span>파이어</span>
          </button>
        )}
        <button
          type="button"
          aria-label="점프"
          {...bindKey('jump')}
          className="px-5 h-12 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm flex items-center gap-1.5 cursor-pointer touch-none"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
          <span>점프</span>
        </button>
      </div>
    </div>
  );
}
