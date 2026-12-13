import { ASSETS } from '../data/gameData';
import { formatDuration, formatKRW } from '../utils/format';

interface OfflineModalProps {
  elapsedSeconds: number;
  earnedMoney: number;
  onClaim: () => void;
}

export function OfflineEarningsModal({
  elapsedSeconds,
  earnedMoney,
  onClaim,
}: OfflineModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-modal-title"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center gap-4">
          <img
            src={ASSETS.coinPouch}
            alt="황금 동전 주머니"
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-xl object-cover border border-stone-200 shrink-0"
          />
          <div>
            <p className="text-xs font-semibold text-amber-700">오프라인 자동 수익</p>
            <h3 id="offline-modal-title" className="font-display text-2xl text-stone-900">
              부재중 알바 정산 완료
            </h3>
          </div>
        </div>

        <div className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl space-y-1.5">
          <div className="text-xs text-stone-600">
            자리를 비운 {formatDuration(elapsedSeconds)} 동안 알바들이 열심히 일했습니다.
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold text-amber-700">
            +{formatKRW(earnedMoney)}
          </div>
        </div>

        <button
          type="button"
          onClick={onClaim}
          className="w-full py-3 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
        >
          수익 수령하기
        </button>
      </div>
    </div>
  );
}

interface ConfirmModalProps {
  title: string;
  description: string;
  highlightText?: string;
  confirmLabel: string;
  confirmTone?: 'amber' | 'red';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  title,
  description,
  highlightText,
  confirmLabel,
  confirmTone = 'amber',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="space-y-2">
          <h3 id="confirm-modal-title" className="font-display text-2xl text-stone-900">
            {title}
          </h3>
          <p className="text-sm text-stone-600 leading-relaxed">{description}</p>
        </div>

        {highlightText && (
          <div className="p-4 bg-[#F6F4EF] border border-stone-200 rounded-xl font-mono tabular-nums text-sm font-bold text-stone-900">
            {highlightText}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 bg-[#EFECE4] hover:bg-stone-200 text-stone-800 font-semibold text-sm rounded-xl border border-stone-300 transition-colors cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-2.5 px-4 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer ${
              confirmTone === 'red'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
