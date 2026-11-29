import { BRAND, CHIP_DAYS, MONTHS_AR } from '../../constants/brand';
import { addDays, taskAppliesToDate, toDateKey } from '../../utils/date';
import Icon from '../ui/Icon';

export default function WeekStrip({
  weekDays,
  selectedDate,
  selectedKey,
  todayKey,
  tasks,
  weekRangeLabel,
  onSelectDate,
}) {
  return (
    <section className="bg-[#10100E] border border-[#262623] p-3 sm:p-4 space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onSelectDate(addDays(selectedDate, -7))}
            className="w-9 h-9 flex items-center justify-center bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] cursor-pointer"
            aria-label="الأسبوع السابق"
          >
            <Icon name="chevronRight" size={14} />
          </button>
          <button
            onClick={() => onSelectDate(new Date())}
            className="h-9 px-3 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] cursor-pointer"
          >
            اليوم
          </button>
          <button
            onClick={() => onSelectDate(addDays(selectedDate, 7))}
            className="w-9 h-9 flex items-center justify-center bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] cursor-pointer"
            aria-label="الأسبوع القادم"
          >
            <Icon name="chevronLeft" size={14} />
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#8E8D86] min-w-0">
          <span className="font-bold text-[#F4F3EF] truncate">
            {MONTHS_AR[selectedDate.getMonth()]} {selectedDate.getFullYear()}
          </span>
          <span dir="ltr" className="font-mono-ay text-[11px] hidden sm:inline-block">
            // {weekRangeLabel}
          </span>
        </div>
      </div>

      <div className="flex overflow-x-auto gap-1.5 snap-x snap-mandatory pb-1 no-scrollbar md:grid md:grid-cols-7 md:overflow-visible md:pb-0 pt-2 border-t border-[#262623]">
        {weekDays.map((dd) => {
          const dk = toDateKey(dd);
          const isSelected = dk === selectedKey;
          const isToday = dk === todayKey;
          const count = tasks.filter((t) => taskAppliesToDate(t, dd)).length;

          return (
            <button
              key={dk}
              onClick={() => onSelectDate(dd)}
              className={`min-w-[78px] shrink-0 snap-center md:min-w-0 py-2.5 px-2 text-center border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#FF4F00] border-[#FF4F00] text-[#0A0A09]'
                  : isToday
                  ? 'bg-[#141412] border-[#F4F3EF] text-[#F4F3EF]'
                  : 'bg-[#0A0A09] border-[#262623] text-[#8E8D86] hover:text-[#F4F3EF] hover:border-[#8E8D86]'
              }`}
            >
              <div className="text-xs font-bold truncate">{CHIP_DAYS[dd.getDay()]}</div>
              <div dir="ltr" className="font-display-ay text-sm font-bold mt-0.5 inline-block">
                {dd.getDate()}
              </div>
              <div className="mt-1 flex justify-center">
                <span
                  className="inline-block w-1.5 h-1.5"
                  style={{
                    backgroundColor:
                      count === 0 ? 'transparent' : isSelected ? BRAND.bg : BRAND.orange,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}