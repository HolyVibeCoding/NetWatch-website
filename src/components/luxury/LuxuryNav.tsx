import { useEffect, useState } from 'react';
import { V4Dictionary } from '../../i18n/v4Translations';
import { V4Lang } from '../../utils/luxuryMotion';

interface LuxuryNavProps {
  t: V4Dictionary;
  lang: V4Lang;
  onChangeLang: (lang: V4Lang) => void;
}

const LANGS: V4Lang[] = ['uk', 'ru', 'en'];

export function LuxuryNav({ t, lang, onChangeLang }: LuxuryNavProps) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const next = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(next);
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
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-16 mix-blend-difference text-[#FFFFFF] pointer-events-none">
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between gap-4 sm:gap-6 px-4 sm:px-8 pointer-events-auto">
        <a
          href="#hero"
          className="font-display text-sm sm:text-base font-bold tracking-[0.14em] whitespace-nowrap shrink-0"
        >
          {t.nav.brand}
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 font-mono text-[11px] tracking-[0.14em]"
        >
          <a
            href="#layers"
            className="whitespace-nowrap shrink-0 opacity-75 hover:opacity-100 transition-opacity"
          >
            {t.nav.layers}
          </a>
          <a
            href="#showcase"
            className="whitespace-nowrap shrink-0 opacity-75 hover:opacity-100 transition-opacity"
          >
            {t.nav.showcase}
          </a>
          <a
            href="#models"
            className="whitespace-nowrap shrink-0 opacity-75 hover:opacity-100 transition-opacity"
          >
            {t.nav.models}
          </a>
          <a
            href="#download"
            className="whitespace-nowrap shrink-0 opacity-75 hover:opacity-100 transition-opacity"
          >
            {t.download.version}
          </a>
        </nav>

        <div
          role="group"
          aria-label="Language"
          className="flex items-center gap-1 font-mono text-[11px] tracking-[0.08em] shrink-0"
        >
          {LANGS.map((code) => {
            const active = code === lang;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                aria-pressed={active}
                className={`min-h-[44px] min-w-[34px] px-1.5 sm:px-2 py-1 uppercase whitespace-nowrap shrink-0 cursor-pointer transition-opacity ${
                  active
                    ? 'opacity-100 underline underline-offset-4'
                    : 'opacity-50 hover:opacity-90'
                }`}
              >
                {code}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1px compositor-only scroll progress indicator */}
      <div
        aria-hidden="true"
        data-testid="scroll-progress-bar"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-[#FFFFFF] will-change-transform"
        style={{ transform: `scaleX(${scrollProgress.toFixed(4)})` }}
      />
    </header>
  );
}
