import { Download, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AI_DIFFICULTIES, COURT_SURFACES, formatTennisPoints } from '../data/tennisConfig';
import { downloadTennisSourceZip } from '../utils/downloadSource';
import type {
  TennisMatchSettings,
  TennisScoreSnapshot,
  TennisScreenState,
} from '../types/tennis';

interface TennisScoreboardProps {
  settings: TennisMatchSettings;
  score: TennisScoreSnapshot;
  screenState: TennisScreenState;
  muted: boolean;
  onToggleMute: () => void;
  onTogglePause: () => void;
  onRestartMatch: () => void;
  onReturnToTitle: () => void;
}

export function TennisScoreboard({
  settings,
  score,
  screenState,
  muted,
  onToggleMute,
  onTogglePause,
  onRestartMatch,
  onReturnToTitle,
}: TennisScoreboardProps) {
  const [p1PtLabel, p2PtLabel] = formatTennisPoints(score.p1Points, score.p2Points);
  const surface = COURT_SURFACES[settings.surface];
  const opponentLabel =
    settings.playMode === 'vs_ai'
      ? `AI (${AI_DIFFICULTIES[settings.difficulty].label})`
      : 'PLAYER 2';

  return (
    <div className="space-y-3">
      {/* Strict 3-Zone Top Bar */}
      <header className="w-full bg-[#0F172A] border-b border-slate-800 text-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <span className="font-display text-xl sm:text-2xl tracking-tight text-white whitespace-nowrap shrink-0">
            그랜드 슬램 테니스
          </span>

          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <span className="whitespace-nowrap shrink-0">{surface.name}</span>
            <span className="whitespace-nowrap shrink-0 text-amber-300">
              {settings.gamesToWin}게임 선승 매치
            </span>
          </div>

          <button
            type="button"
            onClick={onReturnToTitle}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            타이틀 메뉴
          </button>
        </div>
      </header>

      {/* Stadium Scoreboard Strip */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        <div className="bg-[#111827] border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-white">
          <div className="flex flex-wrap items-center gap-6 sm:gap-8">
            {/* Match Score Table */}
            <div className="flex items-center gap-5">
              <div className="space-y-0.5">
                <div className="text-[11px] font-semibold text-red-400">
                  PLAYER 1 {score.server === 1 ? '· SERVE' : ''}
                </div>
                <div className="flex items-baseline gap-3 font-mono tabular-nums">
                  <span className="text-xl font-bold text-white">
                    {score.p1Games}게임
                  </span>
                  <span className="text-lg font-bold text-amber-400">{p1PtLabel}</span>
                </div>
              </div>

              <div className="text-slate-600 font-bold text-sm">VS</div>

              <div className="space-y-0.5">
                <div className="text-[11px] font-semibold text-sky-400">
                  {opponentLabel} {score.server === 2 ? '· SERVE' : ''}
                </div>
                <div className="flex items-baseline gap-3 font-mono tabular-nums">
                  <span className="text-xl font-bold text-white">
                    {score.p2Games}게임
                  </span>
                  <span className="text-lg font-bold text-amber-400">{p2PtLabel}</span>
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-5 border-l border-slate-800 pl-5">
              <div>
                <div className="text-[11px] font-semibold text-slate-400">RALLY</div>
                <div className="font-mono tabular-nums text-base font-bold text-emerald-400">
                  {score.rallyCount}회
                </div>
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-400">SHOT SPEED</div>
                <div className="font-mono tabular-nums text-base font-bold text-white">
                  {score.lastShotKmh > 0 ? `${score.lastShotKmh} km/h` : '—'}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                void downloadTennisSourceZip();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>소스코드</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? '효과음 켜기' : '음소거'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{muted ? '음소거' : '사운드'}</span>
            </button>

            <button
              type="button"
              onClick={onRestartMatch}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>재경기</span>
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {screenState === 'PAUSED' ? (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>재개</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>일시정지</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
