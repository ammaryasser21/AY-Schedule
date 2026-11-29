import { useState } from 'react';
import { BRAND } from '../../constants/brand';
import { IS_CLOUD_ENABLED, supabaseApi } from '../../services/supabase';
import Icon from '../ui/Icon';

export default function AccountModal({
  session,
  syncStatus,
  onAuthSuccess,
  onSignedOut,
  onManualSync,
  onExportJSON,
  onImportJSON,
  onClose,
  onToast,
}) {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setInfo('');
    if (!IS_CLOUD_ENABLED) return;

    setBusy(true);
    try {
      if (mode === 'signup') {
        const res = await supabaseApi.signUp({ email: email.trim(), password });
        if (res.access_token && res.user) {
          onAuthSuccess(res);
          onToast('تم إنشاء الحساب ومزامنة جدولك');
          onClose();
        } else {
          setInfo('تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد الحساب ثم سجل الدخول.');
          setMode('signin');
        }
      } else {
        const res = await supabaseApi.signIn({ email: email.trim(), password });
        onAuthSuccess(res);
        onToast('تم تسجيل الدخول بنجاح');
        onClose();
      }
    } catch (error) {
      setErr(error?.message || 'تعذر إتمام العملية. تحقق من البريد وكلمة المرور.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    if (IS_CLOUD_ENABLED && session?.access_token) {
      await supabaseApi.signOut(session.access_token);
    }
    onSignedOut();
    onToast('تم تسجيل الخروج — بياناتك محفوظة محليًا');
    setBusy(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md bg-[#10100E] border-t sm:border border-[#262623] max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623] shrink-0">
          <div>
            <span dir="ltr" className="font-mono-ay text-[10px] tracking-widest text-[#FF4F00] uppercase block">
              [ ACCOUNT // CLOUD SYNC ]
            </span>
            <h2 className="text-base font-black text-[#F4F3EF]">الحساب والمزامنة السحابية</h2>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center text-[#8E8D86] hover:text-[#F4F3EF] cursor-pointer" aria-label="إغلاق">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto flex-1 pb-[calc(20px+env(safe-area-inset-bottom))]">
          {!IS_CLOUD_ENABLED ? (
            <div className="bg-[#0A0A09] border border-[#262623] border-r-[3px] border-r-[#FF4F00] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span dir="ltr" className="font-mono-ay text-[10px] tracking-widest text-[#FF4F00] uppercase">
                  [ STATUS // LOCAL_ONLY ]
                </span>
                <span className="inline-block w-2 h-2 bg-[#8E8D86]" />
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#F4F3EF] leading-relaxed">
                المزامنة السحابية غير متاحة حالياً — يعمل التطبيق في الوضع المحلي وتُحفظ بياناتك على هذا الجهاز فقط.
              </p>
              <p className="text-xs text-[#8E8D86] leading-relaxed">
                يمكنك استخدام أدوات النسخ الاحتياطي JSON بالأسفل لتصدير جدولك أو استيراده على أي جهاز آخر في أي وقت.
              </p>
            </div>
          ) : session?.user ? (
            <div className="space-y-4">
              <div className="bg-[#0A0A09] border border-[#262623] p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8E8D86] shrink-0">البريد الإلكتروني</span>
                  <span dir="ltr" className="font-mono-ay text-[#F4F3EF] truncate">{session.user.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#8E8D86]">حالة المزامنة</span>
                  <span dir="ltr" className="font-mono-ay font-bold text-[#F4F3EF] inline-flex items-center gap-1.5">
                    <span
                      className="inline-block w-2 h-2"
                      style={{ backgroundColor: syncStatus === 'synced' ? BRAND.orange : syncStatus === 'syncing' ? BRAND.ink : BRAND.muted }}
                    />
                    {syncStatus === 'syncing' ? 'SYNCING' : syncStatus === 'error' ? 'ERROR' : 'SYNCED'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onManualSync}
                  disabled={busy || syncStatus === 'syncing'}
                  className="w-full py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Icon name="sync" size={14} />
                  <span>مزامنة الآن</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={busy}
                  className="w-full py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#FF4F00] text-[#FF4F00] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Icon name="logout" size={14} />
                  <span>تسجيل الخروج</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 border border-[#262623] bg-[#0A0A09]">
                <button
                  type="button"
                  onClick={() => { setMode('signin'); setErr(''); setInfo(''); }}
                  className={`py-2.5 text-xs font-bold cursor-pointer ${mode === 'signin' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'}`}
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('signup'); setErr(''); setInfo(''); }}
                  className={`py-2.5 text-xs font-bold border-r border-[#262623] cursor-pointer ${mode === 'signup' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'}`}
                >
                  حساب جديد
                </button>
              </div>

              {err && <div className="p-2.5 bg-[#0A0A09] border border-[#FF4F00] text-xs text-[#F4F3EF] break-words">{err}</div>}
              {info && <div className="p-2.5 bg-[#0A0A09] border border-[#F4F3EF] text-xs text-[#F4F3EF] break-words">{info}</div>}

              <form onSubmit={handleAuthSubmit} className="space-y-2.5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  dir="ltr"
                  className="w-full bg-[#0A0A09] border border-[#262623] focus:border-[#F4F3EF] px-3.5 py-2.5 text-sm text-[#F4F3EF] outline-none text-left font-mono-ay"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  dir="ltr"
                  className="w-full bg-[#0A0A09] border border-[#262623] focus:border-[#F4F3EF] px-3.5 py-2.5 text-sm text-[#F4F3EF] outline-none text-left font-mono-ay"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-sm cursor-pointer disabled:opacity-50"
                >
                  {busy ? 'جاري التنفيذ...' : mode === 'signup' ? 'حساب جديد' : 'تسجيل الدخول'}
                </button>
              </form>
            </div>
          )}

          <div className="pt-4 border-t border-[#262623] space-y-2">
            <span dir="ltr" className="font-mono-ay text-[10px] tracking-widest text-[#8E8D86] uppercase block">
              // JSON_BACKUP
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onExportJSON}
                className="flex items-center justify-center gap-1.5 py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] cursor-pointer"
              >
                <Icon name="download" size={14} />
                <span>تصدير JSON</span>
              </button>
              <button
                type="button"
                onClick={onImportJSON}
                className="flex items-center justify-center gap-1.5 py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] cursor-pointer"
              >
                <Icon name="upload" size={14} />
                <span>استيراد JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}