import { V4Dictionary } from '../i18n/v4Translations';
import { V4_RELEASE_TAG, V4_RELEASE_URL, V4_REPO_URL, V4Lang } from './luxuryMotion';

export const SEO_BASE_FALLBACK = 'https://holyvibecoding.github.io/NetWatch-website';

const SUPPORTED_LANGS: V4Lang[] = ['uk', 'ru', 'en'];

export function resolveInitialLang(search: string): V4Lang {
  const params = new URLSearchParams(search);
  const raw = params.get('lang')?.toLowerCase();
  if (raw === 'uk' || raw === 'ru' || raw === 'en') {
    return raw;
  }
  return 'uk';
}

export function buildLangUrl(baseOriginPath: string, lang: V4Lang): string {
  const url = new URL(baseOriginPath);
  url.searchParams.set('lang', lang);
  url.hash = '';
  return url.toString();
}

export function syncLangQueryParam(lang: V4Lang): void {
  if (typeof window === 'undefined') return;
  const next = new URL(window.location.href);
  if (next.searchParams.get('lang') === lang) return;
  next.searchParams.set('lang', lang);
  window.history.replaceState(null, '', next.toString());
}

function upsertMeta(selector: string, attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(selector: string, rel: string, href: string, hreflang?: string): void {
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) {
      el.setAttribute('hreflang', hreflang);
    }
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id: string, data: Record<string, unknown>): void {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export function applySeoHead(t: V4Dictionary, lang: V4Lang): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const baseOriginPath = `${window.location.origin}${window.location.pathname}`;
  const canonicalUrl = buildLangUrl(baseOriginPath, lang);
  const ogBaseDir = /\.html?$/i.test(baseOriginPath)
    ? baseOriginPath.replace(/\/[^/]*$/, '/')
    : baseOriginPath.endsWith('/')
      ? baseOriginPath
      : `${baseOriginPath}/`;
  const ogImageUrl = new URL('og-image.png', ogBaseDir).toString();

  document.documentElement.lang = lang;
  document.title = t.pageTitle;

  upsertMeta('meta[name="description"]', 'name', 'description', t.metaDescription);

  upsertMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
  upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'NetWatch v4');
  upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', t.ogLocale);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', t.pageTitle);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', t.metaDescription);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', t.pageTitle);

  upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', t.pageTitle);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', t.metaDescription);
  upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
  upsertMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', t.pageTitle);

  upsertLink('link[rel="canonical"]', 'canonical', canonicalUrl);
  for (const code of SUPPORTED_LANGS) {
    upsertLink(
      `link[rel="alternate"][hreflang="${code}"]`,
      'alternate',
      buildLangUrl(baseOriginPath, code),
      code
    );
  }
  upsertLink('link[rel="alternate"][hreflang="x-default"]', 'alternate', baseOriginPath, 'x-default');

  upsertJsonLd('nw-jsonld-software', {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'NetWatch v4',
    softwareVersion: V4_RELEASE_TAG.replace(/^v/, ''),
    operatingSystem: 'Windows 10, Windows 11 (x64)',
    applicationCategory: 'SecurityApplication',
    inLanguage: lang,
    description: t.metaDescription,
    downloadUrl: V4_RELEASE_URL,
    codeRepository: V4_REPO_URL,
    url: canonicalUrl,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  });

  upsertJsonLd('nw-jsonld-faq', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.seo.faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  });
}
