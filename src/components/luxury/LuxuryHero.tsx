import { ArrowDown } from 'lucide-react';
import { PointerEvent, useEffect, useRef, useState } from 'react';
import { V4Dictionary } from '../../i18n/v4Translations';
import {
  computeHero3D,
  HoverSide,
  InspectorId,
  pickRandomHoverSide,
} from '../../utils/luxuryMotion';
import { HoverInfoCard } from './HoverInfoCard';

interface LuxuryHeroProps {
  t: V4Dictionary;
}

const HERO_SOCKETS = [
  { proc: 'system.exe', pid: '0004', ip: '10.0.0.1:443', state: 'SYNC' },
  { proc: 'msedge.exe', pid: '4812', ip: '192.0.2.14', state: 'OK' },
  { proc: 'svchost.exe', pid: '1920', ip: '198.51.100.8', state: 'OK' },
  { proc: 'netwatch.exe', pid: '7040', ip: '127.0.0.1:0', state: 'LOCK' },
];

const HERO_SUBMODULES: Array<{ id: InspectorId; label: string; stat: string }> = [
  { id: 'ads', label: 'ADS', stat: '02' },
  { id: 'hosts', label: 'HOSTS', stat: 'OK' },
  { id: 'safe-mode', label: 'SAFE MODE', stat: 'ARMED' },
  { id: 'winre-efi', label: 'WINRE/EFI', stat: 'SIGNED' },
];

const EQUALIZER_BARS = [0, 140, 280, 90, 360, 210, 60, 310];

