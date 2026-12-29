import { PointerEvent, useEffect, useRef, useState } from 'react';
import { V4Dictionary } from '../../i18n/v4Translations';
import {
  computeExplodedLayers,
  computeExplodedPointerTilt,
  computeExplodedRigAngle,
  computeSectionProgress,
  HoverSide,
  INSPECTOR_IDS,
  InspectorId,
  pickRandomHoverSide,
} from '../../utils/luxuryMotion';
import { HoverInfoCard } from './HoverInfoCard';
import { ExplodedCenterCore3D } from './Mono3DModels';

interface ExplodedViewSectionProps {
  t: V4Dictionary;
}

function LayerArtwork({ id }: { id: string }) {
  if (id === 'ui') {
    return (
      <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
        <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
          <span className="font-bold tracking-[0.14em] text-[#000000]">01 · UI / TIMELINE</span>
          <span className="text-[#525252]">WPF / 60 FPS</span>
        </div>
        <div className="grid grid-cols-2 gap-2 my-auto py-1">
          <div className="border border-[#000000]/25 bg-[#FFFFFF] p-2 text-left">
            <div className="text-[#737373] text-[9px]">TIMELINE</div>
            <div className="mt-0.5 text-xs sm:text-sm font-bold text-[#000000] tabular-nums">14 EVENTS</div>
          </div>
          <div className="border border-[#000000]/25 bg-[#FFFFFF] p-2 text-left">
            <div className="text-[#737373] text-[9px]">FRAME SYNC</div>
            <div className="mt-0.5 text-xs sm:text-sm font-bold text-[#000000] tabular-nums">16.6 MS</div>
          </div>
        </div>
        <div className="h-1 w-full bg-[#E5E5E5] overflow-hidden">
          <div className="nw-progress-loop h-full w-full bg-[#000000]" />
        </div>
      </div>
    );
  }

  if (id === 'diff') {
    return (
      <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
        <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
          <span className="font-bold tracking-[0.14em] text-[#000000]">02 · SNAPSHOTS DIFF</span>
          <span className="text-[#525252] tabular-nums">03 DELTA</span>
        </div>
        <div className="space-y-1 my-auto text-[#1A1A1A]">
          <div className="flex justify-between gap-2 border border-[#000000]/15 px-2 py-1">
            <span>[+] HKCU\Run\SyncAgent</span>
            <span className="font-bold">ADDED</span>
          </div>
          <div className="flex justify-between gap-2 border border-[#000000]/15 px-2 py-1">
            <span>[−] Firewall::Allow_4444</span>
            <span className="font-bold">FIXED</span>
          </div>
        </div>
        <div className="relative h-1 w-full bg-[#E5E5E5] overflow-hidden">
          <div className="nw-scan-sweep absolute inset-0 bg-[#000000]" />
        </div>
      </div>
    );
  }

  if (id === 'scanner') {
    return (
      <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
        <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
          <span className="font-bold tracking-[0.14em] text-[#000000]">03 · SCANNER 21/21</span>
          <span className="inline-flex items-center gap-1.5 text-[#000000] font-semibold">
            <span className="nw-pulse-dot h-1.5 w-1.5 bg-[#000000]" aria-hidden="true" />
            <span>PASS</span>
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1 my-auto py-1">
          {Array.from({ length: 21 }, (_, idx) => (
            <span
              key={idx}
              className={`h-4 sm:h-5 flex items-center justify-center border border-[#000000]/25 tabular-nums text-[8px] font-semibold ${
                idx === 14
                  ? 'bg-[#FFFFFF] text-[#000000] border-[#000000]'
                  : 'bg-[#000000] text-[#FFFFFF]'
              }`}
            >
              {String(idx + 1).padStart(2, '0')}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between text-[#525252] text-[9px]">
          <span>AUTORUN · WMI · IFEO</span>
          <span className="tabular-nums text-[#000000] font-bold">21/21</span>
        </div>
      </div>
    );
  }

  if (id === 'ads') {
    return (
      <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
        <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
          <span className="font-bold tracking-[0.14em] text-[#000000]">04 · NTFS ADS</span>
          <span className="bg-[#000000] text-[#FFFFFF] px-1.5 py-0.5 text-[9px] font-bold">02 $DATA</span>
        </div>
        <div className="space-y-1 my-auto text-[#1A1A1A]">
          <div className="flex justify-between gap-2 border-b border-[#000000]/10 pb-1">
            <span className="truncate">invoice.pdf:Zone.Identifier</span>
            <span className="tabular-nums shrink-0">34 B</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="truncate">readme.txt:payload.bin</span>
            <span className="font-bold tabular-nums shrink-0">48.4 KB</span>
          </div>
        </div>
        <div className="relative h-1 w-full bg-[#E5E5E5] overflow-hidden">
          <div className="nw-scan-sweep absolute inset-0 bg-[#000000]" />
        </div>
      </div>
    );
  }

  if (id === 'hosts') {
    return (
      <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
        <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
          <span className="font-bold tracking-[0.14em] text-[#000000]">05 · HOSTS GUARD</span>
          <span className="border border-[#000000] px-1.5 py-0.5 text-[9px] font-bold">LOCKED</span>
        </div>
        <div className="grid grid-cols-2 gap-2 my-auto">
          <div className="border border-[#000000]/20 p-2">
            <div className="text-[9px] text-[#737373]">BASELINE SHA</div>
            <div className="font-bold text-[#000000] mt-0.5 tabular-nums">a94f...12e0</div>
          </div>
          <div className="border border-[#000000]/20 p-2">
            <div className="text-[9px] text-[#737373]">HIJACK ENTRIES</div>
            <div className="font-bold text-[#000000] mt-0.5 tabular-nums">00 ACTIVE</div>
          </div>
        </div>
        <div className="h-1 w-full bg-[#E5E5E5] overflow-hidden">
          <div className="nw-progress-loop h-full w-full bg-[#000000]" />
        </div>
      </div>
    );
  }

  if (id === 'network') {
    return (
      <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
        <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
          <span className="font-bold tracking-[0.14em] text-[#000000]">06 · TCP-UDP</span>
          <span className="text-[#525252] tabular-nums">500 MS</span>
        </div>
        <svg viewBox="0 0 360 66" className="w-full h-12 sm:h-14 my-auto" aria-hidden="true">
          <line x1="0" y1="18" x2="360" y2="18" stroke="#D4D4D4" strokeWidth="1" />
          <line x1="0" y1="42" x2="360" y2="42" stroke="#D4D4D4" strokeWidth="1" />
          <path
            d="M0,54 L32,42 L64,48 L96,20 L128,38 L160,14 L192,32 L224,24 L256,46 L288,10 L320,34 L360,22"
            fill="none"
            stroke="#000000"
            strokeWidth="2"
          />
          <circle cx="288" cy="10" r="3.5" fill="#000000" />
        </svg>
        <div className="grid grid-cols-3 gap-2 text-[#525252] tabular-nums text-[9px]">
          <span className="truncate text-[#000000]">192.0.2.14</span>
          <span className="text-center">TLS 1.3</span>
          <span className="text-right text-[#000000] font-bold">SIGNED</span>
        </div>
      </div>
    );
  }

  if (id === 'safemode') {
    return (
      <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
        <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
          <span className="font-bold tracking-[0.14em] text-[#000000]">07 · SAFE MODE</span>
          <span className="inline-flex items-center gap-1.5 bg-[#000000] text-[#FFFFFF] px-1.5 py-0.5 text-[9px] font-bold">
            <span className="nw-pulse-dot h-1.5 w-1.5 bg-[#FFFFFF]" aria-hidden="true" />
            <span>ARMED</span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 my-auto">
          <div className="border border-[#000000]/20 p-2 text-left">
            <div className="text-[#737373] text-[9px]">BCD SEQUENCE</div>
            <div className="font-bold text-[#000000] mt-0.5">MINIMAL</div>
          </div>
          <div className="border border-[#000000]/20 p-2 text-left">
            <div className="text-[#737373] text-[9px]">RUNONCE</div>
            <div className="font-bold text-[#000000] mt-0.5">SIGNED</div>
          </div>
        </div>
        <div className="h-1 w-full bg-[#E5E5E5] overflow-hidden">
          <div className="nw-progress-loop h-full w-full bg-[#000000]" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col justify-between p-3.5 sm:p-4 font-mono text-[10px] sm:text-xs">
      <div className="flex items-center justify-between border-b border-[#000000]/15 pb-1.5">
        <span className="font-bold tracking-[0.14em] text-[#000000]">08 · WINRE / EFI</span>
        <span className="text-[#525252]">RING 0 · SAFE</span>
      </div>
      <div className="space-y-1 my-auto text-[#1A1A1A]">
        <div className="flex justify-between gap-4 border-b border-[#000000]/10 pb-1">
          <span>EFI\bootmgfw.efi</span>
          <span className="font-semibold">OK</span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Recovery\Winre.wim</span>
          <span className="font-semibold">VALID</span>
        </div>
      </div>
      <div className="relative h-1 w-full bg-[#E5E5E5] overflow-hidden">
        <div className="nw-scan-sweep absolute inset-0 bg-[#000000]" />
      </div>
    </div>
  );
}

export function ExplodedViewSection({ t }: ExplodedViewSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const pointerRafRef = useRef<number>(0);
  const pendingPointerRef = useRef({ x: 0, y: 0 });

  const [scrollProgress, setScrollProgress] = useState(0);
  const [pointerTilt, setPointerTilt] = useState({ tiltX: 0, tiltY: 0 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<InspectorId | null>(null);
  const [hoverSide, setHoverSide] = useState<HoverSide>('right');

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const raw = computeSectionProgress(rect.top, rect.height, window.innerHeight);
      setScrollProgress(raw);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (pointerRafRef.current) window.cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const schedulePointer = () => {
    if (pointerRafRef.current) return;
    pointerRafRef.current = window.requestAnimationFrame(() => {
      pointerRafRef.current = 0;
      setPointerTilt(
        computeExplodedPointerTilt(pendingPointerRef.current.x, pendingPointerRef.current.y)
      );
    });
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || e.buttons !== 0) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pendingPointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
    schedulePointer();
  };

  const handlePointerLeave = () => {
    pendingPointerRef.current = { x: 0, y: 0 };
    setHoveredIdx(null);
    setHoveredId(null);
    schedulePointer();
  };

  const triggerLayerHover = (idx: number, inspectId: InspectorId) => {
    if (hoveredIdx !== idx || hoveredId !== inspectId) {
      setHoverSide(pickRandomHoverSide());
    }
    setHoveredIdx(idx);
    setHoveredId(inspectId);
  };

  const triggerModuleHover = (inspectId: InspectorId) => {
    const matchingIdx = t.exploded.layers.findIndex((l) => l.inspectId === inspectId);
    if (hoveredId !== inspectId) {
      setHoverSide(pickRandomHoverSide());
    }
    setHoveredIdx(matchingIdx >= 0 ? matchingIdx : null);
    setHoveredId(inspectId);
  };

  const clearHover = () => {
    setHoveredIdx(null);
    setHoveredId(null);
  };

  const layers = t.exploded.layers;
  const transforms = computeExplodedLayers(scrollProgress, layers.length);
  const rigAngle = computeExplodedRigAngle(scrollProgress);
  const headingParallaxY = Number(((0.5 - scrollProgress) * 20).toFixed(1));

  return (
    <section
      id="layers"
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative bg-[#FFFFFF] text-[#000000] min-h-[220vh] overflow-x-clip"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="nw-grid-light nw-grid-drift absolute -inset-16" />
      </div>

      <div className="sticky top-0 min-h-screen flex flex-col justify-between pt-16 pb-6 sm:py-20 px-3.5 sm:px-8 max-w-[1360px] mx-auto overflow-hidden">
        {/* Clean top editorial heading with scroll parallax */}
        <div
          className="z-10 will-change-transform"
          style={{ transform: `translate3d(0, ${headingParallaxY}px, 0)` }}
        >
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#737373]">
            {t.exploded.kicker}
          </p>
          <h2
            className="mt-1.5 sm:mt-2 font-display font-extrabold tracking-[-0.03em] text-[#000000] leading-none"
            style={{ fontSize: 'clamp(1.65rem, 4.2vw, 3.6rem)' }}
          >
            {t.exploded.title}
          </h2>
        </div>

        {/* Scroll-Driven + Pointer-Tilted 8-Layer Bilateral 3D Stack (4 Left + 4 Right) */}
        <div
          className="relative flex-1 flex items-center justify-center my-2 sm:my-4 min-h-[300px] sm:min-h-[450px]"
          style={{ perspective: '1600px' }}
        >
          <div
            className="scale-[0.34] sm:scale-[0.58] md:scale-[0.68] lg:scale-[0.78] xl:scale-[0.84] w-full flex items-center justify-center"
            style={{ transformStyle: 'preserve-3d' }}
            onMouseLeave={clearHover}
          >
            <div className="nw-hero-float w-[360px] sm:w-[380px]" style={{ transformStyle: 'preserve-3d' }}>
              <div
                data-testid="exploded-3d-stack"
                className="relative w-full h-[156px] sm:h-[168px] will-change-transform"
                style={{
                  transform: `rotateX(${(rigAngle.rotateX + pointerTilt.tiltX).toFixed(2)}deg) rotateY(${pointerTilt.tiltY}deg) rotateZ(${rigAngle.rotateZ}deg)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Central 3D Core Spine & Rotating Gyroscope from which 4 Left + 4 Right Layers Explode */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  style={{ transform: 'translate3d(0, 0, 12px) rotateX(-38deg)', transformStyle: 'preserve-3d' }}
                >
                  <ExplodedCenterCore3D />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-px bg-gradient-to-r from-transparent via-[#000000]/35 to-transparent"
                />

                {layers.map((layer, idx) => {
                  const tf = transforms[idx];
                  const isFocused = hoveredIdx === idx;
                  const isDimmed = hoveredIdx !== null && !isFocused;
                  return (
                    <div
                      key={layer.id}
                      data-testid={`exploded-layer-${idx}`}
                      tabIndex={0}
                      onPointerDown={(e) => e.preventDefault()}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => triggerLayerHover(idx, layer.inspectId)}
                      onFocus={() => triggerLayerHover(idx, layer.inspectId)}
                      className="select-none absolute inset-0 text-left border bg-[#FFFFFF]/[0.96] will-change-transform transition-opacity duration-150 cursor-default"
                      style={{
                        borderColor: isFocused ? '#000000' : 'rgba(0,0,0,0.46)',
                        boxShadow: isFocused
                          ? '0 34px 66px -18px rgba(0,0,0,0.38)'
                          : '0 18px 40px -20px rgba(0,0,0,0.2)',
                        transform: `translate3d(${tf.translateX}px, ${tf.translateY}px, ${tf.translateZ}px)`,
                        opacity: isDimmed ? 0.22 : tf.opacity,
                      }}
                    >
                      <LayerArtwork id={layer.id} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Randomized Left / Right Hover Popup rendered outside 3D perspective stacking context */}
        <HoverInfoCard t={t} activeId={hoveredId} side={hoverSide} surface="light" />

        {/* Bottom Hoverable 8-Module Bar */}
        <div
          className="z-10 grid grid-cols-4 lg:grid-cols-8 gap-1.5 sm:gap-2 border-t border-[#E5E5E5] pt-3 sm:pt-4 font-mono text-[10px]"
          onMouseLeave={clearHover}
        >
          {INSPECTOR_IDS.map((id) => {
            const item = t.inspector.items[id];
            const active = hoveredId === id;
            return (
              <div
                key={id}
                tabIndex={0}
                onMouseEnter={() => triggerModuleHover(id)}
                onFocus={() => triggerModuleHover(id)}
                className={`min-h-[38px] sm:min-h-[42px] flex items-center justify-between gap-1 border px-2 sm:px-2.5 py-1.5 text-left transition-colors cursor-default ${
                  active
                    ? 'border-[#000000] bg-[#000000] text-[#FFFFFF]'
                    : 'border-[#E5E5E5] hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]'
                }`}
              >
                <span className="font-semibold truncate">{item.code.split(' · ')[1]}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
