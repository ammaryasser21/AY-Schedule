import { useState } from 'react';
import { BRAND } from '../../constants/brand';
import { IS_CLOUD_ENABLED, supabaseApi } from '../../services/supabase';
import ModalDialog from '../ui/ModalDialog';
import Icon from '../ui/Icon';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapAuthErrorToArabic(raw = '') {
  const m = String(raw).toLowerCase();
  if (m.includes('invalid login credentials')) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if (m.includes('email not confirmed')) return 'يرجى تأكيد بريدك الإلكتروني أولاً قبل تسجيل الدخول.';
  if (m.includes('user already registered') || m.includes('already exists')) return 'هذا البريد الإلكتروني مسجل بالفعل.';
  if (m.includes('password should be at least')) return 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.';
  if (m.includes('rate limit') || m.includes('too many requests')) return 'محاولات كثيرة جداً، يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
  if (m.includes('invalid email') || m.includes('unable to validate email')) return 'يرجى إدخال بريد إلكتروني صحيح.';
  return 'تعذر إتمام العملية. تحقق من البيانات وحاول مرة أخرى.';
}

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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || !IS_CLOUD_ENABLED) return;
    setErr('');
    setInfo('');

    const trimmedEmail = email.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      setErr('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }
    if (password.length < 6) {
      setErr('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'signup') {
        const res = await supabaseApi.signUp({ email: trimmedEmail, password });
        if (res.access_token && res.user) {
          onAuthSuccess(res);
          onToast('تم إنشاء الحساب ومزامنة جدولك');
          onClose();
        } else {
          setInfo('تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد الحساب ثم سجل الدخول.');
          setMode('signin');
        }
      } else {
        const res = await supabaseApi.signIn({ email: trimmedEmail, password });
        onAuthSuccess(res);
        onToast('تم تسجيل الدخول بنجاح');
        onClose();
      }
    } catch (error) {
      setErr(mapAuthErrorToArabic(error?.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    if (IS_CLOUD_ENABLED && session?.access_token) {
      await supabaseApi.signOut(session.access_token);
    }
    onSignedOut();
    onToast('تم تسجيل الخروج — بياناتك محفوظة محليًا');
    setIsSubmitting(false);
    onClose();
  };

  return (
    <ModalDialog labelledBy="account-modal-title" onClose={onClose}>
      <div className="w-full sm:max-w-md bg-[#10100E] border-t sm:border border-[#262623] max-h-[92dvh] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#262623] shrink-0">
          <div>
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#FF4F00] uppercase block">
              [ ACCOUNT // CLOUD SYNC ]
            </span>
            <h2 id="account-modal-title" className="text-base font-black text-[#F4F3EF]">
              الحساب والمزامنة السحابية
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

        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto flex-1 pb-[calc(20px+env(safe-area-inset-bottom))]">
          {!IS_CLOUD_ENABLED ? (
            <div className="bg-[#0A0A09] border border-[#262623] border-r-[3px] border-r-[#FF4F00] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#FF4F00] uppercase">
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
                      style={{
                        backgroundColor:
                          syncStatus === 'synced'
                            ? BRAND.orange
                            : syncStatus === 'syncing'
                            ? BRAND.ink
                            : BRAND.muted,
                      }}
                    />
                    {syncStatus === 'syncing'
                      ? 'SYNCING'
                      : syncStatus === 'error'
                      ? 'ERROR'
                      : syncStatus === 'conflict'
                      ? 'CONFLICT'
                      : 'SYNCED'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onManualSync}
                  disabled={isSubmitting || syncStatus === 'syncing'}
                  className="w-full min-h-[44px] py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Icon name="sync" size={14} />
                  <span>مزامنة الآن</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#FF4F00] text-[#FF4F00] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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
                  onClick={() => {
                    setMode('signin');
                    setErr('');
                    setInfo('');
                  }}
                  aria-pressed={mode === 'signin'}
                  className={`min-h-[44px] py-2.5 text-xs font-bold cursor-pointer ${
                    mode === 'signin' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'
                  }`}
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErr('');
                    setInfo('');
                  }}
                  aria-pressed={mode === 'signup'}
                  className={`min-h-[44px] py-2.5 text-xs font-bold border-r border-[#262623] cursor-pointer ${
                    mode === 'signup' ? 'bg-[#F4F3EF] text-[#0A0A09]' : 'text-[#8E8D86]'
                  }`}
                >
                  حساب جديد
                </button>
              </div>

              {err && (
                <div role="alert" className="p-2.5 bg-[#0A0A09] border border-[#FF4F00] text-xs text-[#F4F3EF] break-words">
                  {err}
                </div>
              )}
              {info && (
                <div className="p-2.5 bg-[#0A0A09] border border-[#F4F3EF] text-xs text-[#F4F3EF] break-words">
                  {info}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} noValidate className="space-y-2.5">
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (err) setErr('');
                  }}
                  placeholder="name@example.com"
                  dir="ltr"
                  className="w-full min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-3.5 py-2.5 text-base text-[#F4F3EF] text-left font-mono-ay"
                />
                <input
                  type="password"
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (err) setErr('');
                  }}
                  placeholder="••••••••"
                  dir="ltr"
                  className="w-full min-h-[44px] bg-[#0A0A09] border border-[#262623] focus:border-[#FF4F00] px-3.5 py-2.5 text-base text-[#F4F3EF] text-left font-mono-ay"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] py-3 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-sm cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'جاري التنفيذ...' : mode === 'signup' ? 'حساب جديد' : 'تسجيل الدخول'}
                </button>
              </form>
            </div>
          )}

          <div className="pt-4 border-t border-[#262623] space-y-2">
            <span dir="ltr" className="font-mono-ay text-xs tracking-wider text-[#8E8D86] uppercase block">
              // JSON_BACKUP
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onExportJSON}
                className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] cursor-pointer"
              >
                <Icon name="download" size={14} />
                <span>تصدير JSON</span>
              </button>
              <button
                type="button"
                onClick={onImportJSON}
                className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] cursor-pointer"
              >
                <Icon name="upload" size={14} />
                <span>استيراد JSON</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}