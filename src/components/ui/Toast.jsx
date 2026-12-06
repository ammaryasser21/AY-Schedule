import { BRAND } from '../../constants/brand';

export default function Toast({ toast }) {
  const hasAction = Boolean(toast?.action);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 right-4 sm:right-auto sm:min-w-[280px] sm:max-w-md z-50 pointer-events-none"
    >
      {toast && (
        <div
          key={toast.id}
          className={`pointer-events-auto border text-xs font-bold flex items-center justify-between gap-3 ${
            hasAction ? 'pr-3.5 pl-1.5 py-1.5' : 'px-4 py-3'
          } ${
            toast.kind === 'err'
              ? 'bg-[#0A0A09] border-[#FF4F00] text-[#F4F3EF]'
              : hasAction
              ? 'bg-[#10100E] border-[#FF4F00] text-[#F4F3EF]'
              : 'bg-[#F4F3EF] border-[#F4F3EF] text-[#0A0A09]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="inline-block w-2 h-2 shrink-0"
              style={{
                backgroundColor:
                  toast.kind === 'err' || hasAction ? BRAND.orange : BRAND.bg,
              }}
            />
            <span className="break-words min-w-0">{toast.text}</span>
          </div>

          {hasAction && (
            <button
              type="button"
              onClick={toast.action.onClick}
              className="min-h-[44px] px-3.5 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] text-xs font-black shrink-0 transition-colors cursor-pointer"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
