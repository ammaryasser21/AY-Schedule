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
  const accountLabel =
    IS_CLOUD_ENABLED && syncStatus === "synced"
      ? "متزامن"
      : IS_CLOUD_ENABLED && syncStatus === "syncing"
        ? "مزامنة..."
        : IS_CLOUD_ENABLED && syncStatus === "conflict"
          ? "تعارض"
          : IS_CLOUD_ENABLED && syncStatus === "error"
            ? "تعذر"
            : "حسابي";

  const statusColor =
    IS_CLOUD_ENABLED && syncStatus === "synced"
      ? BRAND.orange
      : IS_CLOUD_ENABLED && syncStatus === "syncing"
        ? BRAND.ink
        : IS_CLOUD_ENABLED && (syncStatus === "error" || syncStatus === "conflict")
          ? BRAND.orange
          : BRAND.muted;

  return (
    <header className="sticky top-0 z-30 bg-[#0A0A09] border-b border-[#262623]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
        {/* Brand — generous breathing room, never clipped or truncated */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="md:hidden shrink-0">
            <JadwaliLogo size={30} />
          </div>
          <div className="hidden md:block shrink-0">
            <JadwaliLogo size={34} />
          </div>
          <h1 className="text-lg sm:text-xl font-black leading-normal py-0.5 tracking-tight text-[#F4F3EF] whitespace-nowrap shrink-0">
            جدولي
          </h1>
        </div>

        {/* Desktop View Switcher */}
        <div className="hidden md:flex items-center border border-[#262623] bg-[#10100E] shrink-0">
          <button
            type="button"
            onClick={() => setActiveView("day")}
            aria-pressed={activeView === "day"}
            className={`flex items-center justify-center gap-1.5 px-4 min-h-[44px] text-xs font-bold transition-colors cursor-pointer ${
              activeView === "day"
                ? "bg-[#F4F3EF] text-[#0A0A09]"
                : "text-[#8E8D86] hover:text-[#F4F3EF]"
            }`}
          >
            <Icon name="calendar" size={14} />
            <span>اليوم</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView("week")}
            aria-pressed={activeView === "week"}
            className={`flex items-center justify-center gap-1.5 px-4 min-h-[44px] text-xs font-bold border-r border-[#262623] transition-colors cursor-pointer ${
              activeView === "week"
                ? "bg-[#F4F3EF] text-[#0A0A09]"
                : "text-[#8E8D86] hover:text-[#F4F3EF]"
            }`}
          >
            <Icon name="grid" size={14} />
            <span>الأسبوع</span>
          </button>
        </div>

        {/* Utility Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Clock shown on desktop only — phones already display time in OS status bar */}
          <div
            dir="ltr"
            className="hidden md:flex items-center gap-1.5 px-2.5 h-9 bg-[#10100E] border border-[#262623] font-mono-ay text-xs text-[#F4F3EF]"
          >
            <span className="inline-block w-1.5 h-1.5 bg-[#FF4F00] shrink-0" />
            <span>{clockText}</span>
          </div>

          <button
            type="button"
            onClick={onOpenReminders}
            className="min-w-[44px] min-h-[44px] px-2 lg:px-3 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] flex items-center justify-center gap-1.5 text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
            aria-label={notifPerm === "granted" ? "التنبيهات مفعلة" : "التنبيهات"}
            title="التنبيهات وتثبيت التطبيق"
          >
            <Icon
              name={notifPerm === "granted" ? "bell" : "bellOff"}
              size={15}
              accent={notifPerm === "granted"}
            />
            <span className="hidden lg:inline">التنبيهات</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="min-w-[44px] min-h-[44px] px-2 lg:px-3 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] flex items-center justify-center gap-1.5 text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
            aria-label="تصدير صور"
            title="تصدير الجدول كصورة"
          >
            <Icon name="export" size={15} />
            <span className="hidden lg:inline">تصدير</span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="flex items-center gap-1.5 px-2.5 min-h-[44px] bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
            aria-label="الحساب والمزامنة والنسخ الاحتياطي"
          >
            <span
              className="inline-block w-2 h-2 shrink-0"
              style={{ backgroundColor: statusColor }}
            />
            <Icon name="user" size={14} className="text-[#8E8D86]" />
            <span className="hidden sm:inline">{accountLabel}</span>
          </button>

          <button
            type="button"
            onClick={onNewTask}
            className="hidden md:flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs transition-colors cursor-pointer shrink-0"
          >
            <Icon name="plus" size={15} />
            <span>مهمة جديدة</span>
          </button>
        </div>
      </div>
    </header>
  );
}
