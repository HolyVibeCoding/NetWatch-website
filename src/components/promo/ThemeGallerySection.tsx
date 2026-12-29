import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import {
  getThemePalette,
  PreviewThemeId,
  ThemePalette,
} from '../../utils/promoLogic';
import { useScrollReveal } from './useScrollReveal';

interface ThemeGallerySectionProps {
  t: PromoDictionary;
}

const THEME_ORDER: PreviewThemeId[] = ['cyber-slate', 'amber-triage', 'ice-telemetry'];

function MockScreenArtwork({
  kind,
  palette,
  large = false,
}: {
  kind: 'network' | 'scanner' | 'recovery';
  palette: ThemePalette;
  large?: boolean;
}) {
  const heightCls = large ? 'min-h-[360px]' : 'h-56';

  return (
    <div
      className={`rounded-xl overflow-hidden border flex flex-col justify-between transition-colors duration-300 ${heightCls}`}
      style={{
        backgroundColor: palette.bgBase,
        borderColor: palette.border,
        color: palette.textPrimary,
      }}
    >
      {/* Window bar */}
      <div
        className="flex items-center justify-between px-3.5 py-2 border-b font-mono text-[11px]"
        style={{
          backgroundColor: palette.bgSurface,
          borderColor: palette.border,
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="h-2 w-2 rounded-full shrink-0"
            style={{ backgroundColor: palette.accent }}
          />
          <span className="truncate">
            {kind === 'network' && 'NetWatch · TCP/UDP'}
            {kind === 'scanner' && 'NetWatch · Scanner 21/21'}
            {kind === 'recovery' && 'NetWatch · WinRE / EFI'}
          </span>
        </div>
        <span style={{ color: palette.ok }}>{palette.label}</span>
      </div>

      {/* Body */}
      <div className={`flex-1 p-3.5 ${large ? 'sm:p-6' : ''} flex flex-col justify-between gap-3`}>
        {kind === 'network' && (
          <>
            <svg
              viewBox="0 0 320 90"
              className={`w-full ${large ? 'h-40' : 'h-20'}`}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`galNet-${palette.id}-${large}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={palette.chartStroke} stopOpacity="0.34" />
                  <stop offset="100%" stopColor={palette.chartStroke} stopOpacity="0" />
                </linearGradient>
              </defs>
              {[22, 46, 70].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="320"
                  y2={y}
                  stroke={palette.border}
                  strokeDasharray="3 4"
                />
              ))}
              <path
                d="M0,74 L32,62 L64,68 L96,42 L128,50 L160,24 L192,40 L224,28 L256,48 L288,18 L320,30 L320,88 L0,88 Z"
                fill={`url(#galNet-${palette.id}-${large})`}
              />
              <path
                d="M0,74 L32,62 L64,68 L96,42 L128,50 L160,24 L192,40 L224,28 L256,48 L288,18 L320,30"
                fill="none"
                stroke={palette.chartStroke}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="288" cy="18" r="4" fill={palette.chartStroke} />
            </svg>
            <div className="space-y-1.5 font-mono text-[11px]">
              {[
                { p: 'msedge.exe', ip: '192.0.2.14:443', s: 'OK' },
                { p: 'svchost.exe', ip: '198.51.100.8:443', s: 'OK' },
                ...(large
                  ? [
                      { p: 'syncapp.exe', ip: '198.51.100.42:443', s: 'OK' },
                      { p: 'updater.exe', ip: '185.199.110.133:443', s: 'WARN' },
                    ]
                  : [{ p: 'updater.exe', ip: '185.199.110.133:443', s: 'WARN' }]),
              ].map((r) => (
                <div
                  key={r.p}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border"
                  style={{ backgroundColor: palette.bgElevated, borderColor: palette.border }}
                >
                  <span className="truncate">{r.p}</span>
                  <span className="hidden sm:inline tabular-nums" style={{ color: palette.textMuted }}>
                    {r.ip}
                  </span>
                  <span style={{ color: r.s === 'OK' ? palette.ok : palette.warn }}>{r.s}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {kind === 'scanner' && (
          <>
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span style={{ color: palette.textMuted }}>Persistence Vectors</span>
              <span className="tabular-nums font-semibold" style={{ color: palette.accent }}>
                21 / 21
              </span>
            </div>
            <div className="space-y-1.5 font-mono text-[11px]">
              {[
                { k: 'Registry Run Keys', v: 'OK', ok: true },
                { k: 'WMI Subscriptions', v: 'OK', ok: true },
                { k: 'Hosts Redirect Check', v: 'WARN', ok: false },
                { k: 'Scheduled Tasks', v: 'OK', ok: true },
                ...(large
                  ? [
                      { k: 'IFEO Debugger Keys', v: 'OK', ok: true },
                      { k: 'Winlogon Shell / Userinit', v: 'OK', ok: true },
                    ]
                  : []),
              ].map((r) => (
                <div
                  key={r.k}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded border"
                  style={{ backgroundColor: palette.bgElevated, borderColor: palette.border }}
                >
                  <span className="truncate">{r.k}</span>
                  <span style={{ color: r.ok ? palette.ok : palette.warn }}>{r.v}</span>
                </div>
              ))}
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: palette.bgElevated }}>
              <div
                className="h-full w-full rounded-full"
                style={{ backgroundColor: palette.accent }}
              />
            </div>
          </>
        )}

        {kind === 'recovery' && (
          <>
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div
                className="rounded-lg border p-2.5"
                style={{ backgroundColor: palette.bgElevated, borderColor: palette.border }}
              >
                <div style={{ color: palette.textMuted }}>EFI Partition</div>
                <div className="mt-1 font-semibold" style={{ color: palette.ok }}>
                  Verified
                </div>
              </div>
              <div
                className="rounded-lg border p-2.5"
                style={{ backgroundColor: palette.bgElevated, borderColor: palette.border }}
              >
                <div style={{ color: palette.textMuted }}>BCD Backup</div>
                <div className="mt-1 font-semibold" style={{ color: palette.accent }}>
                  Saved
                </div>
              </div>
            </div>
            <div
              className="rounded-lg border p-2.5 font-mono text-[11px] space-y-1.5"
              style={{ backgroundColor: palette.bgSurface, borderColor: palette.border }}
            >
              <div className="flex justify-between">
                <span style={{ color: palette.textMuted }}>bootmgfw.efi</span>
                <span style={{ color: palette.ok }}>SHA-256 OK</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: palette.textMuted }}>Safe Mode</span>
                <span style={{ color: palette.warn }}>Ready</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: palette.textMuted }}>SFC / DISM</span>
                <span style={{ color: palette.ok }}>Clean</span>
              </div>
              {large && (
                <div className="flex justify-between">
                  <span style={{ color: palette.textMuted }}>WinRE Toolkit</span>
                  <span style={{ color: palette.accent }}>Mounted</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function ThemeGallerySection({ t }: ThemeGallerySectionProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [themeId, setThemeId] = useState<PreviewThemeId>('cyber-slate');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const palette = getThemePalette(themeId);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % t.gallery.cards.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) =>
          i === null ? null : (i - 1 + t.gallery.cards.length) % t.gallery.cards.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, t.gallery.cards.length]);

  return (
    <section
      id="screenshots"
      ref={ref}
      data-preview-theme={themeId}
      className={`nw-reveal py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#00f0ff] mb-3">{t.gallery.kicker}</p>
            <h2
              className="font-display font-bold tracking-tight text-white leading-tight"
              style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', textWrap: 'balance' }}
            >
              {t.gallery.heading}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300/90">
              {t.gallery.subheading}
            </p>
          </div>

          {/* Live Theme Switcher */}
          <div
            role="group"
            aria-label={t.gallery.themeLabel}
            className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.03] p-1 self-start lg:self-end shrink-0"
          >
            {THEME_ORDER.map((id) => {
              const pal = getThemePalette(id);
              const active = themeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setThemeId(id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 font-mono text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-white/[0.1] text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: pal.accent }}
                    aria-hidden="true"
                  />
                  {t.gallery.themeNames[id]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Recolorable Preview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.gallery.cards.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              aria-label={`${card.title} — ${t.gallery.openLightbox}`}
              className="group nw-glass rounded-2xl p-4 text-left flex flex-col gap-4 transition-all duration-200 hover:-translate-y-1 hover:border-white/[0.18] cursor-pointer"
            >
              <div className="relative">
                <MockScreenArtwork kind={card.id} palette={palette} />
                <span
                  aria-hidden="true"
                  className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.15] bg-black/70 text-slate-100 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </div>
              <div>
                <div className="font-mono text-[11px] text-slate-400">{card.subtitle}</div>
                <h3 className="mt-1 font-display text-lg font-semibold text-white">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                  {card.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.gallery.cards[lightboxIdx].title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIdx(null);
          }}
        >
          <div className="nw-modal-enter nw-glass-strong w-full max-w-4xl rounded-2xl p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <div className="font-mono text-xs text-slate-400">
                  {t.gallery.themeNames[themeId]} · {t.gallery.cards[lightboxIdx].subtitle}
                </div>
                <h3 className="font-display text-2xl font-bold text-white mt-1">
                  {t.gallery.cards[lightboxIdx].title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label={t.gallery.lightboxClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-slate-200 hover:border-[#00f0ff]/45 hover:text-[#00f0ff] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <MockScreenArtwork
              kind={t.gallery.cards[lightboxIdx].id}
              palette={palette}
              large
            />

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-300 max-w-xl">
                {t.gallery.cards[lightboxIdx].caption}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + t.gallery.cards.length) % t.gallery.cards.length
                    )
                  }
                  aria-label={t.gallery.lightboxPrev}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-slate-200 hover:border-[#00f0ff]/45 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs text-slate-400 tabular-nums px-1">
                  {lightboxIdx + 1} / {t.gallery.cards.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % t.gallery.cards.length)}
                  aria-label={t.gallery.lightboxNext}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-slate-200 hover:border-[#00f0ff]/45 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
