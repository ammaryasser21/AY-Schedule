import { useState, useMemo, useRef } from "react";
import { BRAND, CATEGORIES, DAY_NAMES, MONTHS_AR } from "../../constants/brand";
import {
  fmtTime12,
  getNowMinutes,
  hexToRgba,
  repeatLabel,
  timeToMinutes,
} from "../../utils/date";
import Icon from "../ui/Icon";

function parseTime12ToMinutes(timeStr) {
  if (!timeStr) return null;
  const m = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return null;
  let h = parseInt(m[1], 10);
  const min = parseInt(m[2], 10);
  const ap = m[3].toUpperCase();
  if (ap === "AM") {
    if (h === 12) h = 0;
  } else if (h !== 12) {
    h += 12;
  }
  return h * 60 + min;
}

function getNextPrayer(prayerTimes, nowMinutes) {
  if (!Array.isArray(prayerTimes) || prayerTimes.length === 0) {
    return { name: "الفجر", time: "--:--", index: 0 };
  }
  for (let i = 0; i < prayerTimes.length; i++) {
    const [name, time] = prayerTimes[i];
    const mins = parseTime12ToMinutes(time);
    if (mins !== null && mins > nowMinutes) {
      return { name, time, index: i };
    }
  }
  const [name, time] = prayerTimes[0];
  return { name, time, index: 0 };
}

