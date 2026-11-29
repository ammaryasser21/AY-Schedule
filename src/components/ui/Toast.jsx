import { BRAND } from '../../constants/brand';

export default function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      className={`fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-50 px-4 py-3 border text-xs font-bold flex items-center gap-2.5 ${
        toast.kind === 'err'
          ? 'bg-[#0A0A09] border-[#FF4F00] text-[#F4F3EF]'
          : 'bg-[#F4F3EF] border-[#F4F3EF] text-[#0A0A09]'
      }`}
    >
      <span
        className="inline-block w-2 h-2 shrink-0"
        style={{ backgroundColor: toast.kind === 'err' ? BRAND.orange : BRAND.bg }}
      />
      <span className="break-words">{toast.text}</span>
    </div>
  );
}