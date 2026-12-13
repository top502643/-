import type { ShopTab } from '../types/game';

interface TopBarProps {
  activeTab: ShopTab;
  onSelectTab: (tab: ShopTab) => void;
  onReturnToTitle: () => void;
}

const NAV_ITEMS: { id: ShopTab; label: string }[] = [
  { id: 'skills', label: '구걸 스킬' },
  { id: 'companions', label: '알바 고용' },
  { id: 'properties', label: '부동산' },
  { id: 'empire', label: '업적 및 환생' },
];

export function TopBar({ activeTab, onSelectTab, onReturnToTitle }: TopBarProps) {
  return (
    <header className="w-full bg-white border-b border-stone-200">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <span className="font-display text-2xl tracking-tight text-stone-900 whitespace-nowrap shrink-0">
          거지 키우기
        </span>

        <nav
          aria-label="게임 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-semibold text-stone-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded-xs ${
                  isActive
                    ? 'border-amber-600 text-stone-900'
                    : 'border-transparent hover:text-stone-900 hover:border-stone-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onReturnToTitle}
            className="px-4 py-2 text-sm font-semibold text-stone-800 bg-[#EFECE4] hover:bg-stone-200 border border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            타이틀 메뉴
          </button>
        </div>
      </div>
    </header>
  );
}
