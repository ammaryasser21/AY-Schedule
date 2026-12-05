import ModalDialog from '../ui/ModalDialog';
import Icon from '../ui/Icon';

export default function ImportConfirmModal({
  taskCount,
  onExportFirst,
  onConfirm,
  onClose,
}) {
  return (
    <ModalDialog labelledBy="import-confirm-title" onClose={onClose}>
      <div className="w-full sm:max-w-md bg-[#10100E] border-t sm:border border-[#262623] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623]">
          <div>
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#FF4F00] uppercase block">
              [ IMPORT // CONFIRMATION ]
            </span>
            <h2 id="import-confirm-title" className="text-base font-black text-[#F4F3EF]">
              تأكيد استيراد النسخة الاحتياطية
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer"
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <p className="text-xs sm:text-sm text-[#F4F3EF] leading-relaxed">
            سيؤدي هذا الاستيراد إلى استبدال جميع مهامك الحالية بـ{' '}
            <span className="font-bold text-[#FF4F00]">{taskCount}</span> مهمة من الملف المختار. هل تريد المتابعة؟
          </p>

          <button
            type="button"
            onClick={onExportFirst}
            className="w-full min-h-[44px] py-2.5 px-3 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Icon name="download" size={14} />
            <span>تصدير نسخة احتياطية من جدولك الحالي أولاً</span>
          </button>
        </div>

        <div className="p-4 sm:px-5 border-t border-[#262623] bg-[#0A0A09] grid grid-cols-2 gap-2 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs cursor-pointer"
          >
            تأكيد الاستبدال
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] py-3 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] font-bold text-xs cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}