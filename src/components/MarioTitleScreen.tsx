import { useState } from 'react';
import { STAGES, TITLE_HERO_IMAGE } from '../data/marioLevels';

interface MarioTitleScreenProps {
  selectedStageIdx: number;
  onSelectStage: (idx: number) => void;
  highScore: number;
  onStartGame: () => void;
}

export function MarioTitleScreen({
  selectedStageIdx,
  onSelectStage,
  highScore,
  onStartGame,
}: MarioTitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <main className="min-h-screen bg-[#111827] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[1120px] bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Hero Game Scene */}
        <div className="lg:col-span-6 relative min-h-[300px] lg:min-h-[560px] bg-sky-700 overflow-hidden">
          {!imgFailed ? (
            <img
              src={TITLE_HERO_IMAGE}
              alt="버섯 왕국 초원 스테이지 배경"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-sky-500 to-emerald-600" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <p className="text-xs font-semibold text-amber-300 tracking-wide">
              2D 사이드 스크롤 액션 플랫포머
            </p>
            <h2 className="font-display text-3xl sm:text-4xl leading-tight text-balance">
              버섯 왕국 대모험
            </h2>
            <p className="text-sm text-stone-200 max-w-md">
              물음표 블록을 두드려 슈퍼 버섯과 파이어 플라워를 얻고, 적을 밟아 깃발 성까지 달려가세요.
            </p>
          </div>
        </div>

        {/* Right: Stage Select, Controls & Start */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6 bg-white">
          <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-red-600 mb-1">
                  클래식 아케이드 에디션
                </p>
                <h1 className="font-display text-4xl sm:text-5xl text-stone-900 tracking-tight text-balance">
                  슈퍼 마리오 어드벤처
                </h1>
              </div>
              {highScore > 0 && (
                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold text-stone-500">최고 점수</div>
                  <div className="font-mono tabular-nums text-lg font-bold text-amber-700">
                    {highScore.toLocaleString('ko-KR')}
                  </div>
                </div>
              )}
            </div>

            {/* Stage Selector */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-stone-700">스테이지 선택</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {STAGES.map((stage, idx) => {
                  const isActive = selectedStageIdx === idx;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => onSelectStage(idx)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-amber-50 border-amber-600 text-stone-900'
                          : 'bg-[#F6F4EF] border-stone-200 text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      <div className="font-mono tabular-nums text-xs font-bold text-amber-700">
                        WORLD {stage.worldLabel}
                      </div>
                      <div className="text-xs font-bold text-stone-900 mt-0.5 truncate">
                        {stage.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Controls Guide */}
            <div className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl space-y-2.5">
              <div className="text-xs font-bold text-stone-900">조작 방법</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700">
                <div>
                  <span className="font-mono font-bold text-stone-900">← → / A D</span> · 좌우 이동
                </div>
                <div>
                  <span className="font-mono font-bold text-stone-900">Space / ↑ / W</span> · 점프
                </div>
                <div>
                  <span className="font-mono font-bold text-stone-900">Z / Shift</span> · 파이어볼 발사
                </div>
                <div>
                  <span className="font-mono font-bold text-stone-900">P / Esc</span> · 일시 정지
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartGame}
            className="w-full py-4 px-6 bg-red-600 hover:bg-red-700 active:scale-[0.99] text-white font-bold text-base rounded-xl transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
          >
            게임 시작하기 ({STAGES[selectedStageIdx].worldLabel} · {STAGES[selectedStageIdx].name})
          </button>
        </div>
      </div>
    </main>
  );
}
