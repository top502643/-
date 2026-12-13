import { Timer } from 'lucide-react';
import { CHALLENGE_MODES } from '../data/stopwatchConfig';
import type { ChallengeModeId } from '../types/stopwatch';

interface StopwatchTitleScreenProps {
  selectedModeId: ChallengeModeId;
  onSelectMode: (id: ChallengeModeId) => void;
  sabotageEnabled: boolean;
  onToggleSabotage: () => void;
  bestClassicError?: number;
  totalAttempts: number;
  onStart: () => void;
}

export function StopwatchTitleScreen({
  selectedModeId,
  onSelectMode,
  sabotageEnabled,
  onToggleSabotage,
  bestClassicError,
  totalAttempts,
  onStart,
}: StopwatchTitleScreenProps) {
  return (
    <main className="min-h-screen bg-[#0F1115] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[1040px] bg-[#181C24] border border-slate-800 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Chronometer Hero & Rules */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Timer className="w-4 h-4" aria-hidden="true" />
              <span>순발력 · 체내 시계 테스트</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl text-white tracking-tight text-balance">
              정확히 10.00초 맞추기
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              시작 버튼을 누르면 스톱워치가 돌아가고, 잠시 뒤 숫자가 가려집니다. 머릿속으로 박자를 세어 정확히 목표 시간에 멈추세요.
            </p>
          </div>

          {/* Live Preview Dial */}
          <div className="p-6 bg-[#11141B] border border-slate-800 rounded-xl space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>목표 기록 · 10.00초</span>
              <span>3.00초 후 블라인드 전환</span>
            </div>
            <div className="font-mono tabular-nums text-5xl sm:text-6xl font-bold tracking-tight text-amber-400 text-center py-3">
              10.00
            </div>
            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-800 text-center text-xs">
              <div>
                <div className="text-slate-400">S+ 등급</div>
                <div className="font-mono tabular-nums font-bold text-amber-300 mt-0.5">
                  ±0.01초
                </div>
              </div>
              <div>
                <div className="text-slate-400">S 등급</div>
                <div className="font-mono tabular-nums font-bold text-emerald-400 mt-0.5">
                  ±0.05초
                </div>
              </div>
              <div>
                <div className="text-slate-400">A 등급</div>
                <div className="font-mono tabular-nums font-bold text-sky-400 mt-0.5">
                  ±0.15초
                </div>
              </div>
            </div>
          </div>

          {totalAttempts > 0 && (
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span>누적 도전 {totalAttempts}회</span>
              {bestClassicError !== undefined && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                    10초 모드 최고 오차 ±{bestClassicError.toFixed(2)}초
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right: Mode Selection & Start */}
        <div className="lg:col-span-5 bg-[#11141B] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold text-white">목표 시간 선택</h2>
              <div className="space-y-2">
                {CHALLENGE_MODES.map((mode) => {
                  const isActive = selectedModeId === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onSelectMode(mode.id)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#1F2532] border-amber-500 text-white'
                          : 'bg-[#161A23] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{mode.label}</span>
                        <span className="font-mono tabular-nums text-xs text-amber-400">
                          {mode.blindAfterSeconds.toFixed(1)}초 후 가림
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{mode.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-white">방해 공작 모드</div>
                <div className="text-xs text-slate-400">
                  블라인드 중 화면 흔들림 &amp; 거짓 시간 알림
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={sabotageEnabled}
                onClick={onToggleSabotage}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sabotageEnabled
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}
              >
                {sabotageEnabled ? '켜짐' : '꺼짐'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="w-full py-4 px-6 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-bold text-base rounded-xl transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#11141B]"
          >
            도전 시작하기
          </button>
        </div>
      </div>
    </main>
  );
}
