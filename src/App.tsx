import { useEffect, useState } from 'react';
import { ExplodedViewSection } from './components/luxury/ExplodedViewSection';
import { LuxuryDownloadModal } from './components/luxury/LuxuryDownloadModal';
import { LuxuryDownloadStage } from './components/luxury/LuxuryDownloadStage';
import { LuxuryHero } from './components/luxury/LuxuryHero';
import { LuxuryNav } from './components/luxury/LuxuryNav';
import { MacroShowcaseSection } from './components/luxury/MacroShowcaseSection';
import { SeoSpecsFaqSection } from './components/luxury/SeoSpecsFaqSection';
import { Standalone3DModelsSection } from './components/luxury/Standalone3DModelsSection';
import { V4_TRANSLATIONS } from './i18n/v4Translations';
import { V4Lang } from './utils/luxuryMotion';
import { applySeoHead, resolveInitialLang, syncLangQueryParam } from './utils/seo';

export default function App() {
  const [lang, setLang] = useState<V4Lang>(() =>
    typeof window === 'undefined' ? 'uk' : resolveInitialLang(window.location.search)
  );
  const [modalOpen, setModalOpen] = useState(false);

  const t = V4_TRANSLATIONS[lang];

  useEffect(() => {
    syncLangQueryParam(lang);
    applySeoHead(t, lang);
  }, [lang, t]);

  useEffect(() => {
    const onPopState = () => {
      setLang(resolveInitialLang(window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Background scroll lock when Download modal is open
  useEffect(() => {
    if (!modalOpen) return;

    const savedScrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const prevHtmlScrollBehavior = html.style.scrollBehavior;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      html.style.scrollBehavior = 'auto';
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
      window.scrollTo(0, savedScrollY);
      html.style.scrollBehavior = prevHtmlScrollBehavior;
    };
  }, [modalOpen]);

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF]">
      <LuxuryNav t={t} lang={lang} onChangeLang={setLang} />

      <main>
        <LuxuryHero t={t} />
        <ExplodedViewSection t={t} />
        <MacroShowcaseSection t={t} disableKeyboard={modalOpen} />
        <Standalone3DModelsSection t={t} />
        <SeoSpecsFaqSection t={t} />
        <LuxuryDownloadStage
          t={t}
          onOpenDownload={() => setModalOpen(true)}
        />
      </main>

      <LuxuryDownloadModal
        t={t}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