export function LuxuryHero({ t }: LuxuryHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  const [hoveredId, setHoveredId] = useState<InspectorId | null>(null);
  const [hoverSide, setHoverSide] = useState<HoverSide>('right');
  const [transform, setTransform] = useState({
    rotateX: 9,
    rotateY: -7,
    translateY: 0,
    textY: 0,
    scale: 1,
  });

  const scheduleUpdate = () => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = sectionRef.current;
      const scrollProgress = el
        ? Math.max(0, Math.min(1, window.scrollY / Math.max(1, el.offsetHeight)))
        : 0;
      const isMobile = window.innerWidth < 768;
      setTransform(
        computeHero3D(pointerRef.current.x, pointerRef.current.y, scrollProgress, isMobile)
      );
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    scheduleUpdate();
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || e.buttons !== 0) return;
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
    scheduleUpdate();
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
    setHoveredId(null);
    scheduleUpdate();
  };

  const triggerHover = (id: InspectorId) => {
    if (hoveredId !== id) {
      setHoverSide(pickRandomHoverSide());
    }
    setHoveredId(id);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-screen bg-[#000000] text-[#FFFFFF] flex flex-col justify-between overflow-hidden pt-20 pb-8"
    >
      {/* Drifting monochrome grid */}
      <div
        aria-hidden="true"
        className="nw-grid-dark nw-grid-drift pointer-events-none absolute -inset-16"
      />

      {/* 3D Orbital Monochrome Plinth Rings behind Hero 3D Model */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center pt-24 overflow-hidden"
        style={{ perspective: '1200px' }}
      >
        <div className="relative h-[520px] w-[520px] sm:h-[760px] sm:w-[760px] opacity-55">
          <div className="nw-ring-orbit absolute inset-0 rounded-full border border-dashed border-[#FFFFFF]/45" />
          <div className="nw-ring-orbit-rev absolute inset-0 rounded-full border border-[#FFFFFF]/30" />
        </div>
      </div>

      {/* Centered Parallax Title + Multi-Depth 3D Model */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-center justify-center px-3.5 sm:px-8">
        <div
          className="text-center will-change-transform"
          style={{ transform: `translate3d(0, ${transform.textY}px, 0)` }}
        >
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.26em] text-[#A3A3A3] mb-3">
            {t.hero.status}
          </p>

          <h1
            className="font-display font-extrabold tracking-[-0.04em] text-[#FFFFFF] text-center leading-[0.94]"
            style={{ fontSize: 'clamp(2.35rem, 7.6vw, 6.4rem)' }}
          >
            {t.hero.title}
          </h1>

          <p className="mt-3.5 sm:mt-4 mx-auto max-w-2xl text-xs sm:text-sm leading-relaxed text-[#A3A3A3]">
            {t.hero.lead}
          </p>
        </div>

        {/* Multi-layer 3D Studio Rig */}
        <div
          className="relative mt-7 sm:mt-11 w-full max-w-[980px] select-none"
          style={{ perspective: '1400px' }}
          onPointerDown={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
          onMouseLeave={() => setHoveredId(null)}
        >
          <div className="nw-hero-float" style={{ transformStyle: 'preserve-3d' }}>
            <div
              data-testid="luxury-hero-3d"
              className="relative will-change-transform"
              style={{
                transform: `translate3d(0, ${transform.translateY}px, 0) rotateX(${transform.rotateX}deg) rotateY(${transform.rotateY}deg) scale(${transform.scale})`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Back 3D Wireframe Depth Plane (-52px Z) */}
              <div
                aria-hidden="true"
                className="hidden md:block pointer-events-none absolute -inset-3 rounded-xl border border-[#262626] bg-[#050505]/70"
                style={{ transform: 'translate3d(0, 12px, -52px)' }}
              />

              {/* Mid 3D Recessed Chassis Frame (-24px Z) */}
              <div
                aria-hidden="true"
                className="hidden md:block pointer-events-none absolute -inset-1 rounded-xl border border-[#404040]/45 bg-[#000000]/80"
                style={{ transform: 'translate3d(0, 6px, -24px)' }}
              />

              {/* Main 3D Studio Window Surface (Z:0) */}
              <div
                className="relative rounded-xl border border-[#262626] bg-[#0A0A0A] shadow-[0_50px_110px_-30px_rgba(255,255,255,0.16)]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  aria-hidden="true"
                  className="h-px w-full bg-gradient-to-r from-transparent via-[#FFFFFF]/70 to-transparent"
                />

                {/* Window chrome + live monochrome packet equalizer */}
                <div className="flex items-center justify-between border-b border-[#1A1A1A] bg-[#050505] px-3.5 sm:px-4 py-3 font-mono text-[10px] tracking-[0.14em] text-[#A3A3A3] rounded-t-xl">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="nw-pulse-dot h-2 w-2 bg-[#FFFFFF] shrink-0" aria-hidden="true" />
                    <span className="text-[#FFFFFF] truncate">NETWATCH v4</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:flex items-end gap-0.5 h-3.5" aria-hidden="true">
                      {EQUALIZER_BARS.map((delay, idx) => (
                        <span
                          key={idx}
                          className="nw-bar-pulse w-0.5 h-full bg-[#FFFFFF]/80"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </div>
                    <span className="tabular-nums text-[#FFFFFF]">482 KB/s</span>
                  </div>
                </div>

                {/* Studio B&W App Layout */}
                <div
                  className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#1A1A1A]"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Left: Pop-Out 3D Timeline Oscilloscope (+26px Z on md+) + Core Modules */}
                  <div
                    className="md:col-span-5 p-3.5 sm:p-6 bg-[#0A0A0A] flex flex-col justify-between gap-3.5 sm:gap-4 rounded-bl-xl"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div
                      tabIndex={0}
                      onMouseEnter={() => triggerHover('timeline')}
                      onFocus={() => triggerHover('timeline')}
                      aria-label="Timeline"
                      className="group text-left border border-[#262626] hover:border-[#FFFFFF] bg-[#000000] p-3 transition-colors md:[transform:translate3d(0,0,26px)] shadow-[0_18px_36px_-18px_rgba(0,0,0,0.9)]"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-[#A3A3A3] mb-2">
                        <span className="group-hover:text-[#FFFFFF] transition-colors">
                          TIMELINE
                        </span>
                      </div>
                      <div className="overflow-hidden py-1">
                        <svg
                          viewBox="0 0 600 120"
                          preserveAspectRatio="none"
                          className="w-[200%] h-16 sm:h-20 nw-wave-scroll block"
                          aria-hidden="true"
                        >
                          <line x1="0" y1="30" x2="600" y2="30" stroke="#1A1A1A" strokeWidth="1" />
                          <line x1="0" y1="60" x2="600" y2="60" stroke="#1A1A1A" strokeWidth="1" />
                          <line x1="0" y1="90" x2="600" y2="90" stroke="#1A1A1A" strokeWidth="1" />
                          <path
                            d="M0,88 L25,74 L50,80 L75,42 L100,64 L125,28 L150,58 L175,38 L200,72 L225,52 L250,24 L275,68 L300,88 L325,74 L350,80 L375,42 L400,64 L425,28 L450,58 L475,38 L500,72 L525,52 L550,24 L575,68 L600,88"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeWidth="1.8"
                          />
                          <path
                            d="M0,104 L25,96 L50,100 L75,84 L100,92 L125,76 L150,90 L175,82 L200,96 L225,88 L250,74 L275,94 L300,104 L325,96 L350,100 L375,84 L400,92 L425,76 L450,90 L475,82 L500,96 L525,88 L550,74 L575,94 L600,104"
                            fill="none"
                            stroke="#525252"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                          />
                        </svg>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
                      <div
                        tabIndex={0}
                        onMouseEnter={() => triggerHover('tcp-udp')}
                        onFocus={() => triggerHover('tcp-udp')}
                        className="min-h-[44px] text-left border border-[#1A1A1A] hover:border-[#FFFFFF] bg-[#000000] p-2 sm:p-2.5 transition-colors"
                      >
                        <div className="text-[#A3A3A3] truncate">TCP/UDP</div>
                        <div className="mt-0.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] tabular-nums">
                          42
                        </div>
                      </div>
                      <div
                        tabIndex={0}
                        onMouseEnter={() => triggerHover('scanner-21')}
                        onFocus={() => triggerHover('scanner-21')}
                        className="min-h-[44px] text-left border border-[#1A1A1A] hover:border-[#FFFFFF] bg-[#000000] p-2 sm:p-2.5 transition-colors"
                      >
                        <div className="text-[#A3A3A3] truncate">SCANNER</div>
                        <div className="mt-0.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] tabular-nums">
                          21/21
                        </div>
                      </div>
                      <div
                        tabIndex={0}
                        onMouseEnter={() => triggerHover('snapshots-diff')}
                        onFocus={() => triggerHover('snapshots-diff')}
                        className="min-h-[44px] text-left border border-[#1A1A1A] hover:border-[#FFFFFF] bg-[#000000] p-2 sm:p-2.5 transition-colors"
                      >
                        <div className="text-[#A3A3A3] truncate">DIFF</div>
                        <div className="mt-0.5 text-xs sm:text-sm font-semibold text-[#FFFFFF] tabular-nums">
                          03
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Hoverable Socket Matrix + Kernel/FS Nodes */}
                  <div className="md:col-span-7 p-3.5 sm:p-6 bg-[#050505] flex flex-col justify-between gap-3.5 sm:gap-4 rounded-b-xl md:rounded-bl-none md:rounded-br-xl">
                    <div className="divide-y divide-[#1A1A1A] font-mono text-[11px] sm:text-xs">
                      {HERO_SOCKETS.map((row) => (
                        <div
                          key={row.pid}
                          tabIndex={0}
                          onMouseEnter={() => triggerHover('tcp-udp')}
                          onFocus={() => triggerHover('tcp-udp')}
                          className="w-full min-h-[44px] text-left grid grid-cols-12 items-center py-2.5 gap-2 min-w-0 hover:bg-[#111111] px-1 -mx-1 transition-colors"
                        >
                          <span className="col-span-5 sm:col-span-4 text-[#FFFFFF] truncate">
                            {row.proc}
                          </span>
                          <span className="hidden sm:inline sm:col-span-2 text-[#A3A3A3] tabular-nums">
                            {row.pid}
                          </span>
                          <span className="col-span-5 sm:col-span-4 text-[#A3A3A3] tabular-nums truncate">
                            {row.ip}
                          </span>
                          <span className="col-span-2 text-right text-[#FFFFFF] font-semibold">
                            {row.state}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Hoverable ADS, Hosts, Safe Mode, WinRE/EFI tiles */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[10px]">
                      {HERO_SUBMODULES.map((mod) => (
                        <div
                          key={mod.id}
                          tabIndex={0}
                          onMouseEnter={() => triggerHover(mod.id)}
                          onFocus={() => triggerHover(mod.id)}
                          className="min-h-[44px] flex items-center justify-between border border-[#1A1A1A] hover:border-[#FFFFFF] bg-[#000000] px-2.5 py-2 transition-colors"
                        >
                          <span className="text-[#A3A3A3] truncate">{mod.label}</span>
                          <span className="text-[#FFFFFF] font-semibold ml-1 shrink-0">{mod.stat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Animated monochrome scan line */}
                    <div className="pt-2 border-t border-[#1A1A1A]">
                      <div className="relative h-px w-full bg-[#1A1A1A] overflow-hidden">
                        <div className="nw-scan-sweep absolute inset-0 bg-[#FFFFFF]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        <HoverInfoCard t={t} activeId={hoveredId} side={hoverSide} surface="dark" />
      </div>

      {/* Bottom Scroll Cue */}
      <div className="relative z-10 flex justify-center pt-6">
        <a
          href="#layers"
          className="inline-flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1.5 font-mono text-[10px] tracking-[0.26em] text-[#A3A3A3] hover:text-[#FFFFFF] transition-colors px-4"
        >
          <span>{t.hero.scrollCue}</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
