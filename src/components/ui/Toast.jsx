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
          className={`pointer-events-auto border border-[#262623] border-r-[3px] border-r-[#FF4F00] bg-[#10100E] text-[#F4F3EF] text-xs font-bold flex items-center justify-between gap-3 ${
            hasAction ? 'pr-3.5 pl-1.5 py-1.5' : 'px-4 py-3'
          } ${toast.kind === 'err' ? 'border-[#FF4F00] bg-[#0A0A09]' : ''}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="inline-block w-2 h-2 shrink-0"
              style={{ backgroundColor: BRAND.orange }}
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
