import ModalDialog from '../ui/ModalDialog';
import Icon from '../ui/Icon';
import { BRAND } from '../../constants/brand';

export default function RemindersModal({
  notifPerm,
  onRequestNotif,
  onTestNotif,
  installPrompt,
  onInstallApp,
  onClose,
}) {
  const { canInstallNatively, isStandalone, isIOS } = installPrompt;

  const statusText =
    notifPerm === 'granted'
      ? 'مفعّلة'
      : notifPerm === 'denied'
      ? 'محظورة من المتصفح'
      : notifPerm === 'unsupported'
      ? 'غير مدعومة في هذا المتصفح'
      : 'غير مفعّلة';

  const statusColor =
    notifPerm === 'granted'
      ? BRAND.orange
      : notifPerm === 'denied'
      ? '#EF4444'
      : BRAND.muted;

  return (
    <ModalDialog labelledBy="reminders-modal-title" onClose={onClose}>
      <div className="w-full sm:max-w-md bg-[#10100E] border-t sm:border border-[#262623] max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623] shrink-0">
          <div>
            <span dir="ltr" className="font-mono-ay text-xs tracking-widest text-[#FF4F00] uppercase block">
              [ REMINDERS // PWA ]
            </span>
            <h2 id="reminders-modal-title" className="text-base font-black text-[#F4F3EF]">
              التنبيهات وتثبيت التطبيق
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

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1 pb-[calc(20px+env(safe-area-inset-bottom))]">
          {/* Permission Status */}
          <div className="bg-[#0A0A09] border border-[#262623] p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#8E8D86] font-bold">حالة التنبيهات</span>
              <span className="font-bold text-[#F4F3EF] inline-flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 shrink-0" style={{ backgroundColor: statusColor }} />
                {statusText}
              </span>
            </div>

            {notifPerm === 'default' && (
              <button
                type="button"
                onClick={onRequestNotif}
                className="w-full min-h-[44px] py-2.5 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Icon name="bell" size={16} />
                <span>تفعيل التنبيهات</span>
              </button>
            )}

            {notifPerm === 'granted' && (
              <button
                type="button"
                onClick={onTestNotif}
                className="w-full min-h-[44px] py-2.5 bg-[#10100E] border border-[#262623] hover:border-[#FF4F00] text-[#F4F3EF] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Icon name="bell" size={15} accent />
                <span>إرسال تنبيه تجريبي الآن</span>
              </button>
            )}

            {notifPerm === 'denied' && (
              <p className="text-xs text-[#8E8D86] leading-relaxed">
                تم رفض إذن التنبيهات مسبقاً. لتفعيلها، افتح إعدادات الموقع من شريط العنوان في المتصفح واسمح بالإشعارات ثم أعد المحاولة.
              </p>
            )}
          </div>

          {/* Honest Wording */}
          <div className="bg-[#0A0A09] border border-[#262623] border-r-[3px] border-r-[#FF4F00] p-3.5 space-y-2">
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#FF4F00] uppercase block">
              // متى تعمل التنبيهات؟
            </span>
            <p className="text-xs text-[#F4F3EF] leading-relaxed">
              تعمل التنبيهات عبر Service Worker وتفتح التطبيق مباشرة عند الضغط عليها، طالما التطبيق مفتوحاً في المتصفح أو في الخلفية.
            </p>
            <p className="text-xs text-[#8E8D86] leading-relaxed">
              بصراحة: بدون خادم إشعارات فورية (Web Push)، لا يستطيع المتصفح إطلاق تنبيهات مجدولة إذا تم إغلاق التطبيق والمتصفح بالكامل.
            </p>
          </div>

          {/* Add to Home Screen Hint */}
          <div className="bg-[#0A0A09] border border-[#262623] p-3.5 space-y-2.5">
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#8E8D86] uppercase block">
              // ADD_TO_HOME_SCREEN
            </span>
            {isStandalone ? (
              <p className="text-xs text-[#F4F3EF] leading-relaxed">
                التطبيق مثبّت بالفعل على الشاشة الرئيسية ويعمل حتى بدون إنترنت.
              </p>
            ) : canInstallNatively ? (
              <>
                <p className="text-xs text-[#8E8D86] leading-relaxed">
                  أضف «جدولي» إلى الشاشة الرئيسية للوصول السريع والعمل بدون إنترنت وتجربة تنبيهات أفضل.
                </p>
                <button
                  type="button"
                  onClick={onInstallApp}
                  className="w-full min-h-[44px] py-2.5 bg-[#F4F3EF] hover:bg-[#FF4F00] text-[#0A0A09] font-black text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Icon name="download" size={15} />
                  <span>إضافة إلى الشاشة الرئيسية</span>
                </button>
              </>
            ) : isIOS ? (
              <p className="text-xs text-[#8E8D86] leading-relaxed">
                لإضافة «جدولي» للشاشة الرئيسية والعمل بدون إنترنت: اضغط زر المشاركة في Safari ثم اختر <span className="text-[#F4F3EF] font-bold">«إضافة إلى الشاشة الرئيسية»</span>.
              </p>
            ) : (
              <p className="text-xs text-[#8E8D86] leading-relaxed">
                لإضافة «جدولي» للشاشة الرئيسية والعمل بدون إنترنت: افتح قائمة المتصفح واختر <span className="text-[#F4F3EF] font-bold">«تثبيت التطبيق»</span> أو <span className="text-[#F4F3EF] font-bold">«إضافة إلى الشاشة الرئيسية»</span>.
              </p>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}
