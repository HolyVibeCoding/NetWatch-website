import { ArrowUp, ShieldAlert } from 'lucide-react';
import { PromoDictionary } from '../../i18n/promoTranslations';

interface FooterProps {
  t: PromoDictionary;
}

export function Footer({ t }: FooterProps) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#04060a]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        {/* Safe Mode reminder */}
        <div className="rounded-2xl border border-[#ffb020]/25 bg-[#ffb020]/[0.05] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 max-w-3xl">
            <ShieldAlert className="h-5 w-5 text-[#ffb020] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-[#ffb020]">
                {t.footer.safeModeTitle}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">
                {t.footer.safeModeBody}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="nw-btn-ghost inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white hover:border-[#00f0ff]/45 hover:text-[#00f0ff] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowUp className="h-4 w-4" />
            {t.footer.backToTop}
          </button>
        </div>

        {/* Bottom row */}
        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-4">
            <span className="font-display font-bold text-white">{t.brand}</span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-xs text-slate-400">{t.footer.copyright}</span>
          </div>

          <nav aria-label={t.footer.linksLabel} className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
            <a href="#trailer" className="hover:text-white transition-colors">
              {t.nav.trailer}
            </a>
            <a href="#modules" className="hover:text-white transition-colors">
              {t.nav.modules}
            </a>
            <a href="#screenshots" className="hover:text-white transition-colors">
              {t.nav.screenshots}
            </a>
            <a href="#comparison" className="hover:text-white transition-colors">
              {t.nav.comparison}
            </a>
            <a href="#download" className="hover:text-white transition-colors">
              {t.nav.download}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
