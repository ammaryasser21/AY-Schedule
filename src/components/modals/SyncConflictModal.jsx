import ModalDialog from '../ui/ModalDialog';
import Icon from '../ui/Icon';

function formatTimestamp(iso) {
  if (!iso) return 'غير محدد';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'غير محدد';
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
  } catch {
    return d.toLocaleString();
  }
}

export default function SyncConflictModal({
  conflict,
  isResolving,
  onUseCloud,
  onUploadLocal,
  onMerge,
  onClose,
}) {
  if (!conflict) return null;

  const localTasks = conflict.localState?.tasks?.length || 0;
  const localNotes = conflict.localState?.weeklyNotes?.length || 0;
  const cloudTasks = conflict.cloudState?.tasks?.length || 0;
  const cloudNotes = conflict.cloudState?.weeklyNotes?.length || 0;

  return (
    <ModalDialog labelledBy="sync-conflict-title" onClose={onClose}>
      <div className="w-full sm:max-w-md bg-[#10100E] border-t sm:border border-[#262623] max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623] shrink-0">
          <div>
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#FF4F00] uppercase block">
              [ SYNC // CONFLICT ]
            </span>
            <h2 id="sync-conflict-title" className="text-base font-black text-[#F4F3EF]">
              تعارض بين البيانات المحلية والسحابية
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isResolving}
            className="w-11 h-11 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer disabled:opacity-50"
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          <p className="text-xs sm:text-sm text-[#F4F3EF] leading-relaxed">
            توجد بيانات مختلفة على هذا الجهاز وعلى حسابك السحابي. اختر النسخة التي تريد اعتمادها قبل الاستبدال:
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-[#0A0A09] border border-[#262623] p-3 space-y-1.5">
              <span dir="ltr" className="font-mono-ay text-xs text-[#8E8D86] block">
                LOCAL
              </span>
              <div className="text-sm font-black text-[#F4F3EF]">هذا الجهاز</div>
              <div className="text-xs text-[#8E8D86]">
                {localTasks} مهمة · {localNotes} ملاحظة
              </div>
              <div className="text-xs text-[#8E8D86] pt-1 border-t border-[#262623]">
                آخر تعديل: {formatTimestamp(conflict.localUpdatedAt)}
              </div>
            </div>

            <div className="bg-[#0A0A09] border border-[#FF4F00] p-3 space-y-1.5">
              <span dir="ltr" className="font-mono-ay text-xs text-[#FF4F00] block">
                CLOUD
              </span>
              <div className="text-sm font-black text-[#F4F3EF]">بيانات السحابة</div>
              <div className="text-xs text-[#8E8D86]">
                {cloudTasks} مهمة · {cloudNotes} ملاحظة
              </div>
              <div className="text-xs text-[#8E8D86] pt-1 border-t border-[#262623]">
                آخر تحديث: {formatTimestamp(conflict.cloudUpdatedAt)}
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={onUseCloud}
              disabled={isResolving}
              className="w-full min-h-[44px] py-3 px-4 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Icon name="download" size={15} />
              <span>استخدم بيانات السحابة</span>
            </button>

            <button
              type="button"
              onClick={onUploadLocal}
              disabled={isResolving}
              className="w-full min-h-[44px] py-3 px-4 bg-[#F4F3EF] hover:bg-[#E2E1DC] text-[#0A0A09] font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Icon name="upload" size={15} />
              <span>ارفع بياناتك الحالية</span>
            </button>

            <button
              type="button"
              onClick={onMerge}
              disabled={isResolving}
              className="w-full min-h-[44px] py-3 px-4 bg-[#0A0A09] border border-[#262623] hover:border-[#FF4F00] text-[#F4F3EF] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Icon name="sync" size={15} />
              <span>دمج البيانات (الأحدث أولاً)</span>
            </button>
          </div>

          <p className="text-xs text-[#8E8D86] leading-relaxed">
            لن يتم استبدال أي بيانات دون اختيارك. إغلاق النافذة يُبقي بياناتك المحلية كما هي.
          </p>
        </div>
      </div>
    </ModalDialog>
  );
}
