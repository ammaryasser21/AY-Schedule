import { BRAND, CATEGORIES, DAY_NAMES, MONTHS_AR } from "../../constants/brand";
import {
  fmtTime12,
  getNowMinutes,
  hexToRgba,
  repeatLabel,
  timeToMinutes,
} from "../../utils/date";
import Icon from "../ui/Icon";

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
  const nm = getNowMinutes();

  return (
    <div className="space-y-4 sm:space-y-5 min-w-0">
      {/* Hero Date + Completion Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4">
        <div className="md:col-span-8 bg-[#10100E] border border-[#262623] p-4 sm:p-6 flex items-center gap-4 sm:gap-5 min-w-0">
          <div
            dir="ltr"
            className="font-display-ay text-5xl sm:text-7xl font-bold text-[#FF4F00] leading-none shrink-0"
          >
            {selectedDate.getDate()}
          </div>
          <div className="min-w-0">
            <span
              dir="ltr"
              className="font-mono-ay text-[10px] tracking-widest text-[#FF4F00] uppercase mb-1 inline-block"
            >
              [ 01 // DAILY TIMELINE ]
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-[#F4F3EF] leading-tight truncate">
              {DAY_NAMES[selectedDate.getDay()]}
            </h2>
            <p className="text-xs sm:text-sm text-[#8E8D86] mt-0.5 truncate">
              {MONTHS_AR[selectedDate.getMonth()]} {selectedDate.getFullYear()}{" "}
              · بتوقيتك المحلي
            </p>
          </div>
        </div>

        <div className="md:col-span-4 bg-[#10100E] border border-[#262623] p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span
              dir="ltr"
              className="font-mono-ay text-[10px] tracking-widest text-[#8E8D86] uppercase"
            >
              // COMPLETION
            </span>
            <span
              dir="ltr"
              className="font-mono-ay text-xs font-bold text-[#FF4F00]"
            >
              {progressPct}%
            </span>
          </div>
          <div
            dir="ltr"
            className="font-display-ay text-3xl sm:text-4xl font-bold text-[#F4F3EF] leading-none text-right"
          >
            {doneCount}{" "}
            <span className="text-[#8E8D86] text-xl sm:text-2xl">
              / {dailyTasks.length}
            </span>
          </div>
          <div className="w-full h-1 bg-[#262623]">
            <div
              className="h-full bg-[#FF4F00] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Live Cairo Prayer Times Bar */}
      <section className="bg-[#10100E] border border-[#262623] overflow-hidden">
        <div className="px-3.5 py-2 border-b border-[#262623] sm:hidden flex items-center justify-between bg-[#0A0A09]">
          <span className="text-xs font-black text-[#FF4F00]">الصلاة</span>
          <span
            dir="ltr"
            className="font-mono-ay text-[10px] tracking-widest text-[#8E8D86]"
          >
            [ {locationLabel.toUpperCase()} ]
          </span>
        </div>

        <div className="sm:flex sm:items-center sm:justify-between sm:px-4 sm:py-3 sm:gap-4">
          <span className="text-xs font-black text-[#FF4F00]">
            الصلاة
            {isPrayerFallback && (
              <span className="mr-1.5 text-[10px] font-normal text-[#8E8D86]">
                (تقريبي)
              </span>
            )}
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-6 flex-1">
            {prayerTimes.map(([name, time], idx) => (
              <div
                key={name}
                className={`p-2.5 sm:py-0 sm:px-2 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 border-[#262623] ${
                  idx < 3 ? "border-b sm:border-b-0" : ""
                } ${idx % 3 !== 2 ? "border-l sm:border-l-0" : ""} sm:border-l sm:last:border-l-0`}
              >
                <span className="text-[11px] sm:text-xs text-[#8E8D86] font-semibold">
                  {name}
                </span>
                <span
                  dir="ltr"
                  className="font-mono-ay text-[11px] sm:text-xs font-bold text-[#F4F3EF]"
                >
                  {time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Daily Banner */}
      {activeBanner ? (
        <section
          className="border p-3.5 sm:p-5 flex items-center justify-between gap-3 min-w-0"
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
              <h3 className="text-sm sm:text-xl font-black text-[#F4F3EF] break-words min-w-0">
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
                className="font-mono-ay text-xs sm:text-lg font-bold"
                style={{ color: activeBanner.color || BRAND.bannerAccent }}
              >
                {fmtTime12(activeBanner.time)}
              </span>
            )}
            <button
              onClick={onOpenBanner}
              className="w-10 h-10 flex items-center justify-center bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] cursor-pointer"
              aria-label="تعديل البانر"
            >
              <Icon name="edit" size={15} />
            </button>
          </div>
        </section>
      ) : (
        <button
          onClick={onOpenBanner}
          className="w-full py-3 px-4 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#8E8D86] hover:text-[#F4F3EF] flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
        >
          <Icon name="flag" size={14} />
          <span>إضافة بانر حدث مميز لهذا اليوم (موعد رئيسي / مناسبة)</span>
        </button>
      )}

      {/* Vertical Blueprint Timeline (Fixed Top-Baseline Alignment) */}
      <section className="bg-[#10100E] border border-[#262623] p-3 sm:p-6 min-w-0">
        <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-[#262623]">
          <span
            dir="ltr"
            className="font-mono-ay text-[10px] tracking-widest text-[#8E8D86] uppercase"
          >
            // SCHEDULE_ITEMS — {dailyTasks.length}
          </span>
          <button
            onClick={onOpenExport}
            className="flex items-center gap-1.5 text-xs font-bold text-[#8E8D86] hover:text-[#FF4F00] cursor-pointer"
          >
            <Icon name="export" size={14} />
            <span>صورة اليوم</span>
          </button>
        </div>

        {dailyTasks.length === 0 ? (
          <div className="py-12 text-center border border-[#262623] bg-[#0A0A09] px-4">
            <p className="text-sm text-[#8E8D86] mb-4">
              لا توجد مهام مجدولة لهذا اليوم.
            </p>
            <button
              onClick={onNewTask}
              className="px-4 py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] cursor-pointer"
            >
              إضافة أول مهمة
            </button>
          </div>
        ) : (
          <div className="space-y-2.5 sm:space-y-0">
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
                  {/* Desktop Time Column — aligned with square node & card title */}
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

                  {/* Desktop Colored Vertical Spine — fixed top offset matches time & title */}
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
                        onClick={() => onToggleDone(task.id)}
                        className="w-11 h-11 sm:w-7 sm:h-7 -m-2 sm:m-0 sm:mt-0.5 shrink-0 flex items-center justify-center cursor-pointer"
                        aria-label="تحديد كمكتمل"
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
                              className="font-mono-ay text-[11px] font-bold text-[#F4F3EF]"
                            >
                              {fmtTime12(task.time)}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold text-[#8E8D86]">
                              {task.customTimeLabel || "اختياري"}
                            </span>
                          )}
                          {isNow && (
                            <span
                              dir="ltr"
                              className="font-mono-ay text-[9px] font-bold px-1.5 py-0.5 bg-[#FF4F00] text-[#0A0A09]"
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
                              className="hidden sm:inline-block font-mono-ay text-[10px] font-bold px-1.5 py-0.5 bg-[#FF4F00] text-[#0A0A09]"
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

                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-1.5 py-0.5 border border-[#262623] bg-[#10100E] text-[#F4F3EF]">
                            <span
                              className="inline-block w-2 h-2"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span>{cat.label}</span>
                          </span>
                          <span className="text-[11px] text-[#8E8D86]">
                            {repeatLabel(task)}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => onEditTask(task)}
                        className="w-11 h-11 sm:w-8 sm:h-8 -m-2 sm:m-0 shrink-0 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer"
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
