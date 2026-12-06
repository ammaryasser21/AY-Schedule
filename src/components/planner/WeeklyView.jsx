import { useState } from 'react';
import { BRAND, CATEGORIES, CATEGORY_KEYS, CHIP_DAYS, DAY_NAMES, MONTHS_AR } from '../../constants/brand';
import { fmtTime12, hexToRgba, sortTasksForTimeline, taskAppliesToDate, toDateKey } from '../../utils/date';
import Icon from '../ui/Icon';

export default function WeeklyView({
  weekDays,
  todayKey,
  weekRangeLabel,
  weeklyRows,
  weekMobileMode,
  setWeekMobileMode,
  categoryFilter,
  setCategoryFilter,
  state,
  onSelectDay,
  onToggleDoneForDate,
  onEditTask,
  onCreatePrefillTask,
  onOpenBannerForDay,
  onAddNote,
  onDeleteNote,
}) {
  const [newNote, setNewNote] = useState('');

  const dailyRepeatingTasks = sortTasksForTimeline(
    state.tasks.filter(
      (t) =>
        t.repeat === 'daily' &&
        (categoryFilter === 'all' || t.category === categoryFilter)
    )
  );

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    const txt = newNote.trim();
    if (!txt) return;
    onAddNote(txt);
    setNewNote('');
  };

  return (
    <div className="space-y-4 sm:space-y-5 min-w-0">
      {/* Header + Display Mode Toggle + Category Filter */}
      <section className="bg-[#10100E] border border-[#262623] p-4 sm:p-5 space-y-4 min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black text-[#F4F3EF]">جدول الأسبوع</h2>
          </div>

          <div className="flex items-center border border-[#262623] bg-[#0A0A09] w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setWeekMobileMode('list')}
              aria-pressed={weekMobileMode === 'list'}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 min-h-[44px] text-xs font-bold cursor-pointer ${
                weekMobileMode === 'list' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86] hover:text-[#F4F3EF]'
              }`}
            >
              <Icon name="list" size={14} />
              <span>قائمة الأيام</span>
            </button>
            <button
              type="button"
              onClick={() => setWeekMobileMode('matrix')}
              aria-pressed={weekMobileMode === 'matrix'}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 min-h-[44px] text-xs font-bold border-r border-[#262623] cursor-pointer ${
                weekMobileMode === 'matrix' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86] hover:text-[#F4F3EF]'
              }`}
            >
              <Icon name="grid" size={14} />
              <span>شبكة الأسبوع</span>
            </button>
          </div>
        </div>

        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 border-t border-[#262623]">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            aria-pressed={categoryFilter === 'all'}
            className={`min-h-[44px] px-3 py-1.5 text-xs font-bold border cursor-pointer shrink-0 whitespace-nowrap ${
              categoryFilter === 'all'
                ? 'bg-[#F4F3EF] text-[#0A0A09] border-[#F4F3EF]'
                : 'bg-[#0A0A09] text-[#8E8D86] border-[#262623] hover:text-[#F4F3EF]'
            }`}
          >
            الكل
          </button>
          {CATEGORY_KEYS.map((cid) => {
            const cat = CATEGORIES[cid];
            const active = categoryFilter === cid;
            return (
              <button
                key={cid}
                type="button"
                onClick={() => setCategoryFilter(active ? 'all' : cid)}
                aria-pressed={active}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border cursor-pointer shrink-0 whitespace-nowrap ${
                  active
                    ? 'bg-[#141412] text-[#F4F3EF] border-[#FF4F00]'
                    : 'bg-[#0A0A09] text-[#8E8D86] border-[#262623] hover:text-[#F4F3EF]'
                }`}
              >
                <span className="inline-block w-2 h-2 shrink-0" style={{ backgroundColor: cat.color }} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* MODE A: STACKED DAY CARDS (Daily repeating tasks grouped once at top) */}
      {weekMobileMode === 'list' && (
        <div className="space-y-3 min-w-0">
          {dailyRepeatingTasks.length > 0 && (
            <section className="bg-[#10100E] border border-[#262623] min-w-0">
              <div className="px-4 py-3 bg-[#141412] border-b border-[#262623] flex items-center justify-between">
                <span className="text-sm font-black text-[#F4F3EF]">مهام كل يوم</span>
                <span className="text-xs font-bold text-[#FF4F00]">
                  {dailyRepeatingTasks.length} مهام يومية
                </span>
              </div>
              <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                {dailyRepeatingTasks.map((task) => {
                  const cat = CATEGORIES[task.category] || CATEGORIES.study;
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => onEditTask(task)}
                      className="min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 bg-[#0A0A09] border border-[#262623] hover:border-[#8E8D86] text-right cursor-pointer min-w-0"
                      style={{ borderRightWidth: '3px', borderRightColor: cat.color }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-[#F4F3EF] break-words">
                          {task.title}
                        </div>
                        {task.subtitle && (
                          <div className="text-xs text-[#8E8D86] truncate">{task.subtitle}</div>
                        )}
                      </div>
                      <span dir="ltr" className="font-mono-ay text-xs text-[#8E8D86] shrink-0">
                        {task.time ? fmtTime12(task.time) : task.customTimeLabel || 'أي وقت'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
            {weekDays.map((dd) => {
              const dk = toDateKey(dd);
              const isToday = dk === todayKey;
              const list = sortTasksForTimeline(
                state.tasks.filter(
                  (t) =>
                    t.repeat !== 'daily' &&
                    taskAppliesToDate(t, dd) &&
                    (categoryFilter === 'all' || t.category === categoryFilter)
                )
              );
              const banner =
                categoryFilter === 'all' || categoryFilter === 'match' ? state.banners[dk] : null;
              const doneIds = state.done[dk] || [];

              return (
                <div key={dk} className={`bg-[#10100E] border min-w-0 ${isToday ? 'border-[#FF4F00]' : 'border-[#262623]'}`}>
                  <div
                    onClick={() => onSelectDay(dd)}
                    className="px-4 py-3 bg-[#141412] border-b border-[#262623] flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-[#F4F3EF]">{DAY_NAMES[dd.getDay()]}</span>
                      {isToday && (
                        <span className="text-xs font-bold px-1.5 py-0.5 bg-[#FF4F00] text-[#0A0A09] leading-none">
                          اليوم
                        </span>
                      )}
                    </div>
                    <span dir="ltr" className="font-mono-ay text-xs text-[#8E8D86]">
                      {dd.getDate()}/{dd.getMonth() + 1}
                    </span>
                  </div>

                  <div className="p-3 space-y-2">
                    {banner && (
                      <div
                        className="px-3 py-2 border flex items-center justify-between gap-2 text-xs"
                        style={{
                          backgroundColor: hexToRgba(banner.color || BRAND.bannerAccent, 0.12),
                          borderColor: hexToRgba(banner.color || BRAND.bannerAccent, 0.4),
                        }}
                      >
                        <span className="font-bold text-[#F4F3EF] break-words min-w-0">{banner.title}</span>
                        {banner.time && (
                          <span dir="ltr" className="font-mono-ay font-bold shrink-0" style={{ color: banner.color || BRAND.bannerAccent }}>
                            {fmtTime12(banner.time)}
                          </span>
                        )}
                      </div>
                    )}

                    {list.length === 0 && !banner ? (
                      <p className="text-xs text-[#8E8D86] py-2 text-center">
                        {dailyRepeatingTasks.length > 0 ? 'لا توجد مهام إضافية' : 'لا توجد مهام'}
                      </p>
                    ) : (
                      list.map((task) => {
                        const cat = CATEGORIES[task.category] || CATEGORIES.study;
                        const isDone = doneIds.includes(task.id);
                        return (
                          <div
                            key={task.id}
                            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#0A0A09] border border-[#262623] hover:border-[#8E8D86] min-w-0"
                            style={{ borderRightWidth: '3px', borderRightColor: cat.color }}
                          >
                            {onToggleDoneForDate && (
                              <button
                                type="button"
                                onClick={() => onToggleDoneForDate(dk, task.id)}
                                aria-pressed={isDone}
                                aria-label={isDone ? `إلغاء إكمال ${task.title}` : `تحديد ${task.title} كمكتمل`}
                                className="w-11 h-11 -my-1.5 -mr-1.5 shrink-0 flex items-center justify-center cursor-pointer"
                              >
                                <span
                                  className="w-4 h-4 border flex items-center justify-center transition-colors"
                                  style={{
                                    borderColor: isDone ? cat.color : '#262623',
                                    backgroundColor: isDone ? cat.color : 'transparent',
                                  }}
                                >
                                  {isDone && <Icon name="check" size={11} className="text-[#0A0A09]" />}
                                </span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditTask(task)}
                              className="flex-1 min-h-[44px] flex items-center justify-between gap-2 min-w-0 text-right py-1 cursor-pointer"
                            >
                              <div className="min-w-0 flex-1">
                                <div className={`text-xs sm:text-sm font-bold break-words ${isDone ? 'line-through text-[#8E8D86]' : 'text-[#F4F3EF]'}`}>
                                  {task.title}
                                </div>
                                {task.subtitle && <div className="text-xs text-[#8E8D86] truncate">{task.subtitle}</div>}
                              </div>
                              <span dir="ltr" className="font-mono-ay text-xs text-[#8E8D86] shrink-0">
                                {task.time ? fmtTime12(task.time) : task.customTimeLabel || 'أي وقت'}
                              </span>
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE B: FULL 7-DAY × TIME MATRIX WITH STICKY TIME COLUMN */}
      {weekMobileMode === 'matrix' && (
        <section className="bg-[#10100E] border border-[#262623] overflow-x-auto">
          <table className="w-full min-w-[860px] table-fixed border-collapse">
            <colgroup>
              <col style={{ width: '88px' }} />
              {weekDays.map((dd) => <col key={toDateKey(dd)} />)}
            </colgroup>

            <thead>
              <tr className="bg-[#141412] border-b border-[#262623]">
                <th className="sticky right-0 z-10 bg-[#141412] p-3 text-center text-xs font-black text-[#F4F3EF] border-l border-[#262623] whitespace-nowrap">
                  الساعة
                </th>
                {weekDays.map((dd) => {
                  const dk = toDateKey(dd);
                  const isToday = dk === todayKey;
                  return (
                    <th
                      key={dk}
                      onClick={() => onSelectDay(dd)}
                      className="p-2.5 text-center border-l border-[#262623] last:border-l-0 cursor-pointer hover:bg-[#1A1A17]"
                      style={{ borderTop: isToday ? `2px solid ${BRAND.orange}` : '2px solid transparent' }}
                    >
                      <div className={`text-xs font-black truncate ${isToday ? 'text-[#FF4F00]' : 'text-[#F4F3EF]'}`}>
                        {CHIP_DAYS[dd.getDay()]}
                      </div>
                      <div className="text-xs font-normal text-[#8E8D86] mt-0.5 truncate">
                        {dd.getDate()} {MONTHS_AR[dd.getMonth()]}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody>
              {weeklyRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-sm text-[#8E8D86]">
                    لا توجد مهام مطابقة للتصفية الحالية في هذا الأسبوع.
                  </td>
                </tr>
              ) : (
                weeklyRows.map((slot) => (
                  <tr key={slot} className="border-b border-[#262623] last:border-b-0">
                    <td className="sticky right-0 z-10 p-2 text-center bg-[#0A0A09] border-l border-[#262623] whitespace-nowrap align-middle">
                      {slot === '__UNTIMED__' ? (
                        <span className="text-xs font-bold text-[#8E8D86]">أي وقت</span>
                      ) : (
                        <span dir="ltr" className="inline-block font-mono-ay text-xs font-bold text-[#F4F3EF]">
                          {fmtTime12(slot)}
                        </span>
                      )}
                    </td>

                    {weekDays.map((dd) => {
                      const dk = toDateKey(dd);
                      const cellTasks = state.tasks.filter((t) => {
                        if (!taskAppliesToDate(t, dd)) return false;
                        if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
                        return slot === '__UNTIMED__' ? !t.time : t.time === slot;
                      });
                      const banner =
                        slot !== '__UNTIMED__' &&
                        (categoryFilter === 'all' || categoryFilter === 'match') &&
                        state.banners[dk]?.time === slot
                          ? state.banners[dk]
                          : null;
                      const isEmpty = cellTasks.length === 0 && !banner;

                      return (
                        <td
                          key={dk}
                          onClick={() => {
                            if (isEmpty) {
                              onCreatePrefillTask({
                                repeat: 'once',
                                date: dk,
                                time: slot === '__UNTIMED__' ? null : slot,
                                customTimeLabel: slot === '__UNTIMED__' ? 'أي وقت' : null,
                              });
                            }
                          }}
                          className={`p-1.5 align-top border-l border-[#262623] last:border-l-0 bg-[#0A0A09] overflow-hidden ${
                            isEmpty ? 'cursor-pointer hover:bg-[#141412]' : ''
                          }`}
                        >
                          <div className="flex flex-col gap-1.5 min-w-0 overflow-hidden">
                            {cellTasks.map((task) => {
                              const cat = CATEGORIES[task.category] || CATEGORIES.study;
                              return (
                                <button
                                  key={task.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditTask(task);
                                  }}
                                  className="w-full min-w-0 overflow-hidden text-right px-2 py-1.5 cursor-pointer block"
                                  style={{
                                    backgroundColor: hexToRgba(cat.color, 0.14),
                                    borderRight: `3px solid ${cat.color}`,
                                  }}
                                >
                                  <div className="text-[12px] font-bold leading-snug break-words line-clamp-2" style={{ color: cat.color }}>
                                    {task.title}
                                  </div>
                                  {task.subtitle && (
                                    <div className="text-xs text-[#C9CDC2] truncate mt-0.5">{task.subtitle}</div>
                                  )}
                                </button>
                              );
                            })}

                            {banner && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenBannerForDay(dd);
                                }}
                                className="w-full min-w-0 overflow-hidden text-right px-2 py-1.5 cursor-pointer block"
                                style={{
                                  backgroundColor: hexToRgba(banner.color || BRAND.bannerAccent, 0.14),
                                  borderRight: `3px solid ${banner.color || BRAND.bannerAccent}`,
                                }}
                              >
                                <div className="text-[12px] font-bold leading-snug truncate" style={{ color: banner.color || BRAND.bannerAccent }}>
                                  ماتش
                                </div>
                                <div className="text-xs text-[#C9CDC2] truncate mt-0.5">{banner.title}</div>
                              </button>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {/* Editable Weekly Notes */}
      <section className="bg-[#10100E] border border-[#262623] p-4 sm:p-5 space-y-3.5 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-[#F4F3EF]">
              ملاحظات الأسبوع ({state.weeklyNotes.length})
            </h3>
          </div>
          <span className="text-xs text-[#8E8D86]">تظهر أسفل صورة جدول الأسبوع</span>
        </div>

        {state.weeklyNotes.length > 0 && (
          <ul className="space-y-2">
            {state.weeklyNotes.map((note, idx) => (
              <li key={idx} className="flex items-center justify-between gap-2 bg-[#0A0A09] border border-[#262623] pr-3 pl-1 py-1 text-xs sm:text-sm text-[#F4F3EF] min-w-0">
                <span className="leading-relaxed break-words min-w-0 py-1.5">· {note}</span>
                <button
                  type="button"
                  onClick={() => onDeleteNote(idx)}
                  className="text-[#8E8D86] hover:text-[#FF4F00] w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="حذف الملاحظة"
                >
                  <Icon name="close" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleNoteSubmit} className="flex gap-2">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="أضف ملاحظة أسبوعية..."
            className="flex-1 min-w-0 min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-3 py-2 text-base text-[#F4F3EF] placeholder:text-[#8E8D86]"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 py-2 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] shrink-0 cursor-pointer"
          >
            إضافة
          </button>
        </form>
      </section>
    </div>
  );
}