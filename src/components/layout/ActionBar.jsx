import Icon from "../ui/Icon";

export default function ActionBar({
  activeView,
  setActiveView,
  notifPerm,
  onNewTask,
  onOpenExport,
  onToggleNotif,
  onOpenAccount,
}) {
  return (
    <section className="space-y-2.5 pb-4 border-b border-[#262623]">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center border border-[#262623] bg-[#10100E] flex-1 sm:flex-none">
          {/* زر اليوم */}
          <button
            onClick={() => setActiveView("day")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 h-[42px] text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              activeView === "day"
                ? "bg-[#F4F3EF] text-[#0A0A09]"
                : "text-[#8E8D86] hover:text-[#F4F3EF]"
            }`}
          >
            <Icon name="calendar" size={14} />
            <span className="hidden sm:inline font-mono-ay text-[10px]">[</span>
            <span
              dir="ltr"
              className="hidden sm:inline font-mono-ay text-[10px]"
            >
              01 //
            </span>
            <span>اليوم</span>
            <span className="hidden sm:inline font-mono-ay text-[10px]">]</span>
          </button>

          {/* زر الأسبوع */}
          <button
            onClick={() => setActiveView("week")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 h-[42px] text-xs sm:text-sm font-bold border-r border-[#262623] transition-colors cursor-pointer ${
              activeView === "week"
                ? "bg-[#F4F3EF] text-[#0A0A09]"
                : "text-[#8E8D86] hover:text-[#F4F3EF]"
            }`}
          >
            <Icon name="grid" size={14} />
            <span className="hidden sm:inline font-mono-ay text-[10px]">[</span>
            <span
              dir="ltr"
              className="hidden sm:inline font-mono-ay text-[10px]"
            >
              02 //
            </span>
            <span>الأسبوع</span>
            <span className="hidden sm:inline font-mono-ay text-[10px]">]</span>
          </button>
        </div>

        <button
          onClick={onNewTask}
          className="flex items-center justify-center gap-2 px-4 sm:px-5 h-[42px] bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
        >
          <Icon name="plus" size={15} />
          <span>مهمة جديدة</span>
        </button>
      </div>

      <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
        <button
          onClick={onOpenExport}
          className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-[38px] bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-[11px] sm:text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <Icon name="export" size={14} />
          <span className="truncate">تصدير صور</span>
        </button>

        <button
          onClick={onToggleNotif}
          className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-[38px] bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-[11px] sm:text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <Icon
            name={notifPerm === "granted" ? "bell" : "bellOff"}
            size={14}
            accent={notifPerm === "granted"}
          />
          <span className="truncate">
            {notifPerm === "granted" ? "التنبيهات مفعلة" : "التنبيهات"}
          </span>
        </button>

        <button
          onClick={onOpenAccount}
          className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-[38px] bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-[11px] sm:text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
        >
          <Icon name="sliders" size={14} />
          <span className="truncate">الحساب / نسخ</span>
        </button>
      </div>
    </section>
  );
}
