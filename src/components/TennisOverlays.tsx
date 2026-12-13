import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import type { PlayerInputState, PlayMode, TennisScreenState } from '../types/tennis';

interface TennisOverlaysProps {
  screenState: TennisScreenState;
  winner: 1 | 2 | null;
  p1Games: number;
  p2Games: number;
  playMode: PlayMode;
  fastestSmashKmh: number;
  onResume: () => void;
  onRestartMatch: () => void;
  onReturnToTitle: () => void;
}

export function TennisOverlays({
  screenState,
  winner,
  p1Games,
  p2Games,
  playMode,
  fastestSmashKmh,
  onResume,
  onRestartMatch,
  onReturnToTitle,
}: TennisOverlaysProps) {
  if (screenState === 'PLAYING' || screenState === 'TITLE_MENU') {
    return null;
  }

  const winnerLabel =
    winner === 1
      ? 'PLAYER 1 승리!'
      : playMode === 'vs_ai'
        ? 'AI 승리'
        : 'PLAYER 2 승리!';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="absolute inset-0 z-20 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xl text-center text-slate-900">
        {screenState === 'PAUSED' && (
          <>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-blue-700">경기 중</p>
              <h2 className="font-display text-3xl text-slate-900">일시 정지</h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
              >
                경기 계속하기
              </button>
              <button
                type="button"
                onClick={onRestartMatch}
                className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm rounded-xl border border-slate-300 transition-colors cursor-pointer"
              >
                새 매치 다시 시작
              </button>
              <button
                type="button"
                onClick={onReturnToTitle}
                className="w-full py-2.5 px-4 text-slate-600 hover:text-slate-900 font-semibold text-xs transition-colors cursor-pointer"
              >
                타이틀 메뉴로 돌아가기
              </button>
            </div>
          </>
        )}

        {screenState === 'MATCH_OVER' && (
          <>
            <div className="space-y-1">
              <p
                className={`text-xs font-semibold ${
                  winner === 1 ? 'text-emerald-700' : 'text-sky-700'
                }`}
              >
                GAME, SET, MATCH
              </p>
              <h2 className="font-display text-3xl text-slate-900">{winnerLabel}</h2>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">최종 게임 스코어</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {p1Games} : {p2Games}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">통산 최고 스매시</span>
                <span className="font-mono tabular-nums font-bold text-amber-700">
                  {fastestSmashKmh} km/h
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={onRestartMatch}
                className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                리매치하기
              </button>
              <button
                type="button"
                onClick={onReturnToTitle}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm rounded-xl border border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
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

interface TennisTouchControlsProps {
  p1InputRef: React.MutableRefObject<PlayerInputState>;
  playMode: PlayMode;
}

export function TennisTouchControls({ p1InputRef, playMode }: TennisTouchControlsProps) {
  const bind = (key: keyof PlayerInputState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      p1InputRef.current[key] = true;
    },
    onPointerUp: () => {
      p1InputRef.current[key] = false;
    },
    onPointerLeave: () => {
      p1InputRef.current[key] = false;
    },
    onPointerCancel: () => {
      p1InputRef.current[key] = false;
    },
  });

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 select-none">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="왼쪽 이동"
          {...bind('left')}
          className="w-12 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border border-slate-700 text-white flex items-center justify-center cursor-pointer touch-none"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            aria-label="네트 앞으로"
            {...bind('up')}
            className="w-12 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border border-slate-700 text-white flex items-center justify-center cursor-pointer touch-none"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="베이스라인 뒤로"
            {...bind('down')}
            className="w-12 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border border-slate-700 text-white flex items-center justify-center cursor-pointer touch-none"
          >
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          aria-label="오른쪽 이동"
          {...bind('right')}
          className="w-12 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:bg-slate-600 border border-slate-700 text-white flex items-center justify-center cursor-pointer touch-none"
        >
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <p className="hidden md:block text-xs text-slate-400">
        {playMode === 'vs_ai' ? (
          <>
            <span className="font-mono text-slate-200">WASD / 방향키</span> 이동 ·{' '}
            <span className="font-mono text-slate-200">Space</span> 스윙/서브 ·{' '}
            <span className="font-mono text-slate-200">Shift / E</span> 로브 샷
          </>
        ) : (
          <>
            P1: <span className="font-mono text-slate-200">WASD + Space / Q</span> · P2:{' '}
            <span className="font-mono text-slate-200">방향키 + Enter / Shift</span>
          </>
        )}
      </p>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          {...bind('lob')}
          className="px-4 h-12 rounded-xl bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-bold text-xs cursor-pointer touch-none whitespace-nowrap"
        >
          로브 샷
        </button>
        <button
          type="button"
          {...bind('swing')}
          className="px-6 h-12 rounded-xl bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-bold text-sm cursor-pointer touch-none whitespace-nowrap"
        >
          스윙 / 서브
        </button>
      </div>
    </div>
  );
}