export default function DailyView({
  weekStripSlot,
  selectedDate,
  selectedKey,
  todayKey,
  dailyTasks,
  doneTodayIds,
  doneCount,
  progressPct,
  prayerTimes,
  activeBanner,
  weeklyNotes = [],
  hasSeedTasks = false,
  onToggleDone,
  onEditTask,
  onQuickAddTask,
  onLoadDemoTasks,
  onClearSeedTasks,
  onOpenBanner,
  onAddNote,
  onDeleteNote,
  onNavigateDay,
  locationLabel = "القاهرة",
  isPrayerFallback = false,
}) {
  const [prayerExpanded, setPrayerExpanded] = useState(false);
  const [completedExpanded, setCompletedExpanded] = useState(false);
  const [quickTitle, setQuickTitle] = useState("");
  const [sidebarNote, setSidebarNote] = useState("");
  const touchStartRef = useRef(null);

  const nm = getNowMinutes();
  const nextPrayer = useMemo(() => getNextPrayer(prayerTimes, nm), [prayerTimes, nm]);

  const activeTasks = useMemo(
    () => dailyTasks.filter((t) => !doneTodayIds.includes(t.id)),
    [dailyTasks, doneTodayIds]
  );
  const completedTasks = useMemo(
    () => dailyTasks.filter((t) => doneTodayIds.includes(t.id)),
    [dailyTasks, doneTodayIds]
  );

  const handleQuickAddSubmit = (e) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    onQuickAddTask(trimmed);
    setQuickTitle("");
  };

  const handleSidebarNoteSubmit = (e) => {
    e.preventDefault();
    const trimmed = sidebarNote.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setSidebarNote("");
  };

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || !onNavigateDay) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      // RTL: swipe right -> next day, swipe left -> previous day
      onNavigateDay(dx > 0 ? 1 : -1);
    }
  };

  const renderTaskRow = (task, idx, listLength, isDone) => {
    const cat = CATEGORIES[task.category] || CATEGORIES.study;
    const tm = task.time ? timeToMinutes(task.time) : null;
    const isNow =
      selectedKey === todayKey &&
      !isDone &&
      tm !== null &&
      nm >= tm &&
      nm < tm + 45;
    const showRepeatMeta = task.repeat !== "once";

    return (
      <div key={task.id} className="flex items-stretch sm:gap-3 min-w-0">
        {/* Desktop Time Column */}
        <div className="hidden sm:block w-20 shrink-0 pt-[16px] text-right leading-none">
          {task.time ? (
            <span
              dir="ltr"
              className={`inline-block font-mono-ay text-xs font-bold ${
                isDone ? "text-[#8E8D86]" : "text-[#F4F3EF]"
              }`}
            >
              {fmtTime12(task.time)}
            </span>
          ) : (
            <span
              className={`text-xs font-bold ${
                isDone ? "text-[#8E8D86]" : "text-[#8E8D86]"
              }`}
            >
              {task.customTimeLabel || "أي وقت"}
            </span>
          )}
        </div>

        {/* Desktop Colored Vertical Spine */}
        <div className="hidden sm:flex flex-col items-center w-4 shrink-0">
          <div
            className="w-[2px] h-[16px] shrink-0"
            style={{
              backgroundColor: idx === 0 ? "transparent" : cat.color,
              opacity: isDone ? 0.3 : 0.85,
            }}
          />
          <div
            className="w-2.5 h-2.5 shrink-0"
            style={{
              backgroundColor: cat.color,
              opacity: isDone ? 0.35 : 1,
            }}
          />
          <div
            className="w-[2px] flex-1"
            style={{
              backgroundColor: idx === listLength - 1 ? "transparent" : cat.color,
              opacity: isDone ? 0.3 : 0.85,
            }}
          />
        </div>

        {/* Clean Task Card (tap anywhere to edit, no redundant edit icon) */}
        <div className="flex-1 min-w-0 sm:pb-2.5">
          <div
            className={`flex items-start gap-1.5 sm:gap-2 p-2.5 sm:p-3 bg-[#0A0A09] border transition-colors min-w-0 ${
              isNow
                ? "border-[#FF4F00]"
                : "border-[#262623] hover:border-[#8E8D86]"
            } ${isDone ? "opacity-75" : ""}`}
            style={{
              borderRightWidth: "3px",
              borderRightColor: cat.color,
            }}
          >
            <button
              type="button"
              onClick={() => onToggleDone(task.id)}
              aria-pressed={isDone}
              className="w-11 h-11 -m-2 shrink-0 flex items-center justify-center cursor-pointer"
              aria-label={isDone ? `إلغاء إكمال ${task.title}` : `تحديد ${task.title} كمكتمل`}
            >
              <span
                className="w-5 h-5 border flex items-center justify-center transition-colors"
                style={{
                  borderColor: isDone ? cat.color : "#262623",
                  backgroundColor: isDone ? cat.color : "transparent",
                }}
              >
                {isDone && (
                  <Icon name="check" size={13} className="text-[#0A0A09]" />
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onEditTask(task)}
              className="flex-1 min-w-0 min-h-[44px] flex flex-col justify-center text-right cursor-pointer py-0.5"
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span
                    className={`text-sm sm:text-base font-bold leading-snug break-words min-w-0 ${
                      isDone ? "line-through text-[#8E8D86]" : "text-[#F4F3EF]"
                    }`}
                  >
                    {task.title}
                  </span>
                  {isNow && (
                    <span className="text-xs font-black px-1.5 py-0.5 bg-[#FF4F00] text-[#0A0A09] leading-none shrink-0">
                      الآن
                    </span>
                  )}
                </div>

                {/* Mobile inline time on same line to save vertical height */}
                <span className="sm:hidden shrink-0">
                  {task.time ? (
                    <span
                      dir="ltr"
                      className="font-mono-ay text-xs font-bold text-[#F4F3EF]"
                    >
                      {fmtTime12(task.time)}
                    </span>
                  ) : task.customTimeLabel ? (
                    <span className="text-xs font-semibold text-[#8E8D86]">
                      {task.customTimeLabel}
                    </span>
                  ) : null}
                </span>
              </div>

              {task.subtitle && (
                <p className="text-xs text-[#8E8D86] mt-0.5 break-words">
                  {task.subtitle}
                </p>
              )}

              <div className="flex items-center gap-2 mt-1 flex-wrap text-xs text-[#8E8D86]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block w-2 h-2 shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span>{cat.label}</span>
                </span>
                {showRepeatMeta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{repeatLabel(task)}</span>
                  </>
                )}
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderPrayerPanel = (gridColsClass) => (
    <section
      id="prayer-times-panel"
      aria-label="مواقيت الصلاة"
      className="bg-[#10100E] border border-[#262623] overflow-hidden"
    >
      <div className="px-3 py-2 border-b border-[#262623] flex items-center justify-between bg-[#0A0A09]">
        <span className="text-xs font-black text-[#FF4F00]">
          مواقيت الصلاة
          {isPrayerFallback && (
            <span className="mr-1.5 text-xs font-normal text-[#8E8D86]">(تقريبي)</span>
          )}
        </span>
        <span className="text-xs font-bold text-[#8E8D86]">
          {locationLabel}
        </span>
      </div>

      <div className={`grid ${gridColsClass}`}>
        {prayerTimes.map(([name, time], idx) => {
          const isNext = idx === nextPrayer.index;
          return (
            <div
              key={name}
              className={`p-2.5 flex flex-col items-center justify-center gap-0.5 border-b border-l border-[#262623] ${
                isNext ? "bg-[#141412]" : ""
              }`}
            >
              <span
                className={`text-xs font-semibold ${
                  isNext ? "text-[#FF4F00] font-black" : "text-[#8E8D86]"
                }`}
              >
                {name}
              </span>
              <span dir="ltr" className="font-mono-ay text-xs font-bold text-[#F4F3EF]">
                {time}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );

  const renderBannerCard = () =>
    activeBanner ? (
      <section
        className="border p-3 flex items-center justify-between gap-2.5 min-w-0"
        style={{
          backgroundColor: hexToRgba(activeBanner.color || BRAND.bannerAccent, 0.1),
          borderColor: hexToRgba(activeBanner.color || BRAND.bannerAccent, 0.45),
        }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="inline-block w-2 h-2 shrink-0"
              style={{ backgroundColor: activeBanner.color || BRAND.bannerAccent }}
            />
            <h3 className="text-sm font-black text-[#F4F3EF] break-words min-w-0">
              {activeBanner.title}
            </h3>
          </div>
          {activeBanner.subtitle && (
            <p className="text-xs text-[#A4AC9E] mt-1 pr-4 break-words">
              {activeBanner.subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeBanner.time && (
            <span
              dir="ltr"
              className="font-mono-ay text-xs font-bold"
              style={{ color: activeBanner.color || BRAND.bannerAccent }}
            >
              {fmtTime12(activeBanner.time)}
            </span>
          )}
          <button
            type="button"
            onClick={onOpenBanner}
            className="w-11 h-11 flex items-center justify-center bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] cursor-pointer"
            aria-label="تعديل الحدث المميز"
          >
            <Icon name="edit" size={15} />
          </button>
        </div>
      </section>
    ) : null;

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 items-start min-w-0"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Main Column (Right in RTL): 7-Day Strip + Today's Tasks */}
      <div className="lg:col-span-8 space-y-2.5 sm:space-y-3 min-w-0">
        {weekStripSlot}

        {/* Mobile/Tablet Collapsed Next Prayer Chip + Quick Event Trigger */}
        <div className="lg:hidden space-y-2 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setPrayerExpanded((v) => !v)}
              aria-expanded={prayerExpanded}
              aria-controls="prayer-times-panel"
              className="min-h-[44px] px-3 bg-[#10100E] border border-[#262623] hover:border-[#FF4F00] flex items-center gap-2 text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer min-w-0"
            >
              <span className="inline-block w-2 h-2 bg-[#FF4F00] shrink-0" />
              <span className="text-[#8E8D86] shrink-0">القادمة:</span>
              <span className="text-[#F4F3EF] font-black shrink-0">{nextPrayer.name}</span>
              <span dir="ltr" className="font-mono-ay text-xs font-bold text-[#FF4F00] shrink-0">
                {nextPrayer.time}
              </span>
              <span className="text-xs font-normal text-[#8E8D86] truncate">
                · {locationLabel}
              </span>
              <Icon
                name="chevronDown"
                size={14}
                className={`text-[#8E8D86] transition-transform ${
                  prayerExpanded ? "rotate-180" : ""
                }`}
              />
            </button>

            {!activeBanner && (
              <button
                type="button"
                onClick={onOpenBanner}
                className="min-h-[44px] px-3 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#8E8D86] hover:text-[#F4F3EF] flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <Icon name="flag" size={14} />
                <span>حدث مميز</span>
              </button>
            )}
          </div>

          {prayerExpanded && renderPrayerPanel("grid-cols-3")}
          {renderBannerCard()}
        </div>

        {/* Today's Tasks Container */}
        <section
          aria-label="مهام اليوم"
          className="bg-[#10100E] border border-[#262623] p-2.5 sm:p-4 space-y-3 min-w-0"
        >
          {/* Clear demo tasks bar at the TOP when examples are loaded */}
          {hasSeedTasks && (
            <div className="pb-2.5 border-b border-[#262623] flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E8D86]">
              <span>تظهر مهام تجريبية حالياً.</span>
              <button
                type="button"
                onClick={onClearSeedTasks}
                className="min-h-[44px] px-3 bg-[#0A0A09] border border-[#262623] hover:border-[#FF4F00] text-[#FF4F00] font-bold cursor-pointer"
              >
                مسح الأمثلة
              </button>
            </div>
          )}

          {/* Fast 1-line Quick-Add Bar */}
          <form onSubmit={handleQuickAddSubmit} className="flex items-center gap-1.5 min-w-0">
            <input
              type="text"
              maxLength={80}
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="أضف مهمة سريعة لهذا اليوم..."
              aria-label="أضف مهمة سريعة لهذا اليوم"
              className="flex-1 min-w-0 min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-3 py-2 text-base text-[#F4F3EF] placeholder:text-[#8E8D86]"
            />
            <button
              type="submit"
              disabled={!quickTitle.trim()}
              className="min-w-[44px] min-h-[44px] px-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 shrink-0"
              aria-label="إضافة المهمة السريعة"
            >
              <Icon name="plus" size={16} />
              <span className="hidden sm:inline">إضافة</span>
            </button>
          </form>

          {/* Active Tasks */}
          {dailyTasks.length === 0 ? (
            <div className="py-8 text-center border border-[#262623] bg-[#0A0A09] px-4 space-y-3">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#F4F3EF]">يومك فارغ حالياً</p>
                <p className="text-xs text-[#8E8D86]">
                  اكتب أول مهمة في الخانة بالأعلى واضغط Enter، أو جرّب جدولاً جاهزاً.
                </p>
              </div>
              {onLoadDemoTasks && !hasSeedTasks && (
                <button
                  type="button"
                  onClick={onLoadDemoTasks}
                  className="min-h-[44px] px-4 bg-[#10100E] border border-[#262623] hover:border-[#FF4F00] text-xs font-bold text-[#F4F3EF] cursor-pointer"
                >
                  تحميل أمثلة جاهزة
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {activeTasks.length === 0 ? (
                <div className="py-6 text-center border border-[#262623] bg-[#0A0A09] px-4">
                  <p className="text-sm font-black text-[#FF4F00]">
                    أنجزت كل مهام هذا اليوم!
                  </p>
                  <p className="text-xs text-[#8E8D86] mt-1">
                    {doneCount} من {dailyTasks.length} مهمة مكتملة
                  </p>
                </div>
              ) : (
                <div className="space-y-2 sm:space-y-0">
                  {activeTasks.map((task, idx) =>
                    renderTaskRow(task, idx, activeTasks.length, false)
                  )}
                </div>
              )}

              {/* Collapsible Completed Tasks Section */}
              {completedTasks.length > 0 && (
                <div className="pt-2 border-t border-[#262623] space-y-2">
                  <button
                    type="button"
                    onClick={() => setCompletedExpanded((v) => !v)}
                    aria-expanded={completedExpanded || activeTasks.length === 0}
                    className="w-full min-h-[44px] px-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#8E8D86] flex items-center justify-between text-xs font-bold text-[#8E8D86] hover:text-[#F4F3EF] transition-colors cursor-pointer"
                  >
                    <span>المكتملة ({completedTasks.length})</span>
                    <Icon
                      name="chevronDown"
                      size={14}
                      className={`transition-transform ${
                        completedExpanded || activeTasks.length === 0 ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {(completedExpanded || activeTasks.length === 0) && (
                    <div className="space-y-2 sm:space-y-0">
                      {completedTasks.map((task, idx) =>
                        renderTaskRow(task, idx, completedTasks.length, true)
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Desktop Context Sidebar (Left in RTL): Day Summary, Prayers, Banner, Quick Notes */}
      <aside
        aria-label="ملخص اليوم"
        className="hidden lg:block lg:col-span-4 lg:sticky lg:top-[72px] space-y-3 min-w-0"
      >
        {/* Day Summary + Thin Progress Bar */}
        <section className="bg-[#10100E] border border-[#262623]">
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                dir="ltr"
                className="font-display-ay text-5xl font-bold text-[#FF4F00] leading-none shrink-0"
              >
                {selectedDate.getDate()}
              </div>
              <div className="min-w-0">
                <h2 className="text-xl font-black text-[#F4F3EF] leading-tight truncate">
                  {DAY_NAMES[selectedDate.getDay()]}
                </h2>
                <p className="text-xs text-[#8E8D86] mt-0.5 truncate">
                  {MONTHS_AR[selectedDate.getMonth()]} {selectedDate.getFullYear()}
                </p>
              </div>
            </div>

            <div dir="ltr" className="text-left shrink-0">
              <div className="font-mono-ay text-sm font-bold text-[#F4F3EF] leading-none">
                {doneCount}
                <span className="text-[#8E8D86]">/{dailyTasks.length}</span>
              </div>
              <div className="font-mono-ay text-xs font-bold text-[#FF4F00] leading-none mt-1">
                {progressPct}%
              </div>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="نسبة إنجاز مهام اليوم"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-1.5 bg-[#262623]"
          >
            <div
              className="h-full bg-[#FF4F00] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </section>

        {/* Collapsible Next Prayer Chip + Grid in Sidebar */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setPrayerExpanded((v) => !v)}
            aria-expanded={prayerExpanded}
            aria-controls="prayer-times-panel"
            className="w-full min-h-[44px] px-3.5 bg-[#10100E] border border-[#262623] hover:border-[#FF4F00] flex items-center justify-between gap-2 text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="inline-block w-2 h-2 bg-[#FF4F00] shrink-0" />
              <span className="text-[#8E8D86] shrink-0">القادمة:</span>
              <span className="text-[#F4F3EF] font-black shrink-0">{nextPrayer.name}</span>
              <span className="text-xs font-normal text-[#8E8D86] truncate">
                · {locationLabel}
              </span>
            </span>
            <span className="flex items-center gap-2 shrink-0">
              <span dir="ltr" className="font-mono-ay text-xs font-bold text-[#FF4F00]">
                {nextPrayer.time}
              </span>
              <Icon
                name="chevronDown"
                size={14}
                className={`text-[#8E8D86] transition-transform ${
                  prayerExpanded ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>

          {prayerExpanded && renderPrayerPanel("grid-cols-3")}
        </div>

        {/* Featured Event Banner or Trigger */}
        {activeBanner ? (
          renderBannerCard()
        ) : (
          <button
            type="button"
            onClick={onOpenBanner}
            className="w-full min-h-[44px] px-3.5 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#8E8D86] hover:text-[#F4F3EF] flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Icon name="flag" size={14} />
              <span>إضافة حدث مميز لليوم</span>
            </span>
            <Icon name="plus" size={14} />
          </button>
        )}

        {/* Quick Notes right in the Desktop Sidebar */}
        <section className="bg-[#10100E] border border-[#262623] p-3.5 space-y-2.5">
          <h3 className="text-xs font-black text-[#F4F3EF]">ملاحظات سريعة</h3>

          {weeklyNotes.length > 0 && (
            <ul className="space-y-1.5">
              {weeklyNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 bg-[#0A0A09] border border-[#262623] pr-2.5 pl-1 py-1 text-xs text-[#F4F3EF] min-w-0"
                >
                  <span className="leading-relaxed break-words min-w-0 py-1">· {note}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(idx)}
                    className="w-9 h-9 flex items-center justify-center text-[#8E8D86] hover:text-[#FF4F00] shrink-0 cursor-pointer"
                    aria-label="حذف الملاحظة"
                  >
                    <Icon name="close" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleSidebarNoteSubmit} className="flex gap-1.5">
            <input
              type="text"
              value={sidebarNote}
              onChange={(e) => setSidebarNote(e.target.value)}
              placeholder="اكتب ملاحظة..."
              aria-label="إضافة ملاحظة سريعة"
              className="flex-1 min-w-0 min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-2.5 py-1.5 text-base text-[#F4F3EF] placeholder:text-[#8E8D86]"
            />
            <button
              type="submit"
              disabled={!sidebarNote.trim()}
              className="min-w-[44px] min-h-[44px] bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
              aria-label="إضافة الملاحظة"
            >
              <Icon name="plus" size={15} />
            </button>
          </form>
        </section>
      </aside>
    </div>
  );
}
