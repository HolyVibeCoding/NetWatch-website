# NetWatch v4 — Вебсайт (промо-сторінка)

Документація коду статичного вебсайту **NetWatch v4** (офіційна промо-сторінка та центр завантаження релізів із GitHub Releases).

## Стек

- **React 19** + **TypeScript**
- **Vite 8** (`base: './'` для коректної роботи на кореневому домені та підшляхах GitHub Pages)
- **Tailwind CSS v4** (усі стилі та 60fps CSS 3D-анімації — у `src/index.css`)
- **Lucide React** (монохромні іконки)
- **Zero external requests:** жодних зовнішніх шрифтів, аналітики, cookies чи бекенду

## Особливості реалізації сайту

- Чорно-білий дизайн із суворим чергуванням секцій (темна ↔ світла): `#hero` → `#layers` → `#showcase` → `#models` → `#faq` → `#download`.
- Композиторні 60fps 3D-анімації на CSS `transform`/`opacity` без важких сторонніх 3D-рушіїв.
- Повна локалізація **UK / RU / EN** з синхронізацією URL (`?lang=uk|ru|en`), `<title>`, `description`, OpenGraph, Twitter Card, `canonical`, `hreflang` та JSON-LD (`SoftwareApplication` і `FAQPage`).
- Модальне вікно завантаження (`Compact`, `Setup`, `WinRE`) із копіюванням `SHA-256` та попередженням про можливі хибні спрацювання антивірусів / Windows SmartScreen.
- Усі приклади IP-адрес використовують тестові діапазони **RFC 5737** (`192.0.2.x`, `198.51.100.x`, `203.0.113.x`).

## Структура коду сайту

```text
├── index.html                        # Метатеги, OpenGraph, JSON-LD (SoftwareApplication + FAQPage), <noscript>
├── vite.config.ts                    # Конфігурація Vite (base: './')
├── package.json                      # Скрипти та залежності сайту
├── bun.lock                          # Lockfile (використовується у GitHub Actions)
├── .github/workflows/
│   └── deploy-pages.yml              # Автоматична збірка й деплой у GitHub Pages
├── public/
│   ├── favicon.svg                   # Монохромна іконка сайту
│   ├── og-image.png                  # Картка прев'ю 1200×630 для соцмереж
│   ├── robots.txt                    # Правила індексації + посилання на sitemap.xml
│   └── sitemap.xml                   # Карта сайту для UK / RU / EN
└── src/
    ├── main.tsx                      # Точка входу React
    ├── App.tsx                       # Головний компонент сторінки та SEO-синхронізація
    ├── index.css                     # Tailwind v4, сітки, скролбари та 60fps 3D-анімації
    ├── i18n/
    │   └── v4Translations.ts         # Усі тексти інтерфейсу, 8 інспекторів і FAQ (uk/ru/en)
    ├── utils/
    │   ├── luxuryMotion.ts           # Константи релізу, SHA-256, математика 3D/скролу/каруселі
    │   ├── luxuryMotion.test.ts      # Модульні тести логіки анімацій і артефактів
    │   └── seo.ts                    # Динамічне оновлення meta, canonical, hreflang і JSON-LD
    └── components/luxury/
        ├── LuxuryNav.tsx             # Шапка з навігацією та єдиним перемикачем мов
        ├── LuxuryHero.tsx            # Перший екран із 3D-стендом
        ├── ExplodedViewSection.tsx   # Розбір 8 шарів (4+4) при скролі
        ├── MacroShowcaseSection.tsx  # Карусель екранів 01–06 (кнопки, клавіатура, свайп)
        ├── Standalone3DModelsSection.tsx # Світлий стенд із 3D-моделями архітектури
        ├── Mono3DModels.tsx          # Геометричні CSS 3D-моделі (тесеракт, гіроскоп, моноліт)
        ├── HoverInfoCard.tsx         # Спливаючі картки опису модулів
        ├── SeoSpecsFaqSection.tsx    # Опис 8 модулів, системні вимоги та FAQ
        ├── LuxuryDownloadStage.tsx   # Блок завантаження v4.0.3 і футер із посиланням на GitHub
        └── LuxuryDownloadModal.tsx   # Модалка вибору збірки (.exe), SHA-256 і примітки AV
```

*(Допоміжні старі файли у `src/data/`, `src/components/tabs/` та `src/components/promo/` не підключаються активною точкою входу `src/App.tsx` і не входять у рендер сайту.)*

## Локальний запуск і перевірка

```bash
# Встановлення залежностей
bun install

# Режим розробки (порт 3000)
bun run dev

# Перевірка типів TypeScript
bun run lint

# Модульні тести логіки сайту
npx tsx --test src/utils/luxuryMotion.test.ts

# Продакшн-збірка у папку ./dist
bun run build

# Локальний перегляд готової збірки
bun run preview
```

*(Якщо використовуєте Node/npm замість Bun, підійдуть `npm install`, `npm run dev`, `npm run lint`, `npm run build`.)*

## Що оновлювати при нових релізах або зміні домену

1. **Новий реліз `.exe` і `SHA-256`**: запустіть `bun run sync:release` (або `bun run sync:release -- --dry-run` для перевірки без запису) або ручний workflow `.github/workflows/sync-release.yml` на GitHub Actions. Скрипт `scripts/sync-release.mjs` сам підтягне останній тег, розміри, дату та `SHA256SUMS.txt` у `src/utils/luxuryMotion.ts` і `index.html`.
2. **Власний домен замість GitHub Pages**: замініть `https://holyvibecoding.github.io/NetWatch-website` у файлах:
   - `index.html`
   - `public/robots.txt`
   - `public/sitemap.xml`
   - `src/utils/seo.ts` (`SEO_BASE_FALLBACK`)
3. **Тексти та FAQ (UK/RU/EN)**: редагуються в одному файлі `src/i18n/v4Translations.ts` (статичний дубль FAQ для пошуковиків без JS також знаходиться в `index.html`).

## Публікація на GitHub Pages

Репозиторій містить готовий workflow `.github/workflows/deploy-pages.yml` із мінімальними правами (`contents: read`, `pages: write`, `id-token: write`), який використовує `bun install --frozen-lockfile` і `bun run build`.

Щоб опублікувати сайт:
1. Завантажте код у гілку `main` (або `master`) на GitHub.
2. Відкрийте **Settings → Pages → Build and deployment → Source** і оберіть **GitHub Actions**.
3. Після першого запуску workflow сайт автоматично стане доступним за адресою GitHub Pages.

## Ліцензія та безпека

- Ліцензія: **MIT** ([`LICENSE`](./LICENSE)), надається **«як є» (AS IS)**.
- Політика безпеки, відповідального використання та приватності сайту: [`SECURITY.md`](./SECURITY.md).
