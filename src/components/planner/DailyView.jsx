import { useState, useMemo } from "react";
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
  selectedDate,
  selectedKey,
  todayKey,
  dailyTasks,
  doneTodayIds,
  doneCount,
  progressPct,
  prayerTimes,
  activeBanner,
  onToggleDone,
  onEditTask,
  onNewTask,
  onOpenBanner,
  onOpenExport,
  locationLabel = "Cairo",
  isPrayerFallback = false,
}) {
  const [prayerExpanded, setPrayerExpanded] = useState(false);
  const nm = getNowMinutes();
  const nextPrayer = useMemo(() => getNextPrayer(prayerTimes, nm), [prayerTimes, nm]);

  return (
    <div className="space-y-2.5 sm:space-y-4 min-w-0">
      {/* Compact Day Header with Merged Thin Progress Bar */}
      <section className="bg-[#10100E] border border-[#262623] min-w-0">
        <div className="px-3 py-2.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div
              dir="ltr"
              className="font-display-ay text-3xl sm:text-5xl font-bold text-[#FF4F00] leading-none shrink-0"
            >
              {selectedDate.getDate()}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-2xl font-black text-[#F4F3EF] leading-tight truncate">
                {DAY_NAMES[selectedDate.getDay()]}
              </h2>
              <p className="text-xs text-[#8E8D86] leading-tight mt-0.5 truncate">
                {MONTHS_AR[selectedDate.getMonth()]} {selectedDate.getFullYear()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div dir="ltr" className="text-left">
              <div className="font-mono-ay text-xs sm:text-sm font-bold text-[#F4F3EF] leading-none">
                {doneCount}
                <span className="text-[#8E8D86]">/{dailyTasks.length}</span>
              </div>
              <div className="font-mono-ay text-xs font-bold text-[#FF4F00] leading-none mt-1">
                {progressPct}%
              </div>
            </div>
          </div>
        </div>

        {/* Thin Progress Bar merged inside the Day Header */}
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

      {/* Collapsible Next Prayer Chip + Quick Banner Trigger */}
      <div className="space-y-2 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setPrayerExpanded((v) => !v)}
            aria-expanded={prayerExpanded}
            aria-controls="prayer-times-panel"
            className="min-h-[44px] px-3 bg-[#10100E] border border-[#262623] hover:border-[#FF4F00] flex items-center gap-2 text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer min-w-0"
          >
            <span className="inline-block w-2 h-2 bg-[#FF4F00] shrink-0" />
            <span className="text-[#8E8D86] shrink-0">الصلاة القادمة:</span>
            <span className="text-[#F4F3EF] font-black shrink-0">{nextPrayer.name}</span>
            <span dir="ltr" className="font-mono-ay text-xs font-bold text-[#FF4F00] shrink-0">
              {nextPrayer.time}
            </span>
            {isPrayerFallback && (
              <span className="hidden sm:inline text-xs font-normal text-[#8E8D86]">
                (تقريبي)
              </span>
            )}
            <Icon
              name="chevronDown"
              size={14}
              className={`text-[#8E8D86] transition-transform ${prayerExpanded ? "rotate-180" : ""}`}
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

        {prayerExpanded && (
          <section
            id="prayer-times-panel"
            aria-label="مواقيت الصلاة"
            className="bg-[#10100E] border border-[#262623] overflow-hidden"
          >
            <div className="px-3 py-2 border-b border-[#262623] flex items-center justify-between bg-[#0A0A09]">
              <span className="text-xs font-black text-[#FF4F00]">
                مواقيت الصلاة
                {isPrayerFallback && (
                  <span className="mr-1.5 text-xs font-normal text-[#8E8D86]">
                    (تقريبي)
                  </span>
                )}
              </span>
              <span
                dir="ltr"
                className="font-mono-ay text-xs tracking-wider text-[#8E8D86]"
              >
                [ {locationLabel.toUpperCase()} ]
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6">
              {prayerTimes.map(([name, time], idx) => {
                const isNext = idx === nextPrayer.index;
                return (
                  <div
                    key={name}
                    className={`p-2.5 flex flex-col items-center justify-center gap-0.5 border-[#262623] ${
                      idx < 3 ? "border-b sm:border-b-0" : ""
                    } ${idx % 3 !== 2 ? "border-l sm:border-l-0" : ""} sm:border-l sm:last:border-l-0 ${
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
                    <span
                      dir="ltr"
                      className="font-mono-ay text-xs font-bold text-[#F4F3EF]"
                    >
                      {time}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Featured Daily Banner (when active) */}
      {activeBanner && (
        <section
          className="border p-3 sm:p-4 flex items-center justify-between gap-3 min-w-0"
          style={{
            backgroundColor: hexToRgba(
              activeBanner.color || BRAND.bannerAccent,
              0.1,
            ),
            borderColor: hexToRgba(
              activeBanner.color || BRAND.bannerAccent,
              0.45,
            ),
          }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-block w-2 h-2 shrink-0"
                style={{
                  backgroundColor: activeBanner.color || BRAND.bannerAccent,
                }}
              />
              <h3 className="text-sm sm:text-lg font-black text-[#F4F3EF] break-words min-w-0">
                {activeBanner.title}
              </h3>
            </div>
            {activeBanner.subtitle && (
              <p className="text-xs sm:text-sm text-[#A4AC9E] mt-1 pr-4 break-words">
                {activeBanner.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {activeBanner.time && (
              <span
                dir="ltr"
                className="font-mono-ay text-xs sm:text-base font-bold"
                style={{ color: activeBanner.color || BRAND.bannerAccent }}
              >
                {fmtTime12(activeBanner.time)}
              </span>
            )}
            <button
              type="button"
              onClick={onOpenBanner}
              className="w-11 h-11 flex items-center justify-center bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] cursor-pointer"
              aria-label="تعديل البانر"
            >
              <Icon name="edit" size={15} />
            </button>
          </div>
        </section>
      )}

      {/* Vertical Blueprint Timeline */}
      <section className="bg-[#10100E] border border-[#262623] p-2.5 sm:p-5 min-w-0">
        <div className="flex items-center justify-between pb-2 mb-2.5 sm:pb-3 sm:mb-4 border-b border-[#262623]">
          <span
            dir="ltr"
            className="font-mono-ay text-xs tracking-wider text-[#8E8D86] uppercase"
          >
            // TASKS — {dailyTasks.length}
          </span>
          <button
            type="button"
            onClick={onOpenExport}
            className="min-h-[44px] -my-2 px-2 flex items-center gap-1.5 text-xs font-bold text-[#8E8D86] hover:text-[#FF4F00] cursor-pointer"
          >
            <Icon name="export" size={14} />
            <span>صورة اليوم</span>
          </button>
        </div>

        {dailyTasks.length === 0 ? (
          <div className="py-10 text-center border border-[#262623] bg-[#0A0A09] px-4">
            <p className="text-sm text-[#8E8D86] mb-4">
              لا توجد مهام مجدولة لهذا اليوم.
            </p>
            <button
              type="button"
              onClick={onNewTask}
              className="min-h-[44px] px-4 py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] cursor-pointer"
            >
              إضافة أول مهمة
            </button>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-0">
            {dailyTasks.map((task, idx) => {
              const cat = CATEGORIES[task.category] || CATEGORIES.study;
              const isDone = doneTodayIds.includes(task.id);
              const tm = task.time ? timeToMinutes(task.time) : null;
              const isNow =
                selectedKey === todayKey &&
                !isDone &&
                tm !== null &&
                nm >= tm &&
                nm < tm + 45;

              return (
                <div
                  key={task.id}
                  className="flex items-stretch sm:gap-4 min-w-0"
                >
                  {/* Desktop Time Column */}
                  <div className="hidden sm:block w-24 shrink-0 pt-[18px] text-right leading-none">
                    {task.time ? (
                      <span
                        dir="ltr"
                        className={`inline-block font-mono-ay text-xs font-bold ${isDone ? "text-[#8E8D86]" : "text-[#F4F3EF]"}`}
                      >
                        {fmtTime12(task.time)}
                      </span>
                    ) : (
                      <span
                        className={`text-xs font-bold ${isDone ? "text-[#8E8D86]" : "text-[#F4F3EF]"}`}
                      >
                        {task.customTimeLabel || "اختياري"}
                      </span>
                    )}
                  </div>

                  {/* Desktop Colored Vertical Spine */}
                  <div className="hidden sm:flex flex-col items-center w-5 shrink-0">
                    <div
                      className="w-[2px] h-[18px] shrink-0"
                      style={{
                        backgroundColor: idx === 0 ? "transparent" : cat.color,
                        opacity: isDone ? 0.3 : 0.9,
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
                        backgroundColor:
                          idx === dailyTasks.length - 1
                            ? "transparent"
                            : cat.color,
                        opacity: isDone ? 0.3 : 0.9,
                      }}
                    />
                  </div>

                  {/* Task Card */}
                  <div className="flex-1 min-w-0 sm:pb-3">
                    <div
                      className={`flex items-start gap-2.5 sm:gap-3 p-3 sm:p-3.5 bg-[#0A0A09] border transition-colors min-w-0 ${
                        isNow
                          ? "border-[#FF4F00]"
                          : "border-[#262623] hover:border-[#8E8D86]"
                      }`}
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
                        aria-label={isDone ? "إلغاء إكمال المهمة" : "تحديد كمكتمل"}
                      >
                        <span
                          className="w-5 h-5 border flex items-center justify-center transition-colors"
                          style={{
                            borderColor: isDone ? cat.color : "#262623",
                            backgroundColor: isDone ? cat.color : "transparent",
                          }}
                        >
                          {isDone && (
                            <Icon
                              name="check"
                              size={13}
                              className="text-[#0A0A09]"
                            />
                          )}
                        </span>
                      </button>

                      <div
                        onClick={() => onEditTask(task)}
                        className="flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="flex sm:hidden items-center gap-2 mb-1 flex-wrap">
                          {task.time ? (
                            <span
                              dir="ltr"
                              className="font-mono-ay text-xs font-bold text-[#F4F3EF]"
                            >
                              {fmtTime12(task.time)}
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-[#8E8D86]">
                              {task.customTimeLabel || "اختياري"}
                            </span>
                          )}
                          {isNow && (
                            <span
                              dir="ltr"
                              className="font-mono-ay text-xs font-bold px-1.5 py-0.5 bg-[#FF4F00] text-[#0A0A09]"
                            >
                              NOW
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-sm sm:text-base font-bold leading-snug break-words min-w-0 ${
                              isDone
                                ? "line-through text-[#8E8D86]"
                                : "text-[#F4F3EF]"
                            }`}
                          >
                            {task.title}
                          </span>
                          {isNow && (
                            <span
                              dir="ltr"
                              className="hidden sm:inline-block font-mono-ay text-xs font-bold px-1.5 py-0.5 bg-[#FF4F00] text-[#0A0A09]"
                            >
                              NOW
                            </span>
                          )}
                        </div>

                        {task.subtitle && (
                          <p className="text-xs text-[#8E8D86] mt-0.5 break-words">
                            {task.subtitle}
                          </p>
                        )}

                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-1.5 py-0.5 border border-[#262623] bg-[#10100E] text-[#F4F3EF]">
                            <span
                              className="inline-block w-2 h-2"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span>{cat.label}</span>
                          </span>
                          <span className="text-xs text-[#8E8D86]">
                            {repeatLabel(task)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onEditTask(task)}
                        className="w-11 h-11 -m-2 shrink-0 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer"
                        aria-label="تعديل المهمة"
                      >
                        <Icon name="edit" size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
