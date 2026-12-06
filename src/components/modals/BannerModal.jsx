import { useState } from 'react';
import { BRAND } from '../../constants/brand';
import ModalDialog from '../ui/ModalDialog';
import Icon from '../ui/Icon';

export default function BannerModal({ initialBanner, dateLabel, onClose, onSave }) {
  const [title, setTitle] = useState(initialBanner?.title || '');
  const [subtitle, setSubtitle] = useState(initialBanner?.subtitle || '');
  const [time, setTime] = useState(initialBanner?.time || '22:00');
  const [color, setColor] = useState(initialBanner?.color || BRAND.bannerAccent);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return onSave(null);
    onSave({
      title: title.trim().slice(0, 80),
      subtitle: subtitle.trim().slice(0, 200),
      time: time || null,
      color,
    });
  };

  return (
    <ModalDialog labelledBy="banner-modal-title" onClose={onClose}>
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-[#10100E] border-t sm:border border-[#262623] max-h-[92dvh] flex flex-col"
      >
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623] shrink-0">
          <div>
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#FF4F00] uppercase block">
              [ FEATURED_BANNER ]
            </span>
            <h2 id="banner-modal-title" className="text-base font-black text-[#F4F3EF]">
              الحدث المميز — {dateLabel}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer"
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-bold text-[#8E8D86] mb-1.5">العنوان الرئيسي</label>
            <input
              type="text"
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: اجتماع مهم أو مناسبة اليوم"
              autoFocus
              className="w-full min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-3.5 py-2.5 text-base text-[#F4F3EF]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8E8D86] mb-1.5">الوصف الفرعي (اختياري)</label>
            <input
              type="text"
              maxLength={200}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="مثال: تفاصيل مختصرة أو المكان"
              className="w-full min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-3.5 py-2.5 text-base text-[#F4F3EF]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8E8D86] mb-1.5">التوقيت</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              dir="ltr"
              className="w-full min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-3.5 py-2.5 text-base font-mono-ay text-[#F4F3EF] [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#8E8D86] mb-1.5">اللون المميز</label>
            <div className="flex items-center gap-2">
              {['#9DCB78', '#FF4F00', '#6DCAC3', '#79AFFF', '#D6ACFF'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-pressed={color === c}
                  className="w-11 h-11 border cursor-pointer"
                  style={{
                    backgroundColor: c,
                    borderColor: color === c ? BRAND.ink : 'transparent',
                    borderWidth: color === c ? '2px' : '1px',
                  }}
                  aria-label={c}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 sm:px-5 border-t border-[#262623] bg-[#0A0A09] flex items-center gap-2 shrink-0 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <button
            type="submit"
            className="flex-1 min-h-[44px] py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-sm cursor-pointer"
          >
            حفظ البانر
          </button>
          {initialBanner && (
            <button
              type="button"
              onClick={() => onSave(null)}
              className="min-h-[44px] px-4 py-3 bg-[#10100E] border border-[#262623] hover:border-[#FF4F00] text-[#FF4F00] font-bold text-xs cursor-pointer"
            >
              إزالة
            </button>
          )}
        </div>
      </form>
    </ModalDialog>
  );
}