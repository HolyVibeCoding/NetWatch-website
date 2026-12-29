import { ArrowDownToLine, Check, ChevronDown, Copy } from 'lucide-react';
import { useState } from 'react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import {
  DownloadVariant,
  RELEASE_ARTIFACTS,
  RELEASE_DATE,
  RELEASE_VERSION,
} from '../../utils/promoLogic';
import { useScrollReveal } from './useScrollReveal';

interface DownloadHubSectionProps {
  t: PromoDictionary;
  onOpenDownload: (variant: DownloadVariant) => void;
}

export function DownloadHubSection({ t, onOpenDownload }: DownloadHubSectionProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [selectedChangelog, setSelectedChangelog] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedSha, setCopiedSha] = useState(false);

  const portable = RELEASE_ARTIFACTS.portable;
  const activeRelease = t.downloadHub.changelogReleases[selectedChangelog];

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(portable.sha256);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = portable.sha256;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedSha(true);
    window.setTimeout(() => setCopiedSha(false), 2000);
  };

  return (
    <section
      id="download"
      ref={ref}
      className={`nw-reveal py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="font-mono text-xs text-[#00f0ff] mb-3">{t.downloadHub.kicker}</p>
          <h2
            className="font-display font-bold tracking-tight text-white leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', textWrap: 'balance' }}
          >
            {t.downloadHub.heading}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300/90">
            {t.downloadHub.subheading}
          </p>
        </div>

        {/* Release Card */}
        <div className="nw-glass-strong rounded-2xl p-6 sm:p-8 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.8)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 border-b border-white/[0.08] pb-6">
                <div>
                  <div className="font-mono text-[11px] text-slate-400">
                    {t.downloadHub.versionLabel}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                    {RELEASE_VERSION}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-slate-400">
                    {t.downloadHub.dateLabel}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                    {RELEASE_DATE}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-slate-400">
                    {t.downloadHub.sizeLabel}
                  </div>
                  <div className="mt-1 font-mono text-lg font-bold text-white tabular-nums">
                    {portable.sizeLabel}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-slate-400">
                    {t.downloadHub.platformLabel}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-100">
                    {t.downloadHub.platformValue}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    {t.downloadHub.checksumLabel}
                  </span>
                  <span className="font-mono text-[11px] text-[#10b981]">
                    {t.downloadHub.privacyValue}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#050911] px-3.5 py-2.5">
                  <code className="font-mono text-xs text-slate-200 break-all flex-1">
                    {portable.sha256}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopySha}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 font-mono text-xs text-slate-100 hover:border-[#00f0ff]/45 hover:text-[#00f0ff] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {copiedSha ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#10b981]" />
                        {t.downloadHub.copiedSha}
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        {t.downloadHub.copySha}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Download action buttons */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onOpenDownload('portable')}
                className="nw-btn-glow inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#00f0ff] px-6 py-4 text-sm font-semibold text-[#041016] whitespace-nowrap cursor-pointer"
              >
                <ArrowDownToLine className="h-4 w-4 shrink-0" />
                {t.downloadHub.portableBtn}
              </button>

              <button
                type="button"
                onClick={() => onOpenDownload('installer')}
                className="nw-btn-ghost inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/[0.14] bg-white/[0.04] px-6 py-4 text-sm font-medium text-white hover:border-[#00f0ff]/45 hover:bg-white/[0.08] whitespace-nowrap cursor-pointer"
              >
                <ArrowDownToLine className="h-4 w-4 text-[#00f0ff] shrink-0" />
                {t.downloadHub.installerBtn}
              </button>
            </div>
          </div>
        </div>

        {/* Changelog + FAQ split */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Changelog switcher */}
          <div className="lg:col-span-6 nw-glass rounded-2xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3 className="font-display text-xl font-bold text-white">
                {t.downloadHub.changelogTitle}
              </h3>

              <div
                role="tablist"
                aria-label={t.downloadHub.changelogTitle}
                className="inline-flex items-center rounded-lg border border-white/[0.09] bg-white/[0.03] p-0.5 font-mono text-xs"
              >
                {t.downloadHub.changelogReleases.map((rel, idx) => {
                  const active = selectedChangelog === idx;
                  return (
                    <button
                      key={rel.version}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedChangelog(idx)}
                      className={`rounded-md px-3 py-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#00f0ff]/16 text-[#00f0ff]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {rel.version}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-slate-400 mb-3">
              <span className="text-[#10b981] font-semibold">{activeRelease.tag}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeRelease.date}</span>
            </div>

            <p className="text-sm leading-relaxed text-slate-200 mb-4">
              {activeRelease.summary}
            </p>

            <ul className="space-y-2.5 border-t border-white/[0.07] pt-4 text-sm text-slate-300">
              {activeRelease.changes.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 rounded-full bg-[#00f0ff] shrink-0"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* FAQ Accordion */}
          <div className="lg:col-span-6 nw-glass rounded-2xl p-6 sm:p-7">
            <h3 className="font-display text-xl font-bold text-white mb-5">
              {t.downloadHub.faqTitle}
            </h3>

            <div className="divide-y divide-white/[0.07]">
              {t.downloadHub.faqItems.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-3.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-start justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-slate-100 leading-snug">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-400 shrink-0 mt-0.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#00f0ff]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-400 pr-6">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
