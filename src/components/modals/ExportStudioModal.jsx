import { useState, useEffect, useRef } from 'react';
import { BRAND } from '../../constants/brand';
import { fetchPrayerTimesForLocation } from '../../services/prayerTimes';
import { canvasToBlob, renderDailyCanvas, renderWeeklyMatrixCanvas } from '../../utils/canvasExport';
import { addDays, startOfSaturdayWeek, taskAppliesToDate, toDateKey } from '../../utils/date';
import ModalDialog from '../ui/ModalDialog';
import Icon from '../ui/Icon';

function SquareToggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between px-3 py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#8E8D86] text-xs font-bold text-[#F4F3EF] cursor-pointer"
    >
      <span>{label}</span>
      <span
        className="w-4 h-4 border flex items-center justify-center"
        style={{
          borderColor: checked ? BRAND.orange : BRAND.line,
          backgroundColor: checked ? BRAND.orange : 'transparent',
        }}
      >
        {checked && <Icon name="check" size={11} className="text-[#0A0A09]" />}
      </span>
    </button>
  );
}

export default function ExportStudioModal({ selectedDate, state, prayerTimes, onClose, onToast }) {
  const [mode, setMode] = useState('daily');
  const [theme, setTheme] = useState('dark');
  const [showPrayer, setShowPrayer] = useState(true);
  const [showBanner, setShowBanner] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [previewUrl, setPreviewUrl] = useState('');
  const [rendering, setRendering] = useState(false);
  const [batching, setBatching] = useState(false);

  const canvasRef = useRef(null);
  const selectedKey = toDateKey(selectedDate);

  useEffect(() => {
    let cancelled = false;
    const build = async () => {
      setRendering(true);
      try {
        const cv =
          mode === 'daily'
            ? await renderDailyCanvas({
                date: selectedDate,
                tasks: state.tasks.filter((t) => taskAppliesToDate(t, selectedDate)),
                banner: state.banners[selectedKey] || null,
                prayerTimes,
                options: { showPrayer, showBanner },
                mode: 'daily',
                theme,
              })
            : await renderWeeklyMatrixCanvas({
                anchorDate: selectedDate,
                tasks: state.tasks,
                banners: state.banners,
                weeklyNotes: state.weeklyNotes,
                options: { showNotes },
                theme,
              });
        if (!cancelled) {
          canvasRef.current = cv;
          setPreviewUrl(cv.toDataURL('image/png'));
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    };
    build();
    return () => {
      cancelled = true;
    };
  }, [mode, theme, selectedDate, selectedKey, state, prayerTimes, showPrayer, showBanner, showNotes]);

  const handleDownloadSingle = async () => {
    if (!canvasRef.current) return;
    const blob = await canvasToBlob(canvasRef.current);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      mode === 'daily'
        ? `jadwali-daily-${theme}-${selectedKey}.png`
        : `jadwali-weekly-${theme}-${selectedKey}.png`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('تم تحميل الصورة بدقة 1080×1350');
  };

  const handleShareSingle = async () => {
    if (!canvasRef.current) return;
    const blob = await canvasToBlob(canvasRef.current);
    if (!blob) return;
    const name =
      mode === 'daily'
        ? `jadwali-daily-${theme}-${selectedKey}.png`
        : `jadwali-weekly-${theme}-${selectedKey}.png`;
    const file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'جدولي' });
        onToast('تمت المشاركة');
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return;
      }
    }
    handleDownloadSingle();
  };

  const handleDownloadPack8 = async () => {
    setBatching(true);
    onToast('جاري تجهيز حزمة الأسبوع (8 صور)...');
    try {
      const satStart = startOfSaturdayWeek(selectedDate);
      const items = [];
      const overviewCv = await renderWeeklyMatrixCanvas({
        anchorDate: selectedDate,
        tasks: state.tasks,
        banners: state.banners,
        weeklyNotes: state.weeklyNotes,
        options: { showNotes },
        theme,
      });
      items.push({ blob: await canvasToBlob(overviewCv), name: `jadwali-week-1-${theme}-overview.png` });

      for (let i = 0; i < 7; i++) {
        const dd = addDays(satStart, i);
        const dk = toDateKey(dd);
        const pRes = showPrayer ? await fetchPrayerTimesForLocation(dd) : { times: [] };
        const dayCv = await renderDailyCanvas({
          date: dd,
          tasks: state.tasks.filter((t) => taskAppliesToDate(t, dd)),
          banner: state.banners[dk] || null,
          prayerTimes: pRes.times,
          options: { showPrayer, showBanner },
          mode: 'week',
          pageNum: i + 2,
          theme,
        });
        items.push({ blob: await canvasToBlob(dayCv), name: `jadwali-week-${i + 2}-${theme}-${dk}.png` });
      }

      const files = items.map((x) => new File([x.blob], x.name, { type: 'image/png' }));
      if (navigator.canShare?.({ files })) {
        try {
          await navigator.share({ files, title: 'خطة الأسبوع — جدولي' });
          onToast('تمت مشاركة الحزمة (8 صور)');
          return;
        } catch (e) {
          if (e?.name === 'AbortError') return;
        }
      }

      for (const item of items) {
        const url = URL.createObjectURL(item.blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = item.name;
        a.click();
        URL.revokeObjectURL(url);
        await new Promise((r) => setTimeout(r, 350));
      }
      onToast('تم تحميل حزمة الأسبوع كاملة (8 صور)');
    } catch {
      onToast('حدث خطأ أثناء تصدير الحزمة', 'err');
    } finally {
      setBatching(false);
    }
  };

  return (
    <ModalDialog backdropClassName="bg-black/85" labelledBy="export-studio-title" onClose={onClose}>
      <div className="w-full sm:max-w-4xl bg-[#10100E] border-t sm:border border-[#262623] max-h-[94dvh] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623] shrink-0">
          <div>
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#FF4F00] uppercase block">
              [ 03 // EXPORT STUDIO — 1080×1350 PNG ]
            </span>
            <h2 id="export-studio-title" className="text-base font-black text-[#F4F3EF]">
              استوديو تصدير الصور
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer"
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="flex flex-col md:grid md:grid-cols-12">
            <div className="md:col-span-5 p-4 sm:p-5 border-b md:border-b-0 md:border-l border-[#262623] flex flex-col justify-between gap-4 shrink-0">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#8E8D86] mb-2">قالب التصدير</label>
                <div className="grid grid-cols-2 border border-[#262623] bg-[#0A0A09]">
                  <button
                    type="button"
                    onClick={() => setMode('daily')}
                    className={`py-2.5 text-xs font-bold cursor-pointer ${
                      mode === 'daily' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'
                    }`}
                  >
                    صورة اليوم
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('week')}
                    className={`py-2.5 text-xs font-bold border-r border-[#262623] cursor-pointer ${
                      mode === 'week' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'
                    }`}
                  >
                    نظرة الأسبوع
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#8E8D86] mb-2">مظهر الصورة</label>
                <div className="grid grid-cols-2 border border-[#262623] bg-[#0A0A09]">
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`py-2.5 text-xs font-bold cursor-pointer ${
                      theme === 'dark' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'
                    }`}
                  >
                    داكن (Dark)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`py-2.5 text-xs font-bold border-r border-[#262623] cursor-pointer ${
                      theme === 'light' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'
                    }`}
                  >
                    فاتح (Light)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#8E8D86]">طبقات التصميم</label>
                {mode === 'daily' ? (
                  <>
                    <SquareToggle label="شريط الصلاة" checked={showPrayer} onChange={setShowPrayer} />
                    <SquareToggle label="البانر المميز" checked={showBanner} onChange={setShowBanner} />
                  </>
                ) : (
                  <SquareToggle label="ملاحظات الأسبوع" checked={showNotes} onChange={setShowNotes} />
                )}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#262623]">
              <button
                type="button"
                onClick={handleDownloadSingle}
                disabled={rendering}
                className="w-full py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Icon name="download" size={15} />
                <span>تحميل الصورة (PNG)</span>
              </button>
              <button
                type="button"
                onClick={handleShareSingle}
                disabled={rendering}
                className="w-full py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Icon name="share" size={14} />
                <span>مشاركة مباشرة</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPack8}
                disabled={batching}
                className="w-full py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Icon name="layers" size={14} accent />
                <span>{batching ? 'جاري التجهيز...' : 'حزمة الأسبوع (8 صور)'}</span>
              </button>
            </div>
          </div>

            <div className="md:col-span-7 p-4 sm:p-6 bg-[#0A0A09] flex items-center justify-center shrink-0 overflow-hidden pb-[calc(20px+env(safe-area-inset-bottom))]">
              {rendering || !previewUrl ? (
                <span dir="ltr" className="font-mono-ay text-xs text-[#8E8D86]">
                  RENDERING 1080×1350...
                </span>
              ) : (
                <img
                  src={previewUrl}
                  alt="معاينة التصدير"
                  className="w-full max-w-[320px] sm:max-w-[380px] md:w-auto md:max-w-full md:max-h-[68vh] h-auto border border-[#262623] object-contain"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}