import { useState } from 'react';
import { CATEGORIES, CATEGORY_KEYS, CHIP_DAYS, TIME_LABEL_PRESETS } from '../../constants/brand';
import { makeId } from '../../utils/date';
import Icon from '../ui/Icon';

export default function TaskModal({ initialTask, prefill, defaultDate, onClose, onSave, onDelete }) {
  const isEdit = Boolean(initialTask);
  const [title, setTitle] = useState(initialTask?.title || '');
  const [subtitle, setSubtitle] = useState(initialTask?.subtitle || '');
  const [timeMode, setTimeMode] = useState(() => {
    if (initialTask) return initialTask.time ? 'fixed' : 'label';
    if (prefill?.time) return 'fixed';
    if (prefill?.customTimeLabel) return 'label';
    return 'fixed';
  });
  const [time, setTime] = useState(initialTask?.time || prefill?.time || '18:00');
  const [customTimeLabel, setCustomTimeLabel] = useState(initialTask?.customTimeLabel || prefill?.customTimeLabel || 'اختياري');
  const [category, setCategory] = useState(initialTask?.category || 'study');
  const [repeat, setRepeat] = useState(initialTask?.repeat || prefill?.repeat || 'daily');
  const [days, setDays] = useState(initialTask?.days || [6, 0, 1, 2, 3, 4, 5]);
  const [date, setDate] = useState(initialTask?.date || prefill?.date || defaultDate);
  const [err, setErr] = useState('');

  const toggleDay = (dIdx) => {
    setDays((prev) => (prev.includes(dIdx) ? prev.filter((x) => x !== dIdx) : [...prev, dIdx]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return setErr('يرجى كتابة اسم المهمة أولاً.');
    if (repeat === 'days' && days.length === 0) return setErr('يرجى اختيار يوم واحد على الأقل.');
    if (repeat === 'once' && !date) return setErr('يرجى تحديد تاريخ المهمة.');

    onSave(
      {
        id: initialTask?.id || makeId(),
        title: title.trim(),
        subtitle: subtitle.trim(),
        time: timeMode === 'fixed' ? time || null : null,
        customTimeLabel: timeMode === 'label' ? customTimeLabel.trim() || 'اختياري' : null,
        category,
        repeat,
        days: repeat === 'days' ? days : [],
        date: repeat === 'once' ? date : null,
      },
      isEdit
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <form onSubmit={handleSubmit} className="w-full sm:max-w-lg bg-[#10100E] border-t sm:border border-[#262623] max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623] shrink-0">
          <div>
            <span dir="ltr" className="font-mono-ay text-[10px] tracking-widest text-[#FF4F00] uppercase block">
              [ {isEdit ? 'EDIT_TASK' : 'NEW_TASK'} ]
            </span>
            <h2 className="text-base font-black text-[#F4F3EF]">{isEdit ? 'تعديل المهمة' : 'مهمة جديدة'}</h2>
          </div>
          <button type="button" onClick={onClose} className="w-10 h-10 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer" aria-label="إغلاق">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {err && <div className="p-2.5 bg-[#0A0A09] border border-[#FF4F00] text-xs text-[#F4F3EF]">{err}</div>}

          <div>
            <label className="block text-xs font-bold text-[#8E8D86] mb-1.5">اسم المهمة</label>
            <input
              type="text"
              value={title}
              onChange={(e) => { setTitle(e.target.value); setErr(''); }}
              placeholder="مثال: جلسة عمل مركزة"
              autoFocus
              className="w-full bg-[#0A0A09] border border-[#262623] focus:border-[#F4F3EF] px-3.5 py-2.5 text-sm text-[#F4F3EF] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8E8D86] mb-1.5">تفاصيل إضافية (اختياري)</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="مثال: إنجاز المرحلة الأولى"
              className="w-full bg-[#0A0A09] border border-[#262623] focus:border-[#F4F3EF] px-3.5 py-2.5 text-sm text-[#F4F3EF] outline-none"
            />
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-[#8E8D86]">التوقيت</label>
            <div className="grid grid-cols-2 border border-[#262623] bg-[#0A0A09]">
              <button type="button" onClick={() => setTimeMode('fixed')} className={`py-2.5 text-xs font-bold cursor-pointer ${timeMode === 'fixed' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'}`}>
                وقت محدد
              </button>
              <button type="button" onClick={() => setTimeMode('label')} className={`py-2.5 text-xs font-bold border-r border-[#262623] cursor-pointer ${timeMode === 'label' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'}`}>
                تسمية مرنة
              </button>
            </div>

            {timeMode === 'fixed' ? (
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                dir="ltr"
                className="w-full bg-[#0A0A09] border border-[#262623] focus:border-[#F4F3EF] px-3.5 py-2.5 text-sm font-mono-ay text-[#F4F3EF] outline-none [color-scheme:dark]"
              />
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {TIME_LABEL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomTimeLabel(preset)}
                      className={`py-2 px-2 text-xs font-bold border cursor-pointer ${
                        customTimeLabel === preset
                          ? 'bg-[#FF4F00] border-[#FF4F00] text-[#0A0A09]'
                          : 'bg-[#0A0A09] border-[#262623] text-[#8E8D86] hover:text-[#F4F3EF]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={customTimeLabel}
                  onChange={(e) => setCustomTimeLabel(e.target.value)}
                  placeholder="أو اكتب توقيت مخصص..."
                  className="w-full bg-[#0A0A09] border border-[#262623] focus:border-[#F4F3EF] px-3.5 py-2 text-xs text-[#F4F3EF] outline-none"
                />
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-[#8E8D86]">التكرار</label>
            <div className="grid grid-cols-3 border border-[#262623] bg-[#0A0A09]">
              {[
                { id: 'daily', lbl: 'كل يوم' },
                { id: 'days', lbl: 'أيام معينة' },
                { id: 'once', lbl: 'مرة واحدة' },
              ].map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRepeat(opt.id)}
                  className={`py-2.5 text-xs font-bold cursor-pointer ${idx > 0 ? 'border-r border-[#262623]' : ''} ${repeat === opt.id ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'}`}
                >
                  {opt.lbl}
                </button>
              ))}
            </div>

            {repeat === 'days' && (
              <div className="grid grid-cols-7 gap-1">
                {[6, 0, 1, 2, 3, 4, 5].map((dIdx) => {
                  const sel = days.includes(dIdx);
                  return (
                    <button
                      key={dIdx}
                      type="button"
                      onClick={() => toggleDay(dIdx)}
                      className={`py-2.5 text-[11px] font-bold border cursor-pointer ${
                        sel ? 'bg-[#FF4F00] border-[#FF4F00] text-[#0A0A09]' : 'bg-[#0A0A09] border-[#262623] text-[#8E8D86]'
                      }`}
                    >
                      {CHIP_DAYS[dIdx]}
                    </button>
                  );
                })}
              </div>
            )}

            {repeat === 'once' && (
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                dir="ltr"
                className="w-full bg-[#0A0A09] border border-[#262623] focus:border-[#F4F3EF] px-3.5 py-2.5 text-sm font-mono-ay text-[#F4F3EF] outline-none [color-scheme:dark]"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8E8D86] mb-1.5">التصنيف</label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_KEYS.map((cid) => {
                const cat = CATEGORIES[cid];
                const active = category === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setCategory(cid)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold border cursor-pointer ${
                      active ? 'bg-[#141412] border-[#FF4F00] text-[#F4F3EF]' : 'bg-[#0A0A09] border-[#262623] text-[#8E8D86] hover:text-[#F4F3EF]'
                    }`}
                  >
                    <span className="inline-block w-2 h-2 shrink-0" style={{ backgroundColor: cat.color }} />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 sm:px-5 border-t border-[#262623] bg-[#0A0A09] flex items-center gap-2 shrink-0 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <button type="submit" className="flex-1 py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-sm cursor-pointer">
            {isEdit ? 'حفظ التعديلات' : 'حفظ المهمة'}
          </button>
          {isEdit && (
            <button
              type="button"
              onClick={() => onDelete(initialTask.id)}
              className="px-4 py-3 bg-[#10100E] border border-[#262623] hover:border-[#FF4F00] text-[#FF4F00] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Icon name="trash" size={15} />
              <span>حذف</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}