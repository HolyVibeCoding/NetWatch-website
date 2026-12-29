import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { V4Dictionary } from '../../i18n/v4Translations';
import { computeShowcaseCardScale, V4_REPO_URL } from '../../utils/luxuryMotion';

interface LuxuryDownloadStageProps {
  t: V4Dictionary;
  onOpenDownload: () => void;
}

export function LuxuryDownloadStage({
  t,
  onOpenDownload,
}: LuxuryDownloadStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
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
    };
  }, []);

  return (
    <section
      id="download"
      className="relative min-h-[88vh] bg-[#FFFFFF] text-[#000000] flex flex-col justify-between py-16 sm:py-20 px-3.5 sm:px-8 overflow-hidden"
    >
      <div aria-hidden="true" className="nw-grid-light pointer-events-none absolute inset-0" />

      <div aria-hidden="true" className="h-4" />

      {/* Giant v4.0.3 + Single Download CTA with scroll-driven scale 0.9->1 + parallax */}
      <div
        ref={stageRef}
        className="relative z-10 mx-auto flex flex-col items-center text-center my-12 sm:my-16 will-change-transform"
        style={{
          transform: `translate3d(0, ${reveal.translateY}px, 0) scale(${reveal.scale})`,
          opacity: reveal.opacity,
        }}
      >
        <div
          className="font-display font-extrabold tracking-[-0.06em] text-[#000000] leading-[0.88] select-none will-change-transform"
          style={{
            fontSize: 'clamp(3.8rem, 19vw, 15rem)',
            transform: `translate3d(0, ${reveal.textParallaxY}px, 0)`,
          }}
        >
          {t.download.version}
        </div>

        <p className="mt-6 font-mono text-[11px] sm:text-xs tracking-[0.2em] text-[#525252]">
          {t.download.meta}
        </p>

        <button
          type="button"
          onClick={onOpenDownload}
          className="nw-btn-mono-invert mt-10 min-h-[48px] inline-flex items-center gap-3 bg-[#000000] text-[#FFFFFF] hover:bg-[#262626] px-10 py-4 font-mono text-xs font-semibold tracking-[0.22em] cursor-pointer whitespace-nowrap"
        >
          <span>{t.download.cta}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </button>
      </div>

      {/* Clean single-instance footer with brand + GitHub repository link (no duplicate language switcher) */}
      <footer className="relative z-10 mx-auto w-full max-w-[1360px] flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6 font-mono text-[11px]">
        <span className="tracking-[0.16em] text-[#000000] font-semibold">
          {t.nav.brand}
        </span>

        <span className="text-[10px] tracking-[0.16em] text-[#525252]">
          MIT · AS-IS · DEFENSIVE AUDIT
        </span>

        <a
          href={V4_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center gap-2 border border-[#000000] bg-[#FFFFFF] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] px-4 py-2 tracking-[0.14em] transition-colors whitespace-nowrap"
        >
          <span>{t.download.githubRepo}</span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
        </a>
      </footer>
    </section>
  );
}
