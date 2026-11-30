import React from 'react';
import { LS_DATA_KEY, LS_SB_SESSION_KEY } from '../../constants/brand';
import { safeStorageRemove } from '../../utils/storage';
import JadwaliLogo from './JadwaliLogo';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || String(error || 'Unknown runtime error'),
    };
  }

  componentDidCatch(error, info) {
    console.error('AY Schedule Runtime Error:', error, info);
  }

  handleReload = () => {
    try {
      window.location.reload();
    } catch {
      this.setState({ hasError: false, errorMessage: '' });
    }
  };

  handleResetLocal = () => {
    safeStorageRemove(LS_DATA_KEY);
    safeStorageRemove(LS_SB_SESSION_KEY);
    this.handleReload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div dir="rtl" lang="ar" className="min-h-screen w-full ay-blueprint-bg text-[#F4F3EF] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-[#10100E] border border-[#262623] p-6 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-[#262623]">
            <JadwaliLogo size={36} />
            <div>
              <span dir="ltr" className="font-mono-ay text-[10px] tracking-widest text-[#FF4F00] uppercase block">
                [ SYSTEM // RUNTIME RECOVERY ]
              </span>
              <h1 className="text-lg font-black text-[#F4F3EF]">حدث خطأ غير متوقع في التشغيل</h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[#8E8D86] leading-relaxed">
            تم إيقاف العرض لحماية بياناتك ومنع الشاشة البيضاء. يمكنك إعادة تحميل التطبيق أو تصفير التخزين المحلي والبدء من جديد.
          </p>
          <div dir="ltr" className="font-mono-ay bg-[#0A0A09] border border-[#262623] p-3 text-xs text-[#F4F3EF] break-all">
            {this.state.errorMessage}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="py-3 px-4 bg-[#FF4F00] hover:bg-[#FF5A1F] text-[#0A0A09] font-black text-xs cursor-pointer"
            >
              إعادة تحميل التطبيق
            </button>
            <button
              type="button"
              onClick={this.handleResetLocal}
              className="py-3 px-4 bg-[#0A0A09] border border-[#262623] hover:border-[#F4F3EF] text-[#F4F3EF] font-bold text-xs cursor-pointer"
            >
              مسح البيانات المحلية وإعادة البدء
            </button>
          </div>
        </div>
      </div>
    );
  }
}