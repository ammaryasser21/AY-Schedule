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
  locationLabel = "Cairo",
}) {
  const syncBadgeLabel =
    IS_CLOUD_ENABLED && syncStatus === "synced"
      ? "CLOUD"
      : IS_CLOUD_ENABLED && syncStatus === "syncing"
        ? "SYNCING"
        : IS_CLOUD_ENABLED && syncStatus === "error"
          ? "ERROR"
          : IS_CLOUD_ENABLED && syncStatus === "conflict"
            ? "CONFLICT"
            : "LOCAL";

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
      {/* Primary Compact Bar */}
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-12 md:h-14 flex items-center justify-between gap-2 min-w-0">
        {/* Brand */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
          <div className="md:hidden">
            <JadwaliLogo size={28} />
          </div>
          <div className="hidden md:block">
            <JadwaliLogo size={34} />
          </div>
          <div className="min-w-0 flex items-center gap-2">
            <h1 className="text-base sm:text-xl font-black leading-none tracking-tight text-[#F4F3EF] truncate">
              جدولي
            </h1>
            <span
              dir="ltr"
              className="hidden lg:inline-block font-mono-ay text-xs leading-none tracking-wider text-[#8E8D86] border border-[#262623] bg-[#10100E] px-1.5 py-1"
            >
              v2.0
            </span>
          </div>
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
          <div
            dir="ltr"
            className="flex items-center gap-1.5 px-2 sm:px-2.5 h-9 bg-[#10100E] border border-[#262623] font-mono-ay text-xs text-[#F4F3EF]"
          >
            <span className="inline-block w-1.5 h-1.5 bg-[#FF4F00] shrink-0" />
            <span>{clockText}</span>
            <span className="hidden xl:inline text-[#8E8D86] text-xs">
              {locationLabel.toUpperCase()}
            </span>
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
            <span className="hidden lg:inline">
              {notifPerm === "granted" ? "التنبيهات" : "تنبيهات"}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="min-w-[44px] min-h-[44px] px-2 lg:px-3 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] flex items-center justify-center gap-1.5 text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
            aria-label="تصدير صور"
            title="تصدير صور"
          >
            <Icon name="export" size={15} />
            <span className="hidden lg:inline">تصدير</span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 min-h-[44px] bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
            aria-label="الحساب والمزامنة"
          >
            <span
              className="inline-block w-2 h-2 shrink-0"
              style={{ backgroundColor: statusColor }}
            />
            <span dir="ltr" className="font-mono-ay text-xs tracking-wide">
              {syncBadgeLabel}
            </span>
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

      {/* Mobile Compact Action Sub-bar */}
      <div className="md:hidden border-t border-[#262623] px-3 py-1 flex items-center gap-2">
        <div className="grid grid-cols-2 border border-[#262623] bg-[#10100E] flex-1">
          <button
            type="button"
            onClick={() => setActiveView("day")}
            aria-pressed={activeView === "day"}
            className={`flex items-center justify-center gap-1.5 min-h-[44px] px-2 text-xs font-bold transition-colors cursor-pointer ${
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
            className={`flex items-center justify-center gap-1.5 min-h-[44px] px-2 text-xs font-bold border-r border-[#262623] transition-colors cursor-pointer ${
              activeView === "week"
                ? "bg-[#F4F3EF] text-[#0A0A09]"
                : "text-[#8E8D86] hover:text-[#F4F3EF]"
            }`}
          >
            <Icon name="grid" size={14} />
            <span>الأسبوع</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onNewTask}
          className="flex items-center justify-center gap-1.5 px-3.5 min-h-[44px] bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs transition-colors cursor-pointer shrink-0"
        >
          <Icon name="plus" size={15} />
          <span>مهمة جديدة</span>
        </button>
      </div>
    </header>
  );
}
