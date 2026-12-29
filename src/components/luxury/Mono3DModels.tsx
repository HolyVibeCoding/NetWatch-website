import { useState } from 'react';

interface HoloModelProps {
  surface?: 'dark' | 'light';
  badge: string;
  title: string;
  statValue: string;
  statLabel?: string;
  bullets: readonly string[];
  variant: 'tesseract' | 'gyro' | 'monolith';
  onHoverInspect?: () => void;
  onLeaveInspect?: () => void;
  compact?: boolean;
}

function cubeFaces(half: number): string[] {
  return [
    `translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];
}

function Animated3DMiniGeometry({
  variant,
  surface,
  active,
}: {
  variant: 'tesseract' | 'gyro' | 'monolith';
  surface: 'dark' | 'light';
  active: boolean;
}) {
  const isDark = surface === 'dark';

  if (variant === 'tesseract') {
    const outer = cubeFaces(24);
    const inner = cubeFaces(12);
    return (
      <div
        aria-hidden="true"
        className="relative flex items-center justify-center w-16 h-16 shrink-0"
        style={{ perspective: '600px', transformStyle: 'preserve-3d' }}
      >
        <div
          className={`absolute inset-0 rounded-full border border-dashed ${isDark ? 'border-[#FFFFFF]/30' : 'border-[#000000]/30'} nw-ring-orbit`}
        />
        <div
          className="relative w-12 h-12 nw-cube-spin transition-transform duration-300"
          style={{
            transform: active ? 'scale(1.12)' : 'scale(1)',
          }}
        >
          {outer.map((tf, i) => (
            <div
              key={i}
              className={`absolute inset-0 border ${
                isDark ? 'border-[#FFFFFF]/70 bg-[#FFFFFF]/[0.05]' : 'border-[#000000]/75 bg-[#000000]/[0.04]'
              }`}
              style={{ transform: tf }}
            />
          ))}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 nw-cube-spin-rev">
            {inner.map((tf, i) => (
              <div
                key={i}
                className={`absolute inset-0 border ${
                  isDark ? 'border-[#FFFFFF] bg-[#FFFFFF]/25' : 'border-[#000000] bg-[#000000]/20'
                }`}
                style={{ transform: tf }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'gyro') {
    const core = cubeFaces(10);
    return (
      <div
        aria-hidden="true"
        className="relative flex items-center justify-center w-16 h-16 shrink-0"
        style={{ perspective: '600px', transformStyle: 'preserve-3d' }}
      >
        <div className="relative w-14 h-14 nw-gyro-spin" style={{ transformStyle: 'preserve-3d' }}>
          <div className={`absolute inset-0 rounded-full border ${isDark ? 'border-[#FFFFFF]/80' : 'border-[#000000]/80'}`} />
          <div
            className={`absolute inset-1 rounded-full border border-dashed ${isDark ? 'border-[#FFFFFF]/55' : 'border-[#000000]/55'}`}
            style={{ transform: 'rotateY(60deg)' }}
          />
          <div
            className={`absolute inset-1.5 rounded-full border ${isDark ? 'border-[#FFFFFF]/75' : 'border-[#000000]/75'}`}
            style={{ transform: 'rotateX(75deg)' }}
          />
        </div>
        <div className="absolute w-5 h-5 nw-cube-spin-rev">
          {core.map((tf, i) => (
            <div
              key={i}
              className={`absolute inset-0 border ${
                isDark ? 'border-[#FFFFFF] bg-[#FFFFFF]/25' : 'border-[#000000] bg-[#000000]/20'
              }`}
              style={{ transform: tf }}
            />
          ))}
        </div>
      </div>
    );
  }

  const core = cubeFaces(9);
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center w-16 h-16 shrink-0"
      style={{ perspective: '600px', transformStyle: 'preserve-3d' }}
    >
      <div className="relative w-12 h-12 nw-gyro-spin-alt" style={{ transformStyle: 'preserve-3d' }}>
        {[-12, 0, 12].map((z, idx) => (
          <div
            key={z}
            className={`absolute inset-1 border ${
              isDark
                ? idx === 1
                  ? 'border-[#FFFFFF] bg-[#FFFFFF]/20'
                  : 'border-[#FFFFFF]/70 bg-[#0A0A0A]/80'
                : idx === 1
                  ? 'border-[#000000] bg-[#000000]/15'
                  : 'border-[#000000]/75 bg-[#FFFFFF]/85'
            }`}
            style={{ transform: `translateZ(${z}px)` }}
          />
        ))}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[18px] h-[18px] nw-cube-spin">
          {core.map((tf, i) => (
            <div
              key={i}
              className={`absolute inset-0 border ${
                isDark ? 'border-[#FFFFFF] bg-[#FFFFFF]/25' : 'border-[#000000] bg-[#000000]/20'
              }`}
              style={{ transform: tf }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive 3D Holo Telemetry Pod:
 * Combines a real multi-axis 3D geometric model + Z-extruded depth backplane + live scan sweep + key NetWatch v4 specs.
 */
export function Holo3DTelemetryPod({
  surface = 'dark',
  badge,
  title,
  statValue,
  statLabel,
  bullets,
  variant,
  onHoverInspect,
  onLeaveInspect,
  compact = false,
}: HoloModelProps) {
  const [active, setActive] = useState(false);
  const isDark = surface === 'dark';

  const handleEnter = () => {
    setActive(true);
    onHoverInspect?.();
  };

  const handleLeave = () => {
    setActive(false);
    onLeaveInspect?.();
  };

  const borderCls = isDark
    ? active
      ? 'border-[#FFFFFF] bg-[#0A0A0A]/95'
      : 'border-[#262626] bg-[#050505]/92'
    : active
      ? 'border-[#000000] bg-[#FFFFFF]'
      : 'border-[#D4D4D4] bg-[#FFFFFF]/95';

  const backplaneCls = isDark
    ? 'border-[#262626] bg-[#000000]/75'
    : 'border-[#D4D4D4] bg-[#F5F5F5]/85';

  const accentBadgeCls = isDark
    ? 'bg-[#FFFFFF] text-[#000000]'
    : 'bg-[#000000] text-[#FFFFFF]';

  const titleCls = isDark ? 'text-[#FFFFFF]' : 'text-[#000000]';
  const mutedCls = isDark ? 'text-[#A3A3A3]' : 'text-[#525252]';
  const dividerCls = isDark ? 'border-[#1A1A1A]' : 'border-[#E5E5E5]';

  return (
    <div
      tabIndex={0}
      onMouseEnter={handleEnter}
      onFocus={handleEnter}
      onMouseLeave={handleLeave}
      onBlur={handleLeave}
      className="group relative cursor-default focus:outline-none"
      style={{ perspective: '1000px' }}
    >
      <div
        className="nw-hero-float transition-transform duration-300"
        style={{
          transformStyle: 'preserve-3d',
          transform: active
            ? 'rotateX(4deg) rotateY(-5deg) translate3d(0, -4px, 14px)'
            : 'rotateX(6deg) rotateY(4deg)',
        }}
      >
        {/* Recessed 3D Backplane (-26px Z) */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1.5 border ${backplaneCls}`}
          style={{ transform: 'translate3d(6px, 8px, -26px)' }}
        />

        {/* Main Extruded 3D Card */}
        <div
          className={`relative border ${borderCls} ${compact ? 'p-3' : 'p-3.5'} transition-colors shadow-[0_24px_48px_-22px_rgba(0,0,0,0.45)]`}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Top badge + pulse indicator */}
          <div className={`flex items-center justify-between gap-2 pb-2 border-b ${dividerCls} font-mono text-[9px] tracking-[0.14em]`}>
            <span className={`px-1.5 py-0.5 font-bold ${accentBadgeCls}`}>{badge}</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`nw-pulse-dot h-1.5 w-1.5 ${isDark ? 'bg-[#FFFFFF]' : 'bg-[#000000]'}`}
                aria-hidden="true"
              />
              <span className={titleCls}>LIVE</span>
            </span>
          </div>

          {/* Rotating 3D Geometry + Key Metric */}
          <div
            className="flex items-center gap-3 my-2.5"
            style={{ transform: active ? 'translate3d(0, 0, 20px)' : 'translate3d(0, 0, 10px)', transformStyle: 'preserve-3d' }}
          >
            <Animated3DMiniGeometry variant={variant} surface={surface} active={active} />

            <div className="min-w-0 flex-1 text-left">
              <div className={`font-display font-extrabold text-xl sm:text-2xl leading-none tracking-[-0.03em] tabular-nums ${titleCls}`}>
                {statValue}
              </div>
              {statLabel && (
                <div className={`mt-1 font-mono text-[8.5px] tracking-[0.12em] ${mutedCls} leading-tight`}>
                  {statLabel}
                </div>
              )}
              <div className={`mt-1.5 font-mono text-[10px] font-bold tracking-[0.08em] ${titleCls} leading-snug`}>
                {title}
              </div>
            </div>
          </div>

          {/* Real Technical Facts */}
          <ul className={`space-y-1 pt-2 border-t ${dividerCls} font-mono text-[9.5px] leading-snug text-left ${mutedCls}`}>
            {bullets.map((line) => (
              <li key={line} className="flex items-start gap-1.5">
                <span className={`${titleCls} shrink-0`} aria-hidden="true">+</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>

          {/* Live animated scan sweep line */}
          <div className={`mt-2.5 relative h-0.5 w-full ${isDark ? 'bg-[#1A1A1A]' : 'bg-[#E5E5E5]'} overflow-hidden`}>
            <div className={`nw-scan-sweep absolute inset-0 ${isDark ? 'bg-[#FFFFFF]' : 'bg-[#000000]'}`} />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact 3D Wing Summary Plaque for Exploded View corners or Showcase Header
 */
export function Holo3DWingBadge({
  surface = 'light',
  badge,
  title,
  bullets,
  variant,
  onHoverInspect,
  onLeaveInspect,
}: Omit<HoloModelProps, 'statValue' | 'statLabel' | 'compact'>) {
  const [active, setActive] = useState(false);
  const isDark = surface === 'dark';

  const borderCls = isDark
    ? active
      ? 'border-[#FFFFFF] bg-[#0A0A0A]/95'
      : 'border-[#262626] bg-[#050505]/90'
    : active
      ? 'border-[#000000] bg-[#FFFFFF]'
      : 'border-[#D4D4D4] bg-[#FFFFFF]/95';

  return (
    <div
      tabIndex={0}
      onMouseEnter={() => {
        setActive(true);
        onHoverInspect?.();
      }}
      onFocus={() => {
        setActive(true);
        onHoverInspect?.();
      }}
      onMouseLeave={() => {
        setActive(false);
        onLeaveInspect?.();
      }}
      onBlur={() => {
        setActive(false);
        onLeaveInspect?.();
      }}
      className="cursor-default focus:outline-none"
      style={{ perspective: '900px' }}
    >
      <div
        className={`border ${borderCls} px-3 py-2.5 transition-transform duration-200 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.35)]`}
        style={{
          transformStyle: 'preserve-3d',
          transform: active ? 'rotateX(4deg) rotateY(-4deg) translate3d(0, -2px, 10px)' : 'rotateX(6deg)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="scale-75 -m-2">
            <Animated3DMiniGeometry variant={variant} surface={surface} active={active} />
          </div>
          <div className="text-left min-w-0">
            <div className={`font-mono text-[8.5px] tracking-[0.14em] ${isDark ? 'text-[#A3A3A3]' : 'text-[#525252]'}`}>
              {badge}
            </div>
            <div className={`font-display text-xs font-extrabold tracking-[-0.02em] ${isDark ? 'text-[#FFFFFF]' : 'text-[#000000]'}`}>
              {title}
            </div>
            <div className={`mt-1 space-y-0.5 font-mono text-[9px] ${isDark ? 'text-[#D4D4D4]' : 'text-[#262626]'}`}>
              {bullets.map((b) => (
                <div key={b} className="truncate">· {b}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Center Gyroscope Core sitting at origin (0,0,0) of the 8-Layer Bilateral Explosion
 */
export function ExplodedCenterCore3D({
  title = '',
  stat = '',
}: {
  title?: string;
  stat?: string;
}) {
  const core = cubeFaces(14);
  const label = [title, stat].filter(Boolean).join(' · ');
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none flex flex-col items-center justify-center"
      style={{ perspective: '800px', transformStyle: 'preserve-3d' }}
    >
      <div className="relative flex items-center justify-center w-24 h-24" style={{ transformStyle: 'preserve-3d' }}>
        <div className="relative w-20 h-20 nw-gyro-spin" style={{ transformStyle: 'preserve-3d' }}>
          <div className="absolute inset-0 rounded-full border-2 border-[#000000]/80" />
          <div
            className="absolute inset-1.5 rounded-full border border-dashed border-[#000000]/60"
            style={{ transform: 'rotateY(60deg)' }}
          />
          <div
            className="absolute inset-2 rounded-full border border-[#000000]/75"
            style={{ transform: 'rotateX(75deg)' }}
          />
        </div>
        <div className="absolute w-7 h-7 nw-cube-spin-rev">
          {core.map((tf, i) => (
            <div key={i} className="absolute inset-0 border border-[#000000] bg-[#000000]/20" style={{ transform: tf }} />
          ))}
        </div>
      </div>
      {label && (
        <div className="-mt-1 bg-[#000000] text-[#FFFFFF] px-2 py-0.5 font-mono text-[8px] font-bold tracking-[0.18em] whitespace-nowrap">
          {label}
        </div>
      )}
    </div>
  );
}
