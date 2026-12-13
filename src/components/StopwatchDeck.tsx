import { EyeOff, Play, RotateCcw, Square, Volume2, VolumeX, Zap } from 'lucide-react';
import { CHALLENGE_MODES, evaluateGrade } from '../data/stopwatchConfig';
import type { AttemptRecord, ChallengeMode, ChallengeModeId, TimerPhase } from '../types/stopwatch';

interface StopwatchDeckProps {
  mode: ChallengeMode;
  phase: TimerPhase;
  elapsedSeconds: number;
  isBlind: boolean;
  sabotageEnabled: boolean;
  isShaking: boolean;
  fakeDistraction: string | null;
  lastRecord: AttemptRecord | null;
  muted: boolean;
  onSelectMode: (id: ChallengeModeId) => void;
  onToggleSabotage: () => void;
  onToggleMute: () => void;
  onStart: () => void;
  onStop: () => void;
  onResetReady: () => void;
}

export function StopwatchDeck({
  mode,
  phase,
  elapsedSeconds,
  isBlind,
  sabotageEnabled,
  isShaking,
  fakeDistraction,
  lastRecord,
  muted,
  onSelectMode,
  onToggleSabotage,
  onToggleMute,
  onStart,
  onStop,
  onResetReady,
}: StopwatchDeckProps) {
  const grade = lastRecord ? evaluateGrade(lastRecord.absError) : null;

  // Map diff (-1.0s to +1.0s) onto precision ruler (0% to 100%, center = 50%)
  const markerPercent = lastRecord
    ? Math.max(4, Math.min(96, 50 + (lastRecord.diffSeconds / 1.0) * 46))
    : 50;

  return (
    <section
      className={`bg-[#181C24] border border-slate-800 rounded-2xl p-5 sm:p-7 flex flex-col gap-6 transition-transform ${
        isShaking ? 'animate-sabotage-shake' : ''
      }`}
    >
      {/* Top Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <span className="text-white">{mode.label}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-amber-400">
            {mode.blindAfterSeconds.toFixed(1)}초 후 가림
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSabotage}
            disabled={phase === 'RUNNING'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              sabotageEnabled
                ? 'bg-red-950/70 border-red-700 text-red-200'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>방해 공작 {sabotageEnabled ? '켜짐' : '꺼짐'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? '효과음 켜기' : '음소거'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{muted ? '음소거' : '효과음'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Mode Switcher */}
      <div className="flex md:hidden items-center gap-1 p-1 bg-[#11141B] rounded-xl border border-slate-800">
        {CHALLENGE_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            disabled={phase === 'RUNNING'}
            onClick={() => onSelectMode(m.id)}
            className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
              mode.id === m.id ? 'bg-slate-800 text-white' : 'text-slate-400'
            }`}
          >
            {m.targetSeconds.toFixed(0)}초
          </button>
        ))}
      </div>

      {/* Main Chronometer Display */}
      <div className="relative bg-[#11141B] border border-slate-800 rounded-2xl p-6 sm:p-10 flex flex-col items-center justify-center min-h-[270px] overflow-hidden">
        <div className="w-full flex items-center justify-between text-xs font-semibold text-slate-400 mb-4">
          <span className="font-mono tabular-nums">
            목표 {mode.targetSeconds.toFixed(2)}초
          </span>
          <span>
            {phase === 'READY' && '대기 중'}
            {phase === 'RUNNING' && !isBlind && '초기 카운트 공개 중'}
            {phase === 'RUNNING' && isBlind && '블라인드 진행 중'}
            {phase === 'RESULT' && '측정 완료'}
          </span>
        </div>

        {/* Center Readout */}
        {phase === 'RUNNING' && isBlind ? (
          <div className="py-4 flex flex-col items-center gap-3 text-center">
            <div className="flex items-center gap-3 text-slate-500">
              <EyeOff className="w-7 h-7 text-amber-500" aria-hidden="true" />
              <span className="font-mono tabular-nums text-5xl sm:text-7xl font-bold tracking-tight text-slate-500">
                ??.??
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-300 min-h-[20px]">
              {fakeDistraction ?? '속으로 박자를 세어 정확한 순간에 멈추세요!'}
            </p>
          </div>
        ) : (
          <div className="py-4 flex flex-col items-center gap-2 text-center">
            <div
              className={`font-mono tabular-nums text-6xl sm:text-7xl font-bold tracking-tight ${
                phase === 'RESULT' && grade
                  ? grade.textColor
                  : phase === 'RUNNING'
                    ? 'text-amber-400'
                    : 'text-white'
              }`}
            >
              {phase === 'RESULT' && lastRecord
                ? lastRecord.stoppedSeconds.toFixed(2)
                : elapsedSeconds.toFixed(2)}
            </div>

            {phase === 'RESULT' && lastRecord && grade ? (
              <div className="space-y-1">
                <div className="font-mono tabular-nums text-sm font-bold text-slate-200">
                  오차 {lastRecord.diffSeconds >= 0 ? '+' : ''}
                  {lastRecord.diffSeconds.toFixed(2)}초 · 등급 {grade.tier} ({grade.title})
                </div>
                <p className="text-xs text-slate-400">{grade.comment}</p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-400">{mode.description}</p>
            )}
          </div>
        )}

        {/* Visible Progress Bar up to Blind Threshold during early phase */}
        {phase === 'RUNNING' && !isBlind && (
          <div className="w-full max-w-md mt-4 space-y-1.5">
            <div className="flex justify-between font-mono tabular-nums text-[11px] text-slate-400">
              <span>숫자 가림까지</span>
              <span>
                {Math.max(0, mode.blindAfterSeconds - elapsedSeconds).toFixed(2)}초
              </span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-none"
                style={{
                  width: `${Math.min(100, (elapsedSeconds / mode.blindAfterSeconds) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Precision Ruler on Result */}
        {phase === 'RESULT' && lastRecord && grade && (
          <div className="w-full max-w-md mt-6 pt-5 border-t border-slate-800 space-y-2">
            <div className="flex justify-between font-mono tabular-nums text-[11px] text-slate-400">
              <span>-1.00초 (빠름)</span>
              <span className="text-emerald-400 font-bold">
                정확 ({mode.targetSeconds.toFixed(2)}초)
              </span>
              <span>+1.00초 (느림)</span>
            </div>
            <div className="relative w-full h-3 bg-slate-800 rounded-full overflow-hidden">
              {/* S-rank zone (±0.05s around center) */}
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/35"
                style={{ left: '47.7%', width: '4.6%' }}
              />
              {/* Center target line */}
              <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-emerald-400 -translate-x-1/2" />
              {/* Player hit marker */}
              <div
                className={`absolute top-0 bottom-0 w-2 -translate-x-1/2 rounded-xs ${grade.barColor}`}
                style={{ left: `${markerPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Primary Action Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {phase === 'READY' && (
          <button
            type="button"
            onClick={onStart}
            className="flex-1 py-4 px-6 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-bold text-base rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <Play className="w-5 h-5" aria-hidden="true" />
            <span>초시계 시작 (Space)</span>
          </button>
        )}

        {phase === 'RUNNING' && (
          <button
            type="button"
            onClick={onStop}
            className="flex-1 py-4 px-6 bg-red-600 hover:bg-red-500 active:scale-[0.99] text-white font-bold text-base rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <Square className="w-5 h-5" aria-hidden="true" />
            <span>지금 멈추기! (Space)</span>
          </button>
        )}

        {phase === 'RESULT' && (
          <>
            <button
              type="button"
              onClick={onStart}
              className="flex-1 py-4 px-6 bg-amber-500 hover:bg-amber-400 active:scale-[0.99] text-slate-950 font-bold text-base rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>바로 다시 도전 (Space)</span>
            </button>
            <button
              type="button"
              onClick={onResetReady}
              className="py-4 px-5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm rounded-xl border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              대기 화면
            </button>
          </>
        )}
      </div>
    </section>
  );
}
