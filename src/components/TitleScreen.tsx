import { useState } from 'react';
import { ASSETS } from '../data/gameData';
import { formatKRW } from '../utils/format';

interface TitleScreenProps {
  hasSavedGame: boolean;
  savedMoney: number;
  savedRankTitle: string;
  fameMedals: number;
  onStartGame: () => void;
  onResetAndStart: () => void;
}

export function TitleScreen({
  hasSavedGame,
  savedMoney,
  savedRankTitle,
  fameMedals,
  onStartGame,
  onResetAndStart,
}: TitleScreenProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <main className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[1080px] bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Visual Showcase */}
        <div className="lg:col-span-6 relative min-h-[320px] lg:min-h-[540px] bg-stone-900 overflow-hidden">
          {!imgFailed ? (
            <img
              src={ASSETS.alleyStage}
              alt="서울 뒷골목 박스 집 배경"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-stone-800 to-stone-950 flex items-center justify-center text-amber-400 font-display text-2xl">
              서울 뒷골목
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
            <div className="text-white space-y-1.5">
              <p className="text-xs font-semibold text-amber-300 tracking-wide">
                방치형 성장 클릭커
              </p>
              <h2 className="font-display text-3xl sm:text-4xl leading-tight text-balance">
                동전 한 닢의 기적
              </h2>
              <p className="text-sm text-stone-200 max-w-sm">
                빈 깡통 하나만 들고 나선 서울 뒷골목. 클릭과 재테크로 전설의 재벌까지 성장해 보세요.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Title & Rules */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold text-amber-700 mb-2">
                서울 골목에서 펜트하우스까지
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-stone-900 tracking-tight text-balance">
                거지 키우기
              </h1>
            </div>

            {hasSavedGame && (
              <div className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl space-y-1">
                <div className="text-xs font-semibold text-stone-500">
                  저장된 진행 기록 · {savedRankTitle}
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-mono tabular-nums text-xl font-bold text-stone-900">
                    {formatKRW(savedMoney)}
                  </span>
                  {fameMedals > 0 && (
                    <span className="text-xs font-semibold text-amber-700 font-mono tabular-nums">
                      명성 훈장 {fameMedals}개
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4 pt-2 border-t border-stone-200">
              <h2 className="text-base font-bold text-stone-900">게임 방법</h2>
              <ol className="space-y-3 text-sm text-stone-700">
                <li className="flex items-start gap-3">
                  <span className="font-mono tabular-nums font-bold text-amber-700 shrink-0">
                    01.
                  </span>
                  <span>
                    <strong className="text-stone-900">구걸 클릭 &amp; 피버 타임:</strong>{' '}
                    캐릭터를 클릭해 동전을 모으고, 빠르게 연타해 수익 3배 피버 타임을 발동하세요.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono tabular-nums font-bold text-amber-700 shrink-0">
                    02.
                  </span>
                  <span>
                    <strong className="text-stone-900">알바 고용 &amp; 부동산 인수:</strong>{' '}
                    길고양이부터 강남 빌딩까지 자산을 늘려 자동으로 돈이 쌓이게 만드세요.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono tabular-nums font-bold text-amber-700 shrink-0">
                    03.
                  </span>
                  <span>
                    <strong className="text-stone-900">돌발 이벤트 &amp; 환생:</strong>{' '}
                    거리에 나타나는 행운 이벤트를 잡고, 1억원 달성 후 환생해 영구 보너스를 얻으세요.
                  </span>
                </li>
              </ol>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-stone-200">
            <button
              type="button"
              onClick={onStartGame}
              className="flex-1 py-3.5 px-6 bg-amber-600 hover:bg-amber-700 active:scale-[0.99] text-white font-bold text-base rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
            >
              {hasSavedGame ? '이어서 하기' : '게임 시작하기'}
            </button>
            {hasSavedGame && (
              <button
                type="button"
                onClick={onResetAndStart}
                className="py-3.5 px-5 bg-[#EFECE4] hover:bg-stone-200 text-stone-800 font-semibold text-sm rounded-xl border border-stone-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                처음부터 새로 하기
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
