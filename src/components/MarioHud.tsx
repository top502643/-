import { Music, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { GameScreenState, HudSnapshot } from '../types/mario';

interface MarioHudProps {
  hud: HudSnapshot;
  highScore: number;
  screenState: GameScreenState;
  muted: boolean;
  bgmEnabled: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onToggleBgm: () => void;
  onRestartStage: () => void;
  onReturnToTitle: () => void;
}

function getPowerLabel(power: HudSnapshot['power'], starActive: boolean): string {
  if (starActive) return '무적 스타';
  if (power === 'fire') return '파이어 마리오';
  if (power === 'big') return '슈퍼 마리오';
  return '꼬마 마리오';
}

export function MarioHud({
  hud,
  highScore,
  screenState,
  muted,
  bgmEnabled,
  onTogglePause,
  onToggleMute,
  onToggleBgm,
  onRestartStage,
  onReturnToTitle,
}: MarioHudProps) {
  return (
    <div className="space-y-3">
      {/* Strict 3-Zone Top Bar */}
      <header className="w-full bg-[#1E293B] border-b border-slate-700 text-white">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <span className="font-display text-xl sm:text-2xl tracking-tight text-white whitespace-nowrap shrink-0">
            슈퍼 마리오 어드벤처
          </span>

          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <span className="whitespace-nowrap shrink-0">
              WORLD {hud.worldLabel} · {hud.stageName}
            </span>
            <span className="whitespace-nowrap shrink-0 text-amber-300">
              {getPowerLabel(hud.power, hud.starActive)}
            </span>
          </div>

          <button
            type="button"
            onClick={onReturnToTitle}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-100 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            타이틀 메뉴
          </button>
        </div>
      </header>

      {/* Clean Game HUD Meter Row */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        <div className="bg-[#1E293B] border border-slate-700 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-white">
          <div className="flex flex-wrap items-center gap-5 sm:gap-8">
            <div>
              <div className="text-[11px] font-semibold text-slate-400">SCORE</div>
              <div className="font-mono tabular-nums text-lg font-bold text-white">
                {String(hud.score).padStart(6, '0')}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-400">COINS</div>
              <div className="font-mono tabular-nums text-lg font-bold text-amber-400">
                x{String(hud.coins).padStart(2, '0')}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-400">LIVES</div>
              <div className="font-mono tabular-nums text-lg font-bold text-emerald-400">
                ♥ {hud.lives}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-400">TIME</div>
              <div
                className={`font-mono tabular-nums text-lg font-bold ${
                  hud.timeLeft <= 40 ? 'text-red-400' : 'text-white'
                }`}
              >
                {hud.timeLeft}
              </div>
            </div>

            <div className="hidden sm:block">
              <div className="text-[11px] font-semibold text-slate-400">BEST</div>
              <div className="font-mono tabular-nums text-lg font-bold text-slate-300">
                {String(Math.max(highScore, hud.score)).padStart(6, '0')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleBgm}
              aria-label={bgmEnabled ? '배경음악 끄기' : '배경음악 켜기'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                bgmEnabled && !muted
                  ? 'bg-slate-700 border-slate-600 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Music className="w-3.5 h-3.5" aria-hidden="true" />
              <span>BGM</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? '소리 켜기' : '음소거'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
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
              onClick={onRestartStage}
              aria-label="현재 스테이지 재시작"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>재시작</span>
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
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
