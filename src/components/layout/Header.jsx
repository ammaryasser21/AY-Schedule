import { BRAND } from "../../constants/brand";
import { IS_CLOUD_ENABLED } from "../../services/supabase";
import JadwaliLogo from "../ui/JadwaliLogo";
import Icon from "../ui/Icon";

export default function Header({
  clockText,
  syncStatus,
  onOpenAccount,
  locationLabel = "Cairo",
}) {
  const syncBadgeLabel =
    IS_CLOUD_ENABLED && syncStatus === "synced"
      ? "CLOUD"
      : IS_CLOUD_ENABLED && syncStatus === "syncing"
        ? "SYNCING"
        : IS_CLOUD_ENABLED && syncStatus === "error"
          ? "ERROR"
          : "LOCAL";

  const statusColor =
    IS_CLOUD_ENABLED && syncStatus === "synced"
      ? BRAND.orange
      : IS_CLOUD_ENABLED && syncStatus === "syncing"
        ? BRAND.ink
        : BRAND.muted;

  return (
    <header className="sticky top-0 z-30 bg-[#0A0A09] border-b border-[#262623]">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="sm:hidden">
            <JadwaliLogo size={32} />
          </div>
          <div className="hidden sm:block">
            <JadwaliLogo size={38} />
          </div>
          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black leading-snug py-0.5 tracking-tight text-[#F4F3EF] truncate">
                جدولي
              </h1>
              <span
                dir="ltr"
                className="hidden sm:inline-block font-mono-ay text-[10px] leading-none tracking-widest text-[#8E8D86] border border-[#262623] bg-[#10100E] px-1.5 py-1"
              >
                v2.0
              </span>
            </div>
            <p
              dir="ltr"
              className="hidden sm:block font-mono-ay text-[10px] leading-none tracking-widest text-[#8E8D86] uppercase mt-0.5 text-right"
            >
              [ DAILY // WEEKLY PLANNER ]
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            dir="ltr"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 h-9 bg-[#10100E] border border-[#262623] font-mono-ay text-[11px] sm:text-xs text-[#F4F3EF]"
          >
            <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#FF4F00] shrink-0" />
            <span>{clockText}</span>
            <span className="hidden md:inline text-[#8E8D86] text-[10px]">
              {locationLabel.toUpperCase()}
            </span>
          </div>

          <button
            onClick={onOpenAccount}
            className="flex items-center gap-2 px-2.5 sm:px-3 h-9 bg-[#10100E] border border-[#262623] hover:border-[#F4F3EF] text-xs font-bold text-[#F4F3EF] transition-colors cursor-pointer"
            aria-label="الحساب والمزامنة"
          >
            <span
              className="inline-block w-2 h-2 shrink-0"
              style={{ backgroundColor: statusColor }}
            />
            <span dir="ltr" className="font-mono-ay text-[10px] tracking-wider">
              {syncBadgeLabel}
            </span>
            <Icon
              name="user"
              size={14}
              className="hidden sm:block text-[#8E8D86]"
            />
          </button>
        </div>
      </div>
    </header>
  );
}