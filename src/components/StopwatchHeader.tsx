import { CHALLENGE_MODES } from '../data/stopwatchConfig';
import type { ChallengeModeId } from '../types/stopwatch';

interface StopwatchHeaderProps {
  selectedModeId: ChallengeModeId;
  onSelectMode: (id: ChallengeModeId) => void;
  onReturnToTitle: () => void;
}

export function StopwatchHeader({
  selectedModeId,
  onSelectMode,
  onReturnToTitle,
}: StopwatchHeaderProps) {
  return (
    <header className="w-full bg-[#181C24] border-b border-slate-800">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <span className="font-display text-2xl tracking-tight text-white whitespace-nowrap shrink-0">
          스톱워치 챌린지
        </span>

        <nav
          aria-label="챌린지 모드 선택"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-400"
        >
          {CHALLENGE_MODES.map((mode) => {
            const isActive = selectedModeId === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onSelectMode(mode.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-amber-400 text-white'
                    : 'border-transparent hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onReturnToTitle}
          className="px-4 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          타이틀 메뉴
        </button>
      </div>
    </header>
  );
}
