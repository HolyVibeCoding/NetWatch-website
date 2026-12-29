import { PointerEvent, useEffect, useRef, useState } from 'react';
import { V4Dictionary } from '../../i18n/v4Translations';
import {
  computeShowcaseCardScale,
  HoverSide,
  InspectorId,
  pickRandomHoverSide,
} from '../../utils/luxuryMotion';
import { HoverInfoCard } from './HoverInfoCard';

interface Standalone3DModelsSectionProps {
  t: V4Dictionary;
}

function cubeFaceTransforms(half: number): string[] {
  return [
    `translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];
}

function Large3DModelStage({
  variant,
  tilt,
}: {
  variant: 'tesseract' | 'gyro' | 'monolith';
  tilt: { x: number; y: number };
}) {
  const stageTransform = `rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg)`;
  const stageTransition = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';

  if (variant === 'tesseract') {
    const outerFaces = cubeFaceTransforms(58);
    const innerFaces = cubeFaceTransforms(27);

    return (
      <div
        aria-hidden="true"
        className="relative h-[220px] w-full flex items-center justify-center border-b border-[#E5E5E5] bg-[#F5F5F5] select-none"
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative flex items-center justify-center w-[170px] h-[170px] will-change-transform"
          style={{ transform: stageTransform, transition: stageTransition, transformStyle: 'preserve-3d' }}
        >
          <div className="nw-ring-orbit absolute inset-0 rounded-full border border-dashed border-[#000000]/30" />

          <div className="relative w-[116px] h-[116px] nw-cube-spin">
            {outerFaces.map((tf, idx) => (
              <div
                key={idx}
                className="absolute inset-0 border border-[#000000]/75 bg-[#000000]/[0.03]"
                style={{ transform: tf }}
              />
            ))}

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[54px] h-[54px] nw-cube-spin-rev">
              {innerFaces.map((tf, idx) => (
                <div
                  key={idx}
                  className="absolute inset-0 border border-[#000000] bg-[#000000]/[0.12]"
                  style={{ transform: tf }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'gyro') {
    const coreFaces = cubeFaceTransforms(22);

    return (
      <div
        aria-hidden="true"
        className="relative h-[220px] w-full flex items-center justify-center border-b border-[#E5E5E5] bg-[#F5F5F5] select-none"
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative flex items-center justify-center w-[160px] h-[160px] will-change-transform"
          style={{ transform: stageTransform, transition: stageTransition, transformStyle: 'preserve-3d' }}
        >
          <div className="relative w-[144px] h-[144px] nw-gyro-spin" style={{ transformStyle: 'preserve-3d' }}>
            <div className="absolute inset-0 rounded-full border-2 border-[#000000]/85" />
            <div
              className="absolute inset-2 rounded-full border border-dashed border-[#000000]/55"
              style={{ transform: 'rotateY(60deg)' }}
            />
            <div
              className="absolute inset-3 rounded-full border border-[#000000]/75"
              style={{ transform: 'rotateX(75deg)' }}
            />
            <div
              className="absolute inset-5 rounded-full border border-dashed border-[#000000]/50"
              style={{ transform: 'rotateX(36deg) rotateY(-56deg)' }}
            />
          </div>

          <div className="absolute w-[44px] h-[44px] nw-cube-spin-rev">
            {coreFaces.map((tf, idx) => (
              <div
                key={idx}
                className="absolute inset-0 border border-[#000000] bg-[#000000]/[0.14]"
                style={{ transform: tf }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const coreFaces = cubeFaceTransforms(20);
  const plateOffsets = [-40, -20, 0, 20, 40];

  return (
    <div
      aria-hidden="true"
      className="relative h-[220px] w-full flex items-center justify-center border-b border-[#E5E5E5] bg-[#F5F5F5] select-none"
      style={{ perspective: '1000px' }}
    >
      <div
        className="relative flex items-center justify-center w-[160px] h-[160px] will-change-transform"
        style={{ transform: stageTransform, transition: stageTransition, transformStyle: 'preserve-3d' }}
      >
        <div className="relative w-[124px] h-[124px] nw-gyro-spin-alt" style={{ transformStyle: 'preserve-3d' }}>
          {plateOffsets.map((z, idx) => (
            <div
              key={z}
              className={`absolute inset-2 border-2 ${
                idx === 2
                  ? 'border-[#000000] bg-[#000000]/[0.14]'
                  : 'border-[#000000]/70 bg-[#FFFFFF]/85'
              }`}
              style={{
                transform: `translateZ(${z}px) scale(${1 - Math.abs(idx - 2) * 0.14})`,
              }}
            />
          ))}

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[40px] h-[40px] nw-cube-spin">
            {coreFaces.map((tf, idx) => (
              <div
                key={idx}
                className="absolute inset-0 border border-[#000000] bg-[#000000]/[0.15]"
                style={{ transform: tf }}
              />
            ))}
          </div>

          <div
            className="absolute -inset-3 rounded-full border border-dashed border-[#000000]/45"
            style={{ transform: 'rotateX(70deg)' }}
          />
        </div>
      </div>
    </div>
  );
}

export function Standalone3DModelsSection({ t }: Standalone3DModelsSectionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerRafRef = useRef<number>(0);
  const pressedRef = useRef<boolean>(false);
  const pendingTiltRef = useRef<{ idx: number | null; x: number; y: number }>({
    idx: null,
    x: 0,
    y: 0,
  });

  const [hoveredId, setHoveredId] = useState<InspectorId | null>(null);
  const [hoverSide, setHoverSide] = useState<HoverSide>('right');
  const [activeCardIdx, setActiveCardIdx] = useState<number | null>(null);
  const [cardTilt, setCardTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [reveal, setReveal] = useState({ scale: 1, translateY: 0, textParallaxY: 0, opacity: 1 });

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      setReveal(computeShowcaseCardScale(centerY, window.innerHeight));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (pointerRafRef.current) window.cancelAnimationFrame(pointerRafRef.current);
    };
  }, []);

  const triggerInspect = (idx: number, inspectId: InspectorId) => {
    if (hoveredId !== inspectId) {
      setHoverSide(pickRandomHoverSide());
    }
    setActiveCardIdx(idx);
    setHoveredId(inspectId);
  };

  const handleCardPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pressedRef.current = true;
    e.preventDefault();
  };

  const handleCardPointerUp = () => {
    pressedRef.current = false;
  };

  const handleCardMove = (idx: number, e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.buttons !== 0 || pressedRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pendingTiltRef.current = { idx, x: -ny * 10, y: nx * 12 };
    if (!pointerRafRef.current) {
      pointerRafRef.current = window.requestAnimationFrame(() => {
        pointerRafRef.current = 0;
        const next = pendingTiltRef.current;
        setActiveCardIdx(next.idx);
        setCardTilt({ x: next.x, y: next.y });
      });
    }
  };

  const clearInspect = () => {
    if (pointerRafRef.current) {
      window.cancelAnimationFrame(pointerRafRef.current);
      pointerRafRef.current = 0;
    }
    pressedRef.current = false;
    pendingTiltRef.current = { idx: null, x: 0, y: 0 };
    setActiveCardIdx(null);
    setCardTilt({ x: 0, y: 0 });
    setHoveredId(null);
  };

  return (
    <section
      id="models"
      data-testid="standalone-3d-section"
      className="relative bg-[#FFFFFF] text-[#000000] border-t border-[#E5E5E5] py-24 sm:py-32 overflow-hidden"
    >
      <div aria-hidden="true" className="nw-grid-light nw-grid-drift pointer-events-none absolute -inset-16" />

      <div
        ref={stageRef}
        className="relative z-10 mx-auto max-w-[1360px] px-3.5 sm:px-8 will-change-transform"
        style={{
          transform: `translate3d(0, ${reveal.translateY}px, 0) scale(${reveal.scale})`,
          opacity: reveal.opacity,
        }}
      >
        <div
          className="mb-10 sm:mb-14 border-b border-[#E5E5E5] pb-6 will-change-transform"
          style={{ transform: `translate3d(0, ${reveal.textParallaxY}px, 0)` }}
        >
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#525252]">
            {t.models3d.kicker}
          </p>
          <h2
            className="mt-2 font-display font-extrabold tracking-[-0.03em] text-[#000000] leading-none"
            style={{ fontSize: 'clamp(1.75rem, 4.4vw, 3.8rem)' }}
          >
            {t.models3d.title}
          </h2>
        </div>

        <div
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8"
          onMouseLeave={clearInspect}
        >
          {t.models3d.cards.map((card, idx) => {
            const isActive = activeCardIdx === idx;
            return (
              <div
                key={card.id}
                data-testid={`standalone-3d-${card.id}`}
                tabIndex={0}
                onPointerDown={handleCardPointerDown}
                onPointerUp={handleCardPointerUp}
                onPointerCancel={handleCardPointerUp}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => triggerInspect(idx, card.inspectId)}
                onFocus={() => triggerInspect(idx, card.inspectId)}
                onPointerMove={(e) => handleCardMove(idx, e)}
                onMouseLeave={clearInspect}
                onBlur={clearInspect}
                className={`group select-none flex flex-col border transition-colors cursor-default ${
                  isActive
                    ? 'border-[#000000] bg-[#FFFFFF] shadow-[0_24px_56px_-24px_rgba(0,0,0,0.2)]'
                    : 'border-[#D4D4D4] bg-[#FFFFFF] hover:border-[#000000]'
                }`}
              >
                <Large3DModelStage
                  variant={card.id}
                  tilt={isActive ? cardTilt : { x: 0, y: 0 }}
                />

                <div className="flex-1 flex flex-col justify-between p-5 sm:p-6 gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#000000]">
                        {card.title}
                      </h3>
                      <span className="border border-[#000000]/30 bg-[#F5F5F5] px-2 py-0.5 font-mono text-[10px] text-[#000000] font-bold shrink-0">
                        {card.stat}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-1.5 border-t border-[#E5E5E5] pt-3.5 font-mono text-[11px] text-[#404040]">
                      {card.specs.map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <span className="text-[#000000] shrink-0" aria-hidden="true">+</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="relative h-0.5 w-full bg-[#E5E5E5] overflow-hidden">
                    <div className="nw-scan-sweep absolute inset-0 bg-[#000000]" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <HoverInfoCard t={t} activeId={hoveredId} side={hoverSide} surface="light" />
      </div>
    </section>
  );
}
