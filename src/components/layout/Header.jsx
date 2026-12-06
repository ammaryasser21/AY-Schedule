import { BRAND } from "../../constants/brand";
import { IS_CLOUD_ENABLED } from "../../services/supabase";
import JadwaliLogo from "../ui/JadwaliLogo";
import Icon from "../ui/Icon";

export default function Header({
  clockText,
  syncStatus,
  activeView,
  setActiveView,
  notifPerm,
  onNewTask,
  onOpenExport,
  onOpenReminders,
  onOpenAccount,
}) {
  const accountTitle =
    IS_CLOUD_ENABLED && syncStatus === "synced"
      ? "الحساب — متزامن مع السحابة"
      : IS_CLOUD_ENABLED && syncStatus === "syncing"
        ? "الحساب — جاري المزامنة..."
        : IS_CLOUD_ENABLED && syncStatus === "conflict"
          ? "الحساب — يوجد تعارض في المزامنة"
          : IS_CLOUD_ENABLED && syncStatus === "error"
            ? "الحساب — تعذرت المزامنة"
            : "الحساب والنسخ الاحتياطي";

  const notifLabel =
    notifPerm === "granted"
      ? "التنبيهات مفعّلة"
      : notifPerm === "denied"
        ? "التنبيهات متوقفة لأن المتصفح يحظر الإشعارات"
        : notifPerm === "unsupported"
          ? "التنبيهات غير مدعومة في هذا المتصفح"
          : "التنبيهات متوقفة — اضغط لتفعيل إذن الإشعارات";

  const statusColor =
    IS_CLOUD_ENABLED && syncStatus === "synced"
      ? BRAND.orange
      : IS_CLOUD_ENABLED && syncStatus === "syncing"
        ? BRAND.ink
        : IS_CLOUD_ENABLED && (syncStatus === "error" || syncStatus === "conflict")
          ? BRAND.orange
          : BRAND.muted;

  return (
    <header className="sticky top-0 z-30 bg-[#0A0A09]/95 backdrop-blur-sm border-b border-[#262623]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
        {/* Zone 1 (Right in RTL): Brand + quiet desktop clock */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="sm:hidden shrink-0">
            <JadwaliLogo size={30} />
          </div>
          <div className="hidden sm:block shrink-0">
            <JadwaliLogo size={34} />
          </div>
          <h1 className="text-lg sm:text-xl font-black leading-normal py-0.5 tracking-tight text-[#F4F3EF] whitespace-nowrap shrink-0">
            جدولي
          </h1>
          <span
            aria-hidden="true"
            className="hidden xl:inline-block w-px h-4 bg-[#262623] mx-1"
          />
          <span
            dir="ltr"
            className="hidden xl:inline-flex items-center gap-1.5 font-mono-ay text-xs text-[#8E8D86]"
          >
            <span className="inline-block w-1.5 h-1.5 bg-[#FF4F00] shrink-0" />
            <span>{clockText}</span>
          </span>
        </div>

        {/* Zone 2 (Center on md+): Calm Tab Switcher */}
        <nav
          aria-label="طريقة العرض"
          className="hidden md:flex items-center h-full shrink-0"
        >
          <button
            type="button"
            onClick={() => setActiveView("day")}
            aria-pressed={activeView === "day"}
            className={`relative h-full min-h-[44px] px-4 flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer ${
              activeView === "day"
                ? "text-[#F4F3EF]"
                : "text-[#8E8D86] hover:text-[#F4F3EF]"
            }`}
          >
            <Icon name="calendar" size={15} accent={activeView === "day"} />
            <span>اليوم</span>
            {activeView === "day" && (
              <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#FF4F00]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveView("week")}
            aria-pressed={activeView === "week"}
            className={`relative h-full min-h-[44px] px-4 flex items-center gap-2 text-xs font-bold transition-colors cursor-pointer ${
              activeView === "week"
                ? "text-[#F4F3EF]"
                : "text-[#8E8D86] hover:text-[#F4F3EF]"
            }`}
          >
            <Icon name="grid" size={15} accent={activeView === "week"} />
            <span>الأسبوع</span>
            {activeView === "week" && (
              <span className="absolute bottom-0 inset-x-0 h-[2px] bg-[#FF4F00]" />
            )}
          </button>
        </nav>

        {/* Zone 3 (Left in RTL): Quiet Ghost Utility Icons + Single Primary CTA */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenReminders}
            className="w-11 h-11 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] hover:bg-[#141412] transition-colors cursor-pointer"
            aria-label={notifLabel}
            title={notifLabel}
          >
            <Icon
              name={notifPerm === "granted" ? "bell" : "bellOff"}
              size={17}
              accent={notifPerm === "granted"}
            />
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="w-11 h-11 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] hover:bg-[#141412] transition-colors cursor-pointer"
            aria-label="تصدير الجدول كصورة"
            title="تصدير الجدول كصورة"
          >
            <Icon name="export" size={17} />
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="relative w-11 h-11 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] hover:bg-[#141412] transition-colors cursor-pointer"
            aria-label={accountTitle}
            title={accountTitle}
          >
            <Icon name="user" size={17} />
            <span
              className="absolute top-2.5 right-2.5 w-1.5 h-1.5"
              style={{ backgroundColor: statusColor }}
            />
          </button>

          <span
            aria-hidden="true"
            className="hidden md:inline-block w-px h-5 bg-[#262623] mx-1.5"
          />

          <button
            type="button"
            onClick={onNewTask}
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs transition-colors cursor-pointer shrink-0"
          >
            <Icon name="plus" size={15} />
            <span>مهمة جديدة</span>
          </button>
        </div>
      </div>
    </header>
  );
}
