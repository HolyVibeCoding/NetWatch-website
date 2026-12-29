import { ArrowDownToLine, Play, ShieldCheck, Terminal } from 'lucide-react';
import { PointerEvent, useRef, useState } from 'react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import { computeTiltAngles, DownloadVariant } from '../../utils/promoLogic';

interface HeroSectionProps {
  t: PromoDictionary;
  onOpenDownload: (variant: DownloadVariant) => void;
  onWatchTrailer: () => void;
}

const SOCKET_ROWS = [
  { proc: 'msedge.exe', pid: '4812', addr: '192.0.2.14:443', proto: 'TCP', sig: 'Microsoft', state: 'OK' },
  { proc: 'svchost.exe', pid: '1920', addr: '198.51.100.8:443', proto: 'TCP', sig: 'Microsoft', state: 'OK' },
  { proc: 'syncapp.exe', pid: '8424', addr: '198.51.100.42:443', proto: 'UDP', sig: 'SyncApp Corp.', state: 'OK' },
  { proc: 'updater.exe', pid: '6108', addr: '185.199.110.133:443', proto: 'TCP', sig: 'GitHub Inc.', state: 'WARN' },
];

const SCANNER_ROWS = [
  { check: 'Registry Run / RunOnce', scope: 'HKLM · HKCU', status: 'OK' },
  { check: 'WMI Event Subscriptions', scope: 'root\\subscription', status: 'OK' },
  { check: 'Hosts & DNS Redirect Audit', scope: 'System32\\drivers\\etc', status: 'OK' },
  { check: 'Scheduled Tasks / IFEO', scope: '21 / 21 vectors', status: 'OK' },
];

const DIFF_ROWS = [
  { target: 'HKCU\\...\\Run\\NetUpdater', change: '+ Added', level: 'WARN' },
  { target: 'C:\\Windows\\System32\\drivers\\etc\\hosts', change: '~ Modified', level: 'OK' },
  { target: 'Firewall Rule: Outbound 4444', change: '+ Blocked', level: 'OK' },
  { target: 'EFI\\Microsoft\\Boot\\bootmgfw.efi', change: '= Unchanged', level: 'OK' },
];

const WINRE_ROWS = [
  { item: 'EFI System Partition', detail: 'FAT32 · 100 MB · Healthy', status: 'OK' },
  { item: 'BCD Boot Configuration', detail: 'Backup saved locally', status: 'OK' },
  { item: 'testsigning Flag', detail: 'Off (Protected)', status: 'OK' },
  { item: 'Safe Mode Profile', detail: 'Ready (1-click toggle)', status: 'OK' },
];

