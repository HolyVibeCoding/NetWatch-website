import { V4Dictionary } from '../../i18n/v4Translations';
import { HoverSide, InspectorId } from '../../utils/luxuryMotion';

interface HoverInfoCardProps {
  t: V4Dictionary;
  activeId: InspectorId | null;
  side: HoverSide;
  surface?: 'dark' | 'light';
}

export function HoverInfoCard({
  t,
  activeId,
  side,
  surface = 'light',
}: HoverInfoCardProps) {
  if (!activeId) return null;
  const entry = t.inspector.items[activeId];
  const isDark = surface === 'dark';

  const sideClass =
    side === 'left'
      ? 'left-3 right-3 sm:left-6 sm:right-auto nw-hover-pop-left'
      : 'left-3 right-3 sm:left-auto sm:right-6 nw-hover-pop-right';

  return (
    <aside
      role="status"
      aria-live="polite"
      data-testid="hover-info-popup"
      data-side={side}
      className={`pointer-events-none absolute bottom-16 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 z-40 sm:w-[320px] md:w-[350px] border p-3.5 sm:p-5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.45)] ${sideClass} ${
        isDark
          ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
          : 'border-[#000000] bg-[#FFFFFF] text-[#000000]'
      }`}
    >
      <div className="flex items-center justify-end font-mono text-[10px] tracking-[0.18em]">
        <span
          className={`px-1.5 py-0.5 font-bold ${
            isDark ? 'bg-[#FFFFFF] text-[#000000]' : 'bg-[#000000] text-[#FFFFFF]'
          }`}
        >
          {entry.riskTag}
        </span>
      </div>

      <h3 className="mt-2 font-display text-base sm:text-lg font-extrabold tracking-[-0.02em]">
        {entry.title}
      </h3>

      <p
        className={`mt-2 text-xs leading-relaxed ${
          isDark ? 'text-[#D4D4D4]' : 'text-[#262626]'
        }`}
      >
        {entry.howItWorks}
      </p>

      <div
        className={`mt-3 border p-2.5 font-mono text-[10px] leading-relaxed space-y-1 overflow-hidden ${
          isDark
            ? 'border-[#262626] bg-[#0A0A0A] text-[#E5E5E5]'
            : 'border-[#E5E5E5] bg-[#F5F5F5] text-[#000000]'
        }`}
      >
        {entry.logLines.slice(0, 2).map((line, i) => (
          <div key={i} className="truncate">
            {line}
          </div>
        ))}
      </div>
    </aside>
  );
}
