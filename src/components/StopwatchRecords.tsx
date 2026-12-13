import { Award, History, Trash2 } from 'lucide-react';
import { evaluateGrade, getModeById } from '../data/stopwatchConfig';
import type { ChallengeModeId, StopwatchSaveData } from '../types/stopwatch';

interface StopwatchRecordsProps {
  selectedModeId: ChallengeModeId;
  saveData: StopwatchSaveData;
  onClearHistory: () => void;
}

const GRADE_ROWS = [
  { tier: 'S+', label: '신의 감각', range: '±0.01초 이내', color: 'text-amber-300' },
  { tier: 'S', label: '절대 시계', range: '±0.05초 이내', color: 'text-emerald-400' },
  { tier: 'A', label: '칼같은 손목', range: '±0.15초 이내', color: 'text-sky-400' },
  { tier: 'B', label: '준수한 리듬', range: '±0.35초 이내', color: 'text-slate-200' },
  { tier: 'C', label: '아슬아슬 세이프', range: '±0.70초 이내', color: 'text-orange-400' },
  { tier: 'D', label: '감각 재조정 필요', range: '0.70초 초과', color: 'text-red-400' },
];

export function StopwatchRecords({
  selectedModeId,
  saveData,
  onClearHistory,
}: StopwatchRecordsProps) {
  const currentModeBest = saveData.bestErrorByMode[selectedModeId];
  const currentMode = getModeById(selectedModeId);

  return (
    <aside className="bg-[#181C24] border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col gap-6">
      {/* Personal Best Summary */}
      <div className="grid grid-cols-3 gap-3 p-4 bg-[#11141B] border border-slate-800 rounded-xl">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold text-slate-400">
            {currentMode.targetSeconds.toFixed(0)}초 최고 오차
          </div>
          <div className="font-mono tabular-nums text-lg font-bold text-amber-400">
            {currentModeBest !== undefined ? `±${currentModeBest.toFixed(2)}s` : '—'}
          </div>
        </div>

        <div className="space-y-1 border-l border-slate-800 pl-3">
          <div className="text-[11px] font-semibold text-slate-400">총 도전</div>
          <div className="font-mono tabular-nums text-lg font-bold text-white">
            {saveData.totalAttempts}회
          </div>
        </div>

        <div className="space-y-1 border-l border-slate-800 pl-3">
          <div className="text-[11px] font-semibold text-slate-400">S급 이상</div>
          <div className="font-mono tabular-nums text-lg font-bold text-emerald-400">
            {saveData.perfectOrSCount}회
          </div>
        </div>
      </div>

      {/* Grade Scale Table */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Award className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <span>오차 범위 등급표</span>
        </div>

        <div className="bg-[#11141B] border border-slate-800 rounded-xl divide-y divide-slate-800/80">
          {GRADE_ROWS.map((row) => (
            <div
              key={row.tier}
              className="px-3.5 py-2.5 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className={`font-mono font-bold w-6 ${row.color}`}>{row.tier}</span>
                <span className="text-slate-200 font-medium">{row.label}</span>
              </div>
              <span className="font-mono tabular-nums text-slate-400">{row.range}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Attempts */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <History className="w-4 h-4 text-slate-400" aria-hidden="true" />
            <span>최근 기록</span>
          </div>

          {saveData.history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>기록 비우기</span>
            </button>
          )}
        </div>

        {saveData.history.length === 0 ? (
          <div className="p-5 bg-[#11141B] border border-slate-800 rounded-xl text-center text-xs text-slate-400">
            아직 도전 기록이 없습니다. 첫 번째 시도를 시작해 보세요.
          </div>
        ) : (
          <div className="bg-[#11141B] border border-slate-800 rounded-xl divide-y divide-slate-800/80">
            {saveData.history.slice(0, 7).map((item) => {
              const g = evaluateGrade(item.absError);
              return (
                <div
                  key={item.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`font-mono font-bold w-6 shrink-0 ${g.textColor}`}>
                      {item.grade}
                    </span>
                    <span className="font-mono tabular-nums text-white font-semibold">
                      {item.stoppedSeconds.toFixed(2)}초
                    </span>
                    <span className="text-slate-500 truncate">
                      목표 {item.targetSeconds.toFixed(0)}초
                      {item.sabotageEnabled ? ' · 방해' : ''}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-300 shrink-0">
                    {item.diffSeconds >= 0 ? '+' : ''}
                    {item.diffSeconds.toFixed(2)}s
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
