import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import { PromoLang } from '../../utils/promoLogic';

interface NavbarProps {
  t: PromoDictionary;
  lang: PromoLang;
  onChangeLang: (lang: PromoLang) => void;
}

const LANG_OPTIONS: Array<{ code: PromoLang; label: string }> = [
  { code: 'uk', label: 'UK' },
  { code: 'ru', label: 'RU' },
  { code: 'en', label: 'EN' },
];

export function Navbar({ t, lang, onChangeLang }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#trailer', label: t.nav.trailer },
    { href: '#modules', label: t.nav.modules },
    { href: '#screenshots', label: t.nav.screenshots },
    { href: '#comparison', label: t.nav.comparison },
    { href: '#download', label: t.nav.download },
  ];

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#05070b]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#00f0ff] transition-colors"
        >
          {t.brand}
        </a>

        {/* Zone 2: Single-line anchor links */}
        <nav
          aria-label={t.footer.linksLabel}
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-white after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#00f0ff] after:transition-all after:duration-200 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Language switcher + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center rounded-lg border border-white/[0.09] bg-white/[0.03] p-0.5 font-mono text-xs"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLang(opt.code)}
                  aria-pressed={active}
                  className={`rounded-md px-2.5 py-1.5 font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#00f0ff]/15 text-[#00f0ff]'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-slate-200 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label={t.footer.linksLabel}
          className="md:hidden border-b border-white/[0.08] bg-[#070a11]/98 backdrop-blur-xl px-4 py-3"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/[0.05] hover:text-[#00f0ff] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
