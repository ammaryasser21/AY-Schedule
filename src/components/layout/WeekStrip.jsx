import { BRAND, CHIP_DAYS, DAY_NAMES, MONTHS_AR } from '../../constants/brand';
import { addDays, taskAppliesToDate, toDateKey } from '../../utils/date';
import Icon from '../ui/Icon';

const MOBILE_CHIP_DAYS = ['أحد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'];

export default function WeekStrip({
  weekDays,
  selectedDate,
  selectedKey,
  todayKey,
  tasks,
  weekRangeLabel,
  onSelectDate,
  activeView = 'day',
  doneCount = 0,
  totalCount = 0,
  progressPct = 0,
}) {
  const isViewingToday = selectedKey === todayKey;

  return (
    <section
      aria-label="أيام الأسبوع"
      className="bg-[#10100E] border border-[#262623] min-w-0"
    >
      <div className="p-2 sm:p-3 space-y-2 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onSelectDate(addDays(selectedDate, -7))}
              className="w-11 h-11 flex items-center justify-center bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] cursor-pointer"
              aria-label="الأسبوع السابق"
            >
              <Icon name="chevronRight" size={14} />
            </button>
            <button
              type="button"
              onClick={() => onSelectDate(addDays(selectedDate, 7))}
              className="w-11 h-11 flex items-center justify-center bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] cursor-pointer"
              aria-label="الأسبوع القادم"
            >
              <Icon name="chevronLeft" size={14} />
            </button>
            {!isViewingToday && (
              <button
                type="button"
                onClick={() => onSelectDate(new Date())}
                className="min-h-[44px] px-2.5 bg-[#0A0A09] border border-[#FF4F00] text-xs font-bold text-[#FF4F00] hover:bg-[#FF4F00] hover:text-[#0A0A09] transition-colors cursor-pointer whitespace-nowrap"
              >
                العودة لليوم
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-[#8E8D86] min-w-0">
            <div className="min-w-0 text-left">
              {activeView === 'week' ? (
                <div className="font-bold text-[#F4F3EF] truncate">
                  <span>
                    {MONTHS_AR[selectedDate.getMonth()]} {selectedDate.getFullYear()}
                  </span>
                  <span dir="ltr" className="font-mono-ay text-xs text-[#8E8D86] mr-2 inline-block">
                    {weekRangeLabel}
                  </span>
                </div>
              ) : (
                <>
                  <div className="font-bold text-[#F4F3EF] truncate">
                    <span className="lg:hidden">
                      {DAY_NAMES[selectedDate.getDay()]} {selectedDate.getDate()} {MONTHS_AR[selectedDate.getMonth()]}
                    </span>
                    <span className="hidden lg:inline">
                      {MONTHS_AR[selectedDate.getMonth()]} {selectedDate.getFullYear()}
                    </span>
                  </div>
                  <div dir="ltr" className="lg:hidden font-mono-ay text-xs text-[#8E8D86] leading-tight">
                    <span className="text-[#FF4F00] font-bold">{progressPct}%</span>
                    {' · '}
                    {doneCount}/{totalCount}
                  </div>
                </>
              )}
            </div>
            {activeView === 'day' && (
              <span dir="ltr" className="font-mono-ay text-xs hidden lg:inline-block shrink-0">
                {weekRangeLabel}
              </span>
            )}
          </div>
        </div>

        {activeView === 'day' && (
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5 pt-2 border-t border-[#262623]">
          {weekDays.map((dd) => {
            const dk = toDateKey(dd);
            const isSelected = dk === selectedKey;
            const isToday = dk === todayKey;
            const count = tasks.filter((t) => taskAppliesToDate(t, dd)).length;

            return (
              <button
                key={dk}
                type="button"
                onClick={() => onSelectDate(dd)}
                aria-pressed={isSelected}
                aria-current={isToday ? 'date' : undefined}
                aria-label={`${DAY_NAMES[dd.getDay()]} ${dd.getDate()} ${MONTHS_AR[dd.getMonth()]}`}
                className={`min-w-0 min-h-[54px] py-1.5 px-0.5 sm:py-2 sm:px-2 flex flex-col items-center justify-center text-center border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#FF4F00] border-[#FF4F00] text-[#0A0A09]'
                    : isToday
                    ? 'bg-[#141412] border-[#F4F3EF] text-[#F4F3EF]'
                    : 'bg-[#0A0A09] border-[#262623] text-[#8E8D86] hover:text-[#F4F3EF] hover:border-[#8E8D86]'
                }`}
              >
                <span className="sm:hidden text-xs font-bold leading-tight truncate max-w-full">
                  {MOBILE_CHIP_DAYS[dd.getDay()]}
                </span>
                <span className="hidden sm:inline text-xs font-bold leading-tight truncate max-w-full">
                  {CHIP_DAYS[dd.getDay()]}
                </span>
                <span dir="ltr" className="font-display-ay text-sm font-bold leading-none mt-1">
                  {dd.getDate()}
                </span>
                <span
                  className="inline-block w-1.5 h-1.5 mt-1"
                  style={{
                    backgroundColor:
                      count === 0 ? 'transparent' : isSelected ? BRAND.bg : BRAND.orange,
                  }}
                />
              </button>
            );
          })}
          </div>
        )}
      </div>

      {/* Thin daily progress bar merged into the mobile/tablet day strip header */}
      {activeView === 'day' && (
        <div
          role="progressbar"
          aria-label="نسبة إنجاز مهام اليوم"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="lg:hidden w-full h-1.5 bg-[#262623]"
        >
          <div
            className="h-full bg-[#FF4F00] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </section>
  );
}