export function HeroSection({ t, onOpenDownload, onWatchTrailer }: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  const [isHovering, setIsHovering] = useState(false);
  const [activeMockTab, setActiveMockTab] = useState(0);

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt(computeTiltAngles(nx, ny, 7.5));
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  };

  const tickerContent = [...t.hero.tickerItems, ...t.hero.tickerItems];

  return (
    <section id="top" className="relative pt-10 pb-14 sm:pt-14 sm:pb-20 overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered proposition */}
        <div className="mx-auto max-w-4xl text-center">
          <p className="font-mono text-xs tracking-wide text-[#00f0ff] mb-4">
            {t.hero.eyebrow}
          </p>

          <h1
            className="font-display font-bold tracking-tight text-white leading-[1.08]"
            style={{ fontSize: 'clamp(2.05rem, 4vw, 3.6rem)', textWrap: 'balance' }}
          >
            {t.hero.headlineLine1}
            <br />
            <span className="bg-gradient-to-r from-white via-[#a5f3fc] to-[#00f0ff] bg-clip-text text-transparent">
              {t.hero.headlineLine2}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300/90">
            {t.hero.subheadline}
          </p>

          {/* Primary + secondary CTA */}
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onOpenDownload('portable')}
              className="nw-btn-glow inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#00f0ff] px-6 py-3.5 text-sm font-semibold text-[#041016] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowDownToLine className="h-4 w-4 shrink-0" />
              {t.hero.ctaDownload}
            </button>

            <button
              type="button"
              onClick={onWatchTrailer}
              className="nw-btn-ghost inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl border border-white/[0.14] bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white hover:border-[#00f0ff]/45 hover:bg-white/[0.08] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 text-[#00f0ff] shrink-0" />
              {t.hero.ctaTrailer}
            </button>
          </div>

          <p className="mt-4 font-mono text-xs text-slate-400">
            {t.hero.metaLine}
          </p>
        </div>

        {/* 3D Tilt NetWatch v3 Window Mockup */}
        <div
          ref={stageRef}
          onPointerEnter={() => setIsHovering(true)}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="mt-10 sm:mt-12 mx-auto max-w-5xl"
          style={{ perspective: '1400px' }}
        >
          <div
            data-testid="hero-tilt-window"
            className="relative rounded-2xl border border-white/[0.11] bg-[#080d16]/95 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85),0_0_60px_-24px_rgba(0,240,255,0.28)] overflow-hidden"
            style={{
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(0)`,
              transition: isHovering
                ? 'transform 90ms ease-out'
                : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Dynamic cursor glare */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
              style={{
                opacity: isHovering ? 1 : 0,
                background: `radial-gradient(480px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(0, 240, 255, 0.11), transparent 55%)`,
              }}
            />

            {/* Mock Window Titlebar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0b1220] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="font-mono text-xs text-slate-300 truncate">
                  {t.hero.windowTitle}
                </span>
              </div>

              <div className="flex items-center gap-4 font-mono text-[11px] shrink-0">
                <span className="inline-flex items-center gap-1.5 text-[#10b981]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {t.hero.windowStatusOk}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-200 tabular-nums">{t.hero.windowThreatLabel}</span>
              </div>
            </div>

            {/* Interactive Window Tabs */}
            <div
              role="tablist"
              aria-label="NetWatch v3 mockup views"
              className="flex items-center gap-1 overflow-x-auto border-b border-white/[0.07] bg-[#090f1b] px-3 py-2 sm:px-5"
            >
              {t.hero.windowTabs.map((tabLabel, idx) => {
                const isActive = activeMockTab === idx;
                return (
                  <button
                    key={tabLabel}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveMockTab(idx)}
                    className={`rounded-md px-3 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#00f0ff]/14 text-[#00f0ff] border border-[#00f0ff]/35'
                        : 'text-slate-400 hover:text-slate-100 border border-transparent'
                    }`}
                  >
                    {tabLabel}
                  </button>
                );
              })}
            </div>

            {/* Window Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5">
              {/* Left: SVG Telemetry Chart */}
              <div className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#050911] p-4">
                <div className="flex flex-col gap-0.5 text-xs">
                  <span className="text-slate-300 font-medium">{t.hero.windowChartLabel}</span>
                  <span className="font-mono text-[#00f0ff] tabular-nums">{t.hero.windowChartPeak}</span>
                </div>

                <svg
                  viewBox="0 0 360 120"
                  className="mt-3 w-full h-24 sm:h-28 overflow-visible"
                  role="img"
                  aria-label={t.hero.windowChartLabel}
                >
                  <defs>
                    <linearGradient id="nwHeroArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[24, 52, 80, 108].map((y) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2="360"
                      y2={y}
                      stroke="rgba(255,255,255,0.06)"
                      strokeDasharray="3 4"
                    />
                  ))}
                  <path
                    d="M0,96 L30,88 L62,92 L95,62 L128,74 L160,36 L192,58 L224,44 L256,66 L290,28 L322,50 L360,40 L360,118 L0,118 Z"
                    fill="url(#nwHeroArea)"
                  />
                  <path
                    d="M0,96 L30,88 L62,92 L95,62 L128,74 L160,36 L192,58 L224,44 L256,66 L290,28 L322,50 L360,40"
                    fill="none"
                    stroke="#00f0ff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M0,104 L30,100 L62,102 L95,90 L128,94 L160,78 L192,86 L224,80 L256,88 L290,74 L322,82 L360,76"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    strokeOpacity="0.85"
                  />
                  <circle cx="290" cy="28" r="4" fill="#00f0ff" />
                  <circle cx="290" cy="28" r="9" fill="#00f0ff" fillOpacity="0.18" />
                </svg>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 font-mono text-[10px] text-slate-400">
                  <span className="truncate">{t.hero.windowSummaryLeft}</span>
                  <span className="tabular-nums whitespace-nowrap">{t.hero.windowSummaryRight}</span>
                </div>
              </div>

              {/* Right: Live Data Table matching selected tab */}
              <div className="lg:col-span-8 overflow-x-auto rounded-xl border border-white/[0.07] bg-[#050911]">
                {activeMockTab === 0 && (
                  <table className="w-full text-left font-mono text-xs min-w-[460px] lg:min-w-0">
                    <thead>
                      <tr className="border-b border-white/[0.07] text-[11px] text-slate-400">
                        {t.hero.windowTableHeaders.map((h) => (
                          <th key={h} className="px-3 py-2.5 font-medium whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {SOCKET_ROWS.map((row) => (
                        <tr key={row.pid} className="hover:bg-white/[0.03] transition-colors">
                          <td className="px-3 py-2.5 text-slate-100 whitespace-nowrap">
                            {row.proc} <span className="text-slate-500 tabular-nums">({row.pid})</span>
                          </td>
                          <td className="px-3 py-2.5 text-slate-300 tabular-nums whitespace-nowrap">
                            {row.addr}
                          </td>
                          <td className="px-3 py-2.5 text-slate-400 whitespace-nowrap">{row.proto}</td>
                          <td className="px-3 py-2.5 text-slate-300 whitespace-nowrap">{row.sig}</td>
                          <td
                            className={`px-3 py-2.5 font-semibold whitespace-nowrap ${
                              row.state === 'OK' ? 'text-[#10b981]' : 'text-[#ffb020]'
                            }`}
                          >
                            {row.state}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {activeMockTab === 1 && (
                  <div className="divide-y divide-white/[0.05] font-mono text-xs">
                    {SCANNER_ROWS.map((row) => (
                      <div key={row.check} className="flex items-center justify-between gap-4 px-4 py-3.5">
                        <div>
                          <div className="text-slate-100">{row.check}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{row.scope}</div>
                        </div>
                        <span className="text-[#10b981] font-semibold whitespace-nowrap">{row.status}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeMockTab === 2 && (
                  <div className="divide-y divide-white/[0.05] font-mono text-xs">
                    {DIFF_ROWS.map((row) => (
                      <div key={row.target} className="flex items-center justify-between gap-4 px-4 py-3.5">
                        <div className="text-slate-200 truncate">{row.target}</div>
                        <span
                          className={`whitespace-nowrap font-semibold ${
                            row.level === 'WARN' ? 'text-[#ffb020]' : 'text-[#10b981]'
                          }`}
                        >
                          {row.change}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeMockTab === 3 && (
                  <div className="divide-y divide-white/[0.05] font-mono text-xs">
                    {WINRE_ROWS.map((row) => (
                      <div key={row.item} className="flex items-center justify-between gap-4 px-4 py-3.5">
                        <div>
                          <div className="text-slate-100">{row.item}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{row.detail}</div>
                        </div>
                        <span className="text-[#10b981] font-semibold whitespace-nowrap">{row.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Live Terminal Bar */}
            <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] bg-[#060a12] px-4 py-2.5 sm:px-6 font-mono text-xs text-slate-300">
              <div className="flex items-center gap-2 min-w-0 truncate">
                <Terminal className="h-3.5 w-3.5 text-[#00f0ff] shrink-0" />
                <span className="truncate">{t.hero.terminalLine}</span>
                <span
                  aria-hidden="true"
                  className="nw-cursor inline-block h-3.5 w-1.5 bg-[#00f0ff] shrink-0"
                />
              </div>
              <span className="hidden sm:inline text-[11px] text-[#10b981] whitespace-nowrap shrink-0">
                SHA-256 · PASS
              </span>
            </div>
          </div>
        </div>

        {/* Live Scrolling Event Ticker */}
        <div
          aria-label={t.hero.tickerPrefix}
          className="mt-12 overflow-hidden border-y border-white/[0.07] bg-white/[0.015] py-3"
        >
          <div className="nw-ticker-track items-center gap-10 font-mono text-xs text-slate-400">
            {tickerContent.map((entry, idx) => (
              <div key={`${entry}-${idx}`} className="flex items-center gap-3 whitespace-nowrap">
                <span className="text-[#00f0ff]">{t.hero.tickerPrefix}</span>
                <span aria-hidden="true" className="text-slate-600">/</span>
                <span className="text-slate-300">{entry}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
