import { Download } from 'lucide-react';
import { useState } from 'react';
import {
  AI_DIFFICULTIES,
  COURT_SURFACES,
  TENNIS_HERO_IMAGE,
} from '../data/tennisConfig';
import { downloadTennisSourceZip } from '../utils/downloadSource';
import type {
  AiDifficulty,
  CourtSurfaceId,
  MatchGamesTarget,
  PlayMode,
  TennisCareerStats,
  TennisMatchSettings,
} from '../types/tennis';

interface TennisTitleScreenProps {
  settings: TennisMatchSettings;
  career: TennisCareerStats;
  onChangeSettings: (next: TennisMatchSettings) => void;
  onStartMatch: () => void;
}

const SURFACE_IDS: CourtSurfaceId[] = ['hard', 'clay', 'grass'];
const DIFFICULTY_IDS: AiDifficulty[] = ['rookie', 'pro', 'master'];
const GAME_TARGETS: MatchGamesTarget[] = [3, 5];

export function TennisTitleScreen({
  settings,
  career,
  onChangeSettings,
  onStartMatch,
}: TennisTitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const update = (patch: Partial<TennisMatchSettings>) => {
    onChangeSettings({ ...settings, ...patch });
  };

  const setPlayMode = (playMode: PlayMode) => update({ playMode });

  return (
    <main className="min-h-screen bg-[#0B1120] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[1140px] bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Stadium Artwork & Career */}
        <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[580px] bg-slate-900 overflow-hidden">
          {!imgFailed ? (
            <img
              src={TENNIS_HERO_IMAGE}
              alt="그랜드 슬램 테니스 스타디움 코트"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-800 to-slate-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 text-white space-y-3">
            <p className="text-xs font-semibold text-amber-300 tracking-wide">
              그랜드 슬램 아케이드 테니스
            </p>
            <h2 className="font-display text-3xl sm:text-4xl leading-tight text-balance">
              코트 위의 승부사
            </h2>
            <p className="text-sm text-slate-200 max-w-md">
              스위트 스팟 파워 스매시와 로브 샷을 구사하며 3대 코트에서 챔피언 트로피에 도전하세요.
            </p>

            {career.matchesPlayed > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-200">
                <span>
                  통산 {career.matchesPlayed}전 {career.matchesWon}승
                </span>
                <span aria-hidden="true">·</span>
                <span>최고 강속구 {career.fastestSmashKmh} km/h</span>
                <span aria-hidden="true">·</span>
                <span>최장 랠리 {career.longestRally}회</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Match Configuration */}
        <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between gap-6 bg-white text-slate-900">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-blue-700 mb-1">
                1인 vs AI · 2인 로컬 대전
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-slate-900 tracking-tight text-balance">
                그랜드 슬램 테니스
              </h1>
            </div>

            {/* Play Mode */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">대전 방식</div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlayMode('vs_ai')}
                  className={`py-2.5 px-4 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    settings.playMode === 'vs_ai'
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  1P vs AI 대결
                </button>
                <button
                  type="button"
                  onClick={() => setPlayMode('local_2p')}
                  className={`py-2.5 px-4 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                    settings.playMode === 'local_2p'
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                  }`}
                >
                  2P 로컬 대전
                </button>
              </div>
            </div>

            {/* Court Surface */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700">코트 표면 선택</div>
              <div className="grid grid-cols-3 gap-2.5">
                {SURFACE_IDS.map((sid) => {
                  const s = COURT_SURFACES[sid];
                  const active = settings.surface === sid;
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => update({ surface: sid })}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-400'
                      }`}
                    >
                      <div className="text-xs font-bold">{s.name}</div>
                      <div
                        className={`text-[11px] mt-0.5 leading-snug ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {s.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI Difficulty & Match Length */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {settings.playMode === 'vs_ai' && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-700">AI 난이도</div>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                    {DIFFICULTY_IDS.map((did) => (
                      <button
                        key={did}
                        type="button"
                        onClick={() => update({ difficulty: did })}
                        className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          settings.difficulty === did
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {AI_DIFFICULTIES[did].label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700">승리 조건</div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {GAME_TARGETS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => update({ gamesToWin: g })}
                      className={`flex-1 py-1.5 px-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        settings.gamesToWin === g
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {g}게임 선승
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Controls Summary */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1">
              {settings.playMode === 'vs_ai' ? (
                <>
                  <div>
                    <strong className="text-slate-900">이동:</strong>{' '}
                    <span className="font-mono">WASD</span> 또는{' '}
                    <span className="font-mono">방향키</span> · 정확한 타이밍에 맞추면{' '}
                    <strong className="text-amber-700">파워 스매시!</strong>
                  </div>
                  <div>
                    <strong className="text-slate-900">스트로크 / 서브:</strong>{' '}
                    <span className="font-mono">Space</span> ·{' '}
                    <strong className="text-slate-900">로브 샷:</strong>{' '}
                    <span className="font-mono">Shift / E</span>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <strong className="text-red-700">P1 (아래):</strong>{' '}
                    <span className="font-mono">WASD</span> 이동 ·{' '}
                    <span className="font-mono">Space</span> 샷 ·{' '}
                    <span className="font-mono">Q</span> 로브
                  </div>
                  <div>
                    <strong className="text-sky-700">P2 (위):</strong>{' '}
                    <span className="font-mono">방향키</span> 이동 ·{' '}
                    <span className="font-mono">Enter</span> 샷 ·{' '}
                    <span className="font-mono">Shift</span> 로브
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={onStartMatch}
              className="flex-1 py-4 px-6 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-base rounded-xl transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            >
              경기 시작하기
            </button>

            <button
              type="button"
              onClick={() => {
                void downloadTennisSourceZip();
              }}
              className="inline-flex items-center justify-center gap-2 py-4 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm rounded-xl border border-slate-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>소스코드 ZIP</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
