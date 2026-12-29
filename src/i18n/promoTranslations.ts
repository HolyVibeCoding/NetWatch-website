import { ModuleId, PreviewThemeId, PromoLang } from '../utils/promoLogic';

export interface ModuleItemCopy {
  id: ModuleId;
  index: string;
  title: string;
  kicker: string;
  summary: string;
  accentLabel: string;
  detailHeading: string;
  detailIntro: string;
  features: Array<{ name: string; desc: string }>;
  commandHint: string;
}

export interface TrailerSceneCopy {
  id: string;
  step: string;
  shortTitle: string;
  title: string;
  caption: string;
  badge: string;
}

export interface ComparisonRowCopy {
  feature: string;
  netwatch: string;
  taskmgr: string;
  netwatchOk: boolean;
  taskmgrOk: boolean;
}

export interface ChangelogReleaseCopy {
  version: string;
  date: string;
  tag: string;
  summary: string;
  changes: string[];
}

export interface FaqItemCopy {
  q: string;
  a: string;
}

export interface GalleryCardCopy {
  id: 'network' | 'scanner' | 'recovery';
  title: string;
  subtitle: string;
  caption: string;
}

export interface PromoDictionary {
  metaTitle: string;
  brand: string;
  nav: {
    trailer: string;
    modules: string;
    screenshots: string;
    comparison: string;
    download: string;
    menuOpen: string;
    menuClose: string;
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    subheadline: string;
    ctaDownload: string;
    ctaTrailer: string;
    metaLine: string;
    tickerPrefix: string;
    tickerItems: string[];
    windowTitle: string;
    windowTabs: string[];
    windowStatusOk: string;
    windowThreatLabel: string;
    windowChartLabel: string;
    windowChartPeak: string;
    windowTableHeaders: string[];
    windowSummaryLeft: string;
    windowSummaryRight: string;
    terminalLine: string;
  };
  trailer: {
    kicker: string;
    heading: string;
    subheading: string;
    play: string;
    pause: string;
    openModal: string;
    closeModal: string;
    prev: string;
    next: string;
    sceneLabel: string;
    scenes: TrailerSceneCopy[];
    modalTitle: string;
  };
  modules: {
    kicker: string;
    heading: string;
    subheading: string;
    inspectCta: string;
    collapseCta: string;
    items: ModuleItemCopy[];
  };
  gallery: {
    kicker: string;
    heading: string;
    subheading: string;
    themeLabel: string;
    themeNames: Record<PreviewThemeId, string>;
    openLightbox: string;
    lightboxPrev: string;
    lightboxNext: string;
    lightboxClose: string;
    cards: GalleryCardCopy[];
  };
  comparison: {
    kicker: string;
    heading: string;
    subheading: string;
    colFeature: string;
    colNetwatch: string;
    colTaskmgr: string;
    rows: ComparisonRowCopy[];
    highlightLabel: string;
    highlightStats: Array<{ value: string; label: string }>;
  };
  downloadHub: {
    kicker: string;
    heading: string;
    subheading: string;
    versionLabel: string;
    dateLabel: string;
    sizeLabel: string;
    platformLabel: string;
    platformValue: string;
    privacyLabel: string;
    privacyValue: string;
    portableBtn: string;
    installerBtn: string;
    checksumLabel: string;
    copySha: string;
    copiedSha: string;
    changelogTitle: string;
    changelogReleases: ChangelogReleaseCopy[];
    faqTitle: string;
    faqItems: FaqItemCopy[];
  };
  downloadModal: {
    title: string;
    subtitle: string;
    portableTab: string;
    installerTab: string;
    portableDesc: string;
    installerDesc: string;
    fileNameLabel: string;
    sizeLabel: string;
    targetLabel: string;
    shaLabel: string;
    copyBtn: string;
    copiedBtn: string;
    startDownload: string;
    downloading: string;
    verifying: string;
    completeTitle: string;
    completeNote: string;
    downloadManifest: string;
    resetBtn: string;
    closeBtn: string;
    safeModeTip: string;
    simulationNotice: string;
  };
  footer: {
    safeModeTitle: string;
    safeModeBody: string;
    backToTop: string;
    copyright: string;
    linksLabel: string;
  };
}

export const PROMO_TRANSLATIONS: Record<PromoLang, PromoDictionary> = {
  uk: {
    metaTitle: 'NetWatch v3 — Повний контроль над Windows',
    brand: 'NetWatch v3',
    nav: {
      trailer: 'Трейлер',
      modules: 'Модулі',
      screenshots: 'Скріншоти',
      comparison: 'Порівняння',
      download: 'Завантажити',
      menuOpen: 'Відкрити меню',
      menuClose: 'Закрити меню',
    },
    hero: {
      eyebrow: 'Windows 10 / 11 x64 · 100% офлайн · v3.0.0',
      headlineLine1: 'Повний контроль над Windows.',
      headlineLine2: 'Без компромісів.',
      subheadline:
        'Автономна Cyber SOC утиліта для діагностики мережі TCP/UDP, сканування 21 вектора загроз, порівняння знімків системи та безпечного відновлення WinRE / EFI — без хмари й телеметрії.',
      ctaDownload: 'Завантажити NetWatch v3 (.exe)',
      ctaTrailer: 'Дивитись трейлер',
      metaLine: 'Portable 18.4 MB · SHA-256 перевірка · Підтримка Safe Mode',
      tickerPrefix: 'ПОТІК ПОДІЙ',
      tickerItems: [
        'TCP/UDP: 42 активні сокети · 0 непідписаних вихідних',
        'Сканер 21/21: Hosts, DNS, Registry Run, WMI — OK',
        'EFI/BCD: хеш завантажувача відповідає еталону',
        'Snapshot Diff: 0 прихованих NTFS ADS потоків',
        'Quarantine Vault: SHA-256 маніфест готовий офлайн',
      ],
      windowTitle: 'NetWatch v3 — Live SOC Telemetry',
      windowTabs: ['TCP/UDP', 'Сканер 21/21', 'Snapshots', 'WinRE / EFI'],
      windowStatusOk: 'Офлайн · OK',
      windowThreatLabel: '0 критичних',
      windowChartLabel: 'Вихідний / вхідний трафік (КБ/с)',
      windowChartPeak: 'Пік: 482 КБ/с',
      windowTableHeaders: ['Процес / PID', 'Віддалена адреса', 'Протокол', 'Підпис', 'Статус'],
      windowSummaryLeft: 'Знімок: baseline-2026-12-28.nw',
      windowSummaryRight: 'Інтервал опитування: 500 мс',
      terminalLine: 'netwatch> verify-signature --all --offline  [OK: 42/42]',
    },
    trailer: {
      kicker: 'Інтерактивний showcase',
      heading: 'Чотири сценарії роботи на одному екрані',
      subheading:
        'Перегляньте повний цикл розслідування інциденту — від виявлення підозрілого сокета до готового звіту Incident Triage.',
      play: 'Відтворити',
      pause: 'Пауза',
      openModal: 'На весь екран',
      closeModal: 'Закрити плеєр',
      prev: 'Попередня сцена',
      next: 'Наступна сцена',
      sceneLabel: 'Сцена',
      modalTitle: 'NetWatch v3 — Інтерактивний трейлер',
      scenes: [
        {
          id: 'tcp',
          step: '01',
          shortTitle: 'TCP/UDP Моніторинг',
          title: 'Жива мапа сокетів із прив’язкою до PID та підпису',
          caption:
            'Миттєво розкриває процес, командний рядок, шлях до .exe та SHA-256 кожного активного з’єднання без драйверів ядра.',
          badge: '42 сокети · 500 мс',
        },
        {
          id: 'scanner',
          step: '02',
          shortTitle: 'Сканер загроз 21/21',
          title: 'Перевірка 21 механізму закріплення за один прохід',
          caption:
            'Сканує автозапуск, планувальник, WMI-підписки, IFEO, Winlogon, файл Hosts, проксі, сертифікати й приховані служби.',
          badge: '21/21 перевірок',
        },
        {
          id: 'diff',
          step: '03',
          shortTitle: 'Snapshots Diff',
          title: 'Порівняння стану Windows «до» і «після»',
          caption:
            'Кольоровий диференційний аналіз показує нові файли, змінені ключі реєстру, додані правила Firewall і підміни DLL.',
          badge: '3 зміни знайдено',
        },
        {
          id: 'triage',
          step: '04',
          shortTitle: 'Incident Triage звіт',
          title: 'Самодостатній HTML/JSON звіт для розбору або аудиту',
          caption:
            'Експортує хронологію подій, підозрілі артефакти, карантинні хеші та рекомендовані кроки відновлення одним кліком.',
          badge: 'Експорт офлайн',
        },
      ],
    },
    modules: {
      kicker: 'Архітектура та модулі',
      heading: 'Чотири підсистеми замість десятка утиліт',
      subheading:
        'Натисніть на будь-яку картку, щоб розкрити повний перелік інструментів, команд та сценаріїв безпечного втручання.',
      inspectCta: 'Розкрити функції',
      collapseCta: 'Згорнути',
      items: [
        {
          id: 'monitoring',
          index: '01',
          title: 'Моніторинг',
          kicker: 'Мережа · Процеси · Потоки',
          summary:
            'Повна видимість TCP/UDP з’єднань, дерева процесів, завантажених модулів та трафіку в реальному часі.',
          accentLabel: 'Cyan · Реальний час',
          detailHeading: 'Підсистема мережевої й процесної телеметрії',
          detailIntro:
            'Працює локально через Win32 IP Helper API та ETW без перехоплення SSL чи відправки пакетів на зовнішні сервери.',
          features: [
            { name: 'TCP/UDP Live Collector', desc: 'Прив’язка сокета до PID, батьківського процесу, IP, порту та стану.' },
            { name: 'Перевірка цифрового підпису', desc: 'Миттєва валідація Authenticode і позначення непідписаних бінарників.' },
            { name: 'Граф дерева процесів', desc: 'Виявлення аномальних ланцюжків на кшталт winword.exe → powershell.exe.' },
            { name: 'Лог DNS-кешу та HTTP', desc: 'Фіксація підозрілих запитів і локальна перевірка проти власних IOC-правил.' },
            { name: 'Миттєвий експорт таблиці', desc: 'Збереження зрізу в CSV або JSON для подальшого аналізу.' },
            { name: 'Блокування правила Firewall', desc: 'Одноразова ізоляція PID із можливістю безпечного відкату.' },
          ],
          commandHint: 'Shortcut: Ctrl+1 · Refresh 500 ms',
        },
        {
          id: 'system',
          index: '02',
          title: 'Система',
          kicker: 'Автозапуск · Служби · Стан',
          summary:
            'Контроль точок автозапуску, планувальника, встановлених пакетів і глибокий сканер загроз 21/21.',
          accentLabel: 'Emerald · Аудит 21/21',
          detailHeading: 'Аудит закріплення та керування сервісами Windows',
          detailIntro:
            'Об’єднує можливості монітора автозавантаження, інспектора служб та безпечного розблокувальника файлів.',
          features: [
            { name: 'Сканер загроз 21/21', desc: 'Комплексна перевірка Run/RunOnce, WMI, IFEO, AppInit_DLLs та COM-перехоплень.' },
            { name: 'Контроль автозапуску', desc: 'Тимчасове вимкнення записів без остаточного видалення з резервною копією.' },
            { name: 'Інспектор служб і драйверів', desc: 'Фільтрація сторонніх kernel-драйверів та перевірка їхніх хешів SHA-256.' },
            { name: 'Unlocker заблокованих файлів', desc: 'Пошук дескрипторів, що тримають DLL чи каталог, і акуратне звільнення.' },
            { name: 'Історія хешів файлів', desc: 'Локальна SQLite-база змін критичних системних файлів у часі.' },
            { name: 'Менеджер деінсталяції', desc: 'Чисте видалення залишкових записів реєстру та каталогів.' },
          ],
          commandHint: 'Shortcut: Ctrl+2 · Rollback Enabled',
        },
        {
          id: 'recovery',
          index: '03',
          title: 'Відновлення (WinRE / EFI)',
          kicker: 'Завантажувач · Safe Mode · Бекап',
          summary:
            'Інструменти для порятунку ОС після збою або атаки: аудит EFI/BCD, Safe Mode профілі та відновлення системних файлів.',
          accentLabel: 'Amber · Критичні дії',
          detailHeading: 'Автономний контур відновлення Windows і завантажувача',
          detailIntro:
            'Кожна операція вимагає явного підтвердження, створює локальний бекап BCD/реєстру і рекомендує запуск у Safe Mode.',
          features: [
            { name: 'Аудит розділу EFI та BCD', desc: 'Перевірка цілісності bootmgfw.efi, записів завантаження та тестового режиму.' },
            { name: 'Профілі Safe Mode', desc: 'Перемикання в безпечний режим із мережею або без неї в один клік.' },
            { name: 'Обгортка SFC / DISM', desc: 'Поетапне відновлення сховища компонентів WinSxS із читабельним логом.' },
            { name: 'Карантин із відкатом', desc: 'Ізоляція підозрілих файлів із шифрованим мета-маніфестом SHA-256.' },
            { name: 'WinRE інтеграція', desc: 'Підготовка портативного образу для відновлення з командного рядка WinRE.' },
            { name: 'Точки порівняння Snapshots', desc: 'Створення еталонного знімка після чистого встановлення системи.' },
          ],
          commandHint: 'Requires elevation · Backup created first',
        },
        {
          id: 'tools',
          index: '04',
          title: 'Інструменти',
          kicker: 'ADS · DNS/Hosts · Timeline · Офлайн',
          summary:
            'Набір для щоденного розбору інцидентів: інспектор NTFS ADS, редактор Hosts, Timeline та офлайн міні-ігри для перерви.',
          accentLabel: 'Cyan · Додатковий набір',
          detailHeading: 'Утиліти розслідування, гігієни та автономного режиму',
          detailIntro:
            'Усі модулі упаковані в один бінарний файл і працюють без встановлення Python, PowerShell-модулів чи інтернету.',
          features: [
            { name: 'NTFS ADS Inspector', desc: 'Пошук і очищення прихованих альтернативних потоків даних у каталогах.' },
            { name: 'Редактор DNS і Hosts', desc: 'Візуальне порівняння із чистим еталоном, виявлення редиректів та бекап.' },
            { name: 'Timeline подій', desc: 'Єдина часова шкала запусків, мережевих алертів, змін реєстру та файлів.' },
            { name: 'Локальні IOC-правила', desc: 'Підтримка власних списків хешів, доменів та IP без хмарної синхронізації.' },
            { name: 'Очищення кешу та тимчасових файлів', desc: 'Безпечне звільнення місця з попереднім підрахунком розміру.' },
            { name: 'Офлайн міні-ігри', desc: 'Легкі вбудовані головоломки, щоб перезавантажитись під час довгих сканів.' },
          ],
          commandHint: 'Shortcut: Ctrl+K · Command Palette',
        },
      ],
    },
    gallery: {
      kicker: 'Галерея інтерфейсу',
      heading: 'Три калібровані теми для різних задач',
      subheading:
        'Перемикайте тему наживо — усі три прев’ю-екрани перефарбовуються миттєво. Натисніть на будь-який макет для перегляду в lightbox.',
      themeLabel: 'Активна тема:',
      themeNames: {
        'cyber-slate': 'Cyber Slate',
        'amber-triage': 'Amber Triage',
        'ice-telemetry': 'Ice Telemetry',
      },
      openLightbox: 'Відкрити у lightbox',
      lightboxPrev: 'Попередній скріншот',
      lightboxNext: 'Наступний скріншот',
      lightboxClose: 'Закрити lightbox',
      cards: [
        {
          id: 'network',
          title: 'Мережевий монітор TCP/UDP',
          subtitle: 'Live PID · Sparkline · Підписи',
          caption: 'Швидке відстеження активних сокетів із миттєвою ізоляцією підозрілих з’єднань.',
        },
        {
          id: 'scanner',
          title: 'Сканер загроз 21/21',
          subtitle: 'Автозапуск · WMI · Hosts · IFEO',
          caption: 'Зведена матриця перевірок із поясненням ризику та безпечним відкатом кожної зміни.',
        },
        {
          id: 'recovery',
          title: 'Консоль WinRE та EFI',
          subtitle: 'BCD · Safe Mode · Бекап',
          caption: 'Покрокова верифікація завантажувача та створення резервних копій перед ремонтом.',
        },
      ],
    },
    comparison: {
      kicker: 'Переваги та порівняння',
      heading: 'NetWatch v3 vs Стандартний Диспетчер завдань',
      subheading:
        'Диспетчер завдань показує симптоми. NetWatch v3 розкриває джерело проблеми та дає інструменти для її усунення без доступу до інтернету.',
      colFeature: 'Можливість',
      colNetwatch: 'NetWatch v3',
      colTaskmgr: 'Диспетчер завдань',
      highlightLabel: 'Ключові метрики релізу v3.0.0',
      highlightStats: [
        { value: '< 1.2 с', label: 'Холодний старт portable .exe' },
        { value: '100%', label: 'Офлайн-робота без телеметрії' },
        { value: '21 / 21', label: 'Векторів автозапуску і загроз' },
        { value: '18.4 MB', label: 'Розмір єдиного бінарника' },
      ],
      rows: [
        {
          feature: 'Прив’язка TCP/UDP сокетів до PID, шляху та SHA-256',
          netwatch: 'Вбудовано в реальному часі',
          taskmgr: 'Відсутнє',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: '100% офлайн-приватність без телеметрії й хмари',
          netwatch: 'Нуль зовнішніх запитів',
          taskmgr: 'Базова ОС-телеметрія',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Швидкість холодного запуску з флешки (Portable)',
          netwatch: '1.1 с · один файл .exe',
          taskmgr: 'Прив’язаний до ОС',
          netwatchOk: true,
          taskmgrOk: true,
        },
        {
          feature: 'Сканер загроз та автозапуску 21/21 з відкатом',
          netwatch: 'Повний аудит і карантин',
          taskmgr: 'Лише базові вкладки Startup',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Порівняння знімків системи (Snapshots Diff)',
          netwatch: 'Файли, реєстр, Firewall',
          taskmgr: 'Не підтримується',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Аудит EFI/BCD та швидкий перехід у Safe Mode',
          netwatch: 'Із попереднім бекапом',
          taskmgr: 'Потрібні сторонні команди',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Інспектор NTFS ADS і редактор DNS / Hosts',
          netwatch: 'Візуальний diff + відновлення',
          taskmgr: 'Відсутнє',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Експорт звіту Incident Triage (HTML / JSON)',
          netwatch: 'Готовий офлайн-звіт в 1 клік',
          taskmgr: 'Лише скріншот вручну',
          netwatchOk: true,
          taskmgrOk: false,
        },
      ],
    },
    downloadHub: {
      kicker: 'Download Hub',
      heading: 'Завантажити NetWatch v3.0.0',
      subheading:
        'Оберіть портативний єдиний файл для діагностики з флешки або інсталятор з інтеграцією WinRE. Перед запуском перевіряйте контрольну суму SHA-256.',
      versionLabel: 'Версія',
      dateLabel: 'Дата релізу',
      sizeLabel: 'Розмір',
      platformLabel: 'Платформа',
      platformValue: 'Windows 10 / 11 (x64)',
      privacyLabel: 'Мережа',
      privacyValue: '0 телеметрії · 100% офлайн',
      portableBtn: 'Portable (.exe · 18.4 MB)',
      installerBtn: 'Installer (.exe · 22.9 MB)',
      checksumLabel: 'Контрольна сума Portable SHA-256',
      copySha: 'Копіювати SHA-256',
      copiedSha: 'Скопійовано',
      changelogTitle: 'Історія змін',
      changelogReleases: [
        {
          version: 'v3.0.0',
          date: '2026-12-20',
          tag: 'Актуальний',
          summary: 'Повний редизайн рушія телеметрії, модуль WinRE/EFI та три колірні теми.',
          changes: [
            'Додано сканер 21/21 векторів закріплення з безпечним карантином і відкатом.',
            'Реалізовано Snapshots Diff для порівняння файлів, реєстру та правил Firewall.',
            'Додано теми Cyber Slate, Amber Triage та Ice Telemetry з миттєвим перемиканням.',
            'Впроваджено експорт самодостатніх звітів Incident Triage (HTML / JSON).',
          ],
        },
        {
          version: 'v2.4.1',
          date: '2026-09-14',
          tag: 'Стабільний',
          summary: 'Оптимізація споживання пам’яті та виправлення розбору IPv6 сокетів.',
          changes: [
            'Зменшено навантаження на CPU під час 500 мс опитування сокетів на 38%.',
            'Додано перевірку цифрових підписів Authenticode у фоновому кеші.',
            'Покращено роботу Unlocker із файлами, заблокованими системними службами.',
          ],
        },
        {
          version: 'v2.1.0',
          date: '2026-05-03',
          tag: 'Архів',
          summary: 'Перша інтеграція інспектора NTFS ADS та візуального редактора Hosts.',
          changes: [
            'Додано пошук прихованих потоків NTFS ADS із можливістю безпечного очищення.',
            'Вбудовано бекап і порівняння файлу Hosts із заводським еталоном.',
            'Оновлено локальний перемикач мов UK / RU / EN.',
          ],
        },
      ],
      faqTitle: 'Часті запитання',
      faqItems: [
        {
          q: 'Чи відправляє NetWatch v3 дані на сервери або у хмару?',
          a: 'Ні. Утиліта повністю автономна: усі перевірки, хеші SHA-256, IOC-правила та історія змін зберігаються виключно локально на вашому диску.',
        },
        {
          q: 'Чим відрізняється Portable від Installer?',
          a: 'Portable працює без інсталяції навіть із USB-флешки або в Safe Mode. Installer додає ярлики меню «Пуск», інтеграцію з командним рядком та хук для WinRE.',
        },
        {
          q: 'Чи безпечно запускати модуль відновлення WinRE / EFI?',
          a: 'Кожна дія в модулі відновлення спершу створює резервну копію розділу BCD та запитує ручне підтвердження. Для критичних правок ми рекомендуємо вхід через Safe Mode.',
        },
        {
          q: 'Які права потрібні для роботи всіх 4 підсистем?',
          a: 'Базовий перегляд процесів і мережі працює під звичайним користувачем. Для повного сканування 21/21, блокування сокетів, EFI/BCD та Unlocker потрібні права адміністратора.',
        },
      ],
    },
    downloadModal: {
      title: 'Завантаження NetWatch v3',
      subtitle: 'Оберіть збірку, перевірте хеш SHA-256 та завантажте маніфест релізу.',
      portableTab: 'Portable',
      installerTab: 'Installer',
      portableDesc: 'Один автономний .exe файл без записів у реєстрі. Ідеально для флешки та Safe Mode.',
      installerDesc: 'Повний пакет із ярликами, перевіркою інтеграції WinRE та авто-бекапом налаштувань.',
      fileNameLabel: 'Файл',
      sizeLabel: 'Розмір',
      targetLabel: 'Середовище',
      shaLabel: 'Контрольна сума SHA-256',
      copyBtn: 'Копіювати',
      copiedBtn: 'Скопійовано',
      startDownload: 'Почати завантаження',
      downloading: 'Завантаження пакета…',
      verifying: 'Перевірка контрольної суми SHA-256…',
      completeTitle: 'Пакет готовий до перевірки',
      completeNote:
        'Демо-режим промо-сторінки завершив симуляцію завантаження та верифікацію SHA-256. Ви можете зберегти текстовий маніфест релізу з командою перевірки PowerShell.',
      downloadManifest: 'Зберегти маніфест (.txt)',
      resetBtn: 'Завантажити ще раз',
      closeBtn: 'Закрити',
      safeModeTip: 'Порада: для ремонту EFI/WinRE запускайте утиліту в Safe Mode.',
      simulationNotice: 'Симуляція завантаження (промо-версія)',
    },
    footer: {
      safeModeTitle: 'Нагадування про Safe Mode',
      safeModeBody:
        'Перед глибоким очищенням автозапуску, карантином системних DLL або правкою завантажувача EFI/BCD рекомендуємо завантажити Windows у Safe Mode та зберегти Snapshot.',
      backToTop: 'Нагору',
      copyright: '© 2026 NetWatch v3 · Офлайн-діагностика Windows',
      linksLabel: 'Навігація',
    },
  },

  ru: {
    metaTitle: 'NetWatch v3 — Полный контроль над Windows',
    brand: 'NetWatch v3',
    nav: {
      trailer: 'Трейлер',
      modules: 'Модули',
      screenshots: 'Скриншоты',
      comparison: 'Сравнение',
      download: 'Скачать',
      menuOpen: 'Открыть меню',
      menuClose: 'Закрыть меню',
    },
    hero: {
      eyebrow: 'Windows 10 / 11 x64 · 100% офлайн · v3.0.0',
      headlineLine1: 'Полный контроль над Windows.',
      headlineLine2: 'Без компромиссов.',
      subheadline:
        'Автономная Cyber SOC утилита для диагностики сети TCP/UDP, сканирования 21 вектора угроз, сравнения снимков системы и безопасного восстановления WinRE / EFI — без облака и телеметрии.',
      ctaDownload: 'Скачать NetWatch v3 (.exe)',
      ctaTrailer: 'Смотреть трейлер',
      metaLine: 'Portable 18.4 MB · SHA-256 проверка · Поддержка Safe Mode',
      tickerPrefix: 'ПОТОК СОБЫТИЙ',
      tickerItems: [
        'TCP/UDP: 42 активных сокета · 0 неподписанных исходящих',
        'Сканер 21/21: Hosts, DNS, Registry Run, WMI — OK',
        'EFI/BCD: хеш загрузчика совпадает с эталоном',
        'Snapshot Diff: 0 скрытых NTFS ADS потоков',
        'Quarantine Vault: SHA-256 манифест готов офлайн',
      ],
      windowTitle: 'NetWatch v3 — Live SOC Telemetry',
      windowTabs: ['TCP/UDP', 'Сканер 21/21', 'Snapshots', 'WinRE / EFI'],
      windowStatusOk: 'Офлайн · OK',
      windowThreatLabel: '0 критических',
      windowChartLabel: 'Исходящий / входящий трафик (КБ/с)',
      windowChartPeak: 'Пик: 482 КБ/с',
      windowTableHeaders: ['Процесс / PID', 'Удалённый адрес', 'Протокол', 'Подпись', 'Статус'],
      windowSummaryLeft: 'Снимок: baseline-2026-12-28.nw',
      windowSummaryRight: 'Интервал опроса: 500 мс',
      terminalLine: 'netwatch> verify-signature --all --offline  [OK: 42/42]',
    },
    trailer: {
      kicker: 'Интерактивный showcase',
      heading: 'Четыре сценария работы на одном экране',
      subheading:
        'Пройдите весь цикл расследования инцидента — от обнаружения подозрительного сокета до готового отчёта Incident Triage.',
      play: 'Воспроизвести',
      pause: 'Пауза',
      openModal: 'На весь экран',
      closeModal: 'Закрыть плеер',
      prev: 'Предыдущая сцена',
      next: 'Следующая сцена',
      sceneLabel: 'Сцена',
      modalTitle: 'NetWatch v3 — Интерактивный трейлер',
      scenes: [
        {
          id: 'tcp',
          step: '01',
          shortTitle: 'TCP/UDP Мониторинг',
          title: 'Живая карта сокетов с привязкой к PID и подписи',
          caption:
            'Мгновенно раскрывает процесс, командную строку, путь к .exe и SHA-256 каждого активного соединения без драйверов ядра.',
          badge: '42 сокета · 500 мс',
        },
        {
          id: 'scanner',
          step: '02',
          shortTitle: 'Сканер угроз 21/21',
          title: 'Проверка 21 механизма закрепления за один проход',
          caption:
            'Сканирует автозапуск, планировщик, WMI-подписки, IFEO, Winlogon, файл Hosts, прокси, сертификаты и скрытые службы.',
          badge: '21/21 проверок',
        },
        {
          id: 'diff',
          step: '03',
          shortTitle: 'Snapshots Diff',
          title: 'Сравнение состояния Windows «до» и «после»',
          caption:
            'Наглядный дифференциальный анализ показывает новые файлы, изменённые ключи реестра, правила Firewall и подмены DLL.',
          badge: '3 изменения найдено',
        },
        {
          id: 'triage',
          step: '04',
          shortTitle: 'Incident Triage отчёт',
          title: 'Самодостаточный HTML/JSON отчёт для разбора или аудита',
          caption:
            'Экспортирует хронологию событий, подозрительные артефакты, карантинные хеши и шаги восстановления в один клик.',
          badge: 'Экспорт офлайн',
        },
      ],
    },
    modules: {
      kicker: 'Архитектура и модули',
      heading: 'Четыре подсистемы вместо десятка утилит',
      subheading:
        'Нажмите на любую карточку, чтобы раскрыть полный перечень инструментов, команд и сценариев безопасного вмешательства.',
      inspectCta: 'Раскрыть функции',
      collapseCta: 'Свернуть',
      items: [
        {
          id: 'monitoring',
          index: '01',
          title: 'Мониторинг',
          kicker: 'Сеть · Процессы · Потоки',
          summary:
            'Полная видимость TCP/UDP соединений, дерева процессов, загруженных модулей и трафика в реальном времени.',
          accentLabel: 'Cyan · Реальное время',
          detailHeading: 'Подсистема сетевой и процессной телеметрии',
          detailIntro:
            'Работает локально через Win32 IP Helper API и ETW без перехвата SSL и отправки пакетов на внешние серверы.',
          features: [
            { name: 'TCP/UDP Live Collector', desc: 'Привязка сокета к PID, родительскому процессу, IP, порту и состоянию.' },
            { name: 'Проверка цифровой подписи', desc: 'Мгновенная валидация Authenticode и выделение неподписанных бинарников.' },
            { name: 'Граф дерева процессов', desc: 'Выявление аномальных цепочек вроде winword.exe → powershell.exe.' },
            { name: 'Лог DNS-кеша и HTTP', desc: 'Фиксация подозрительных запросов и локальная проверка по своим IOC-правилам.' },
            { name: 'Мгновенный экспорт таблицы', desc: 'Сохранение среза в CSV или JSON для дальнейшего разбора.' },
            { name: 'Блокировка правилом Firewall', desc: 'Разовая изоляция PID с возможностью безопасного отката.' },
          ],
          commandHint: 'Shortcut: Ctrl+1 · Refresh 500 ms',
        },
        {
          id: 'system',
          index: '02',
          title: 'Система',
          kicker: 'Автозапуск · Службы · Состояние',
          summary:
            'Контроль точек автозапуска, планировщика, установленных пакетов и глубокий сканер угроз 21/21.',
          accentLabel: 'Emerald · Аудит 21/21',
          detailHeading: 'Аудит закрепления и управление сервисами Windows',
          detailIntro:
            'Объединяет возможности монитора автозагрузки, инспектора служб и безопасного разблокировщика файлов.',
          features: [
            { name: 'Сканер угроз 21/21', desc: 'Комплексная проверка Run/RunOnce, WMI, IFEO, AppInit_DLLs и COM-перехватов.' },
            { name: 'Контроль автозапуска', desc: 'Временное отключение записей без удаления с резервной копией.' },
            { name: 'Инспектор служб и драйверов', desc: 'Фильтрация сторонних kernel-драйверов и проверка хешей SHA-256.' },
            { name: 'Unlocker заблокированных файлов', desc: 'Поиск дескрипторов, удерживающих DLL или папку, и аккуратное освобождение.' },
            { name: 'История хешей файлов', desc: 'Локальная SQLite-база изменений критических системных файлов.' },
            { name: 'Менеджер деинсталляции', desc: 'Чистое удаление остаточных записей реестра и каталогов.' },
          ],
          commandHint: 'Shortcut: Ctrl+2 · Rollback Enabled',
        },
        {
          id: 'recovery',
          index: '03',
          title: 'Восстановление (WinRE / EFI)',
          kicker: 'Загрузчик · Safe Mode · Бэкап',
          summary:
            'Инструменты спасения ОС после сбоя или атаки: аудит EFI/BCD, Safe Mode профили и восстановление системных файлов.',
          accentLabel: 'Amber · Критические действия',
          detailHeading: 'Автономный контур восстановления Windows и загрузчика',
          detailIntro:
            'Каждая операция требует явного подтверждения, создаёт локальный бэкап BCD/реестра и рекомендует запуск в Safe Mode.',
          features: [
            { name: 'Аудит раздела EFI и BCD', desc: 'Проверка целостности bootmgfw.efi, записей загрузки и тестового режима.' },
            { name: 'Профили Safe Mode', desc: 'Переключение в безопасный режим с сетью или без неё в один клик.' },
            { name: 'Обёртка SFC / DISM', desc: 'Поэтапное восстановление хранилища WinSxS с читаемым журналом.' },
            { name: 'Карантин с откатом', desc: 'Изоляция подозрительных файлов с мета-манифестом SHA-256.' },
            { name: 'Интеграция WinRE', desc: 'Подготовка портативного образа для запуска из консоли WinRE.' },
            { name: 'Точки сравнения Snapshots', desc: 'Создание эталонного снимка после чистой установки системы.' },
          ],
          commandHint: 'Requires elevation · Backup created first',
        },
        {
          id: 'tools',
          index: '04',
          title: 'Инструменты',
          kicker: 'ADS · DNS/Hosts · Timeline · Офлайн',
          summary:
            'Набор для ежедневного разбора инцидентов: инспектор NTFS ADS, редактор Hosts, Timeline и офлайн мини-игры.',
          accentLabel: 'Cyan · Дополнительный набор',
          detailHeading: 'Утилиты расследования, гигиены и автономного режима',
          detailIntro:
            'Все модули упакованы в один бинарный файл и работают без Python, сторонних модулей PowerShell или интернета.',
          features: [
            { name: 'NTFS ADS Inspector', desc: 'Поиск и очистка скрытых альтернативных потоков данных в каталогах.' },
            { name: 'Редактор DNS и Hosts', desc: 'Визуальное сравнение с эталоном, выявление редиректов и бэкап.' },
            { name: 'Timeline событий', desc: 'Единая шкала запусков, сетевых алертов, изменений реестра и файлов.' },
            { name: 'Локальные IOC-правила', desc: 'Поддержка своих списков хешей, доменов и IP без облачной синхронизации.' },
            { name: 'Очистка кеша и временных файлов', desc: 'Безопасное освобождение места с предварительным подсчётом объёма.' },
            { name: 'Офлайн мини-игры', desc: 'Лёгкие встроенные головоломки для перерыва во время долгих сканов.' },
          ],
          commandHint: 'Shortcut: Ctrl+K · Command Palette',
        },
      ],
    },
    gallery: {
      kicker: 'Галерея интерфейса',
      heading: 'Три калиброванные темы для разных задач',
      subheading:
        'Переключайте тему наживо — все три превью-экрана перекрашиваются мгновенно. Нажмите на любой макет для просмотра в lightbox.',
      themeLabel: 'Активная тема:',
      themeNames: {
        'cyber-slate': 'Cyber Slate',
        'amber-triage': 'Amber Triage',
        'ice-telemetry': 'Ice Telemetry',
      },
      openLightbox: 'Открыть в lightbox',
      lightboxPrev: 'Предыдущий скриншот',
      lightboxNext: 'Следующий скриншот',
      lightboxClose: 'Закрыть lightbox',
      cards: [
        {
          id: 'network',
          title: 'Сетевой монитор TCP/UDP',
          subtitle: 'Live PID · Sparkline · Подписи',
          caption: 'Быстрое отслеживание активных сокетов с мгновенной изоляцией подозрительных соединений.',
        },
        {
          id: 'scanner',
          title: 'Сканер угроз 21/21',
          subtitle: 'Автозапуск · WMI · Hosts · IFEO',
          caption: 'Сводная матрица проверок с пояснением риска и безопасным откатом каждого изменения.',
        },
        {
          id: 'recovery',
          title: 'Консоль WinRE и EFI',
          subtitle: 'BCD · Safe Mode · Бэкап',
          caption: 'Пошаговая верификация загрузчика и создание резервных копий перед ремонтом.',
        },
      ],
    },
    comparison: {
      kicker: 'Преимущества и сравнение',
      heading: 'NetWatch v3 vs Стандартный Диспетчер задач',
      subheading:
        'Диспетчер задач показывает симптомы. NetWatch v3 раскрывает первопричину и даёт инструменты для её устранения без интернета.',
      colFeature: 'Возможность',
      colNetwatch: 'NetWatch v3',
      colTaskmgr: 'Диспетчер задач',
      highlightLabel: 'Ключевые метрики релиза v3.0.0',
      highlightStats: [
        { value: '< 1.2 с', label: 'Холодный старт portable .exe' },
        { value: '100%', label: 'Офлайн-работа без телеметрии' },
        { value: '21 / 21', label: 'Векторов автозапуска и угроз' },
        { value: '18.4 MB', label: 'Размер единого бинарника' },
      ],
      rows: [
        {
          feature: 'Привязка TCP/UDP сокетов к PID, пути и SHA-256',
          netwatch: 'Встроено в реальном времени',
          taskmgr: 'Отсутствует',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: '100% офлайн-приватность без телеметрии и облака',
          netwatch: 'Ноль внешних запросов',
          taskmgr: 'Базовая телеметрия ОС',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Скорость холодного запуска с флешки (Portable)',
          netwatch: '1.1 с · один файл .exe',
          taskmgr: 'Привязан к ОС',
          netwatchOk: true,
          taskmgrOk: true,
        },
        {
          feature: 'Сканер угроз и автозапуска 21/21 с откатом',
          netwatch: 'Полный аудит и карантин',
          taskmgr: 'Только вкладка Startup',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Сравнение снимков системы (Snapshots Diff)',
          netwatch: 'Файлы, реестр, Firewall',
          taskmgr: 'Не поддерживается',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Аудит EFI/BCD и быстрый переход в Safe Mode',
          netwatch: 'С предварительным бэкапом',
          taskmgr: 'Нужны сторонние команды',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Инспектор NTFS ADS и редактор DNS / Hosts',
          netwatch: 'Визуальный diff + откат',
          taskmgr: 'Отсутствует',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Экспорт отчёта Incident Triage (HTML / JSON)',
          netwatch: 'Готовый офлайн-отчёт в 1 клик',
          taskmgr: 'Только скриншот вручную',
          netwatchOk: true,
          taskmgrOk: false,
        },
      ],
    },
    downloadHub: {
      kicker: 'Download Hub',
      heading: 'Скачать NetWatch v3.0.0',
      subheading:
        'Выберите портативный файл для диагностики с флешки или установщик с интеграцией WinRE. Перед запуском сверяйте SHA-256.',
      versionLabel: 'Версия',
      dateLabel: 'Дата релиза',
      sizeLabel: 'Размер',
      platformLabel: 'Платформа',
      platformValue: 'Windows 10 / 11 (x64)',
      privacyLabel: 'Сеть',
      privacyValue: '0 телеметрии · 100% офлайн',
      portableBtn: 'Portable (.exe · 18.4 MB)',
      installerBtn: 'Installer (.exe · 22.9 MB)',
      checksumLabel: 'Контрольная сумма Portable SHA-256',
      copySha: 'Копировать SHA-256',
      copiedSha: 'Скопировано',
      changelogTitle: 'История изменений',
      changelogReleases: [
        {
          version: 'v3.0.0',
          date: '2026-12-20',
          tag: 'Актуальный',
          summary: 'Полный редизайн движка телеметрии, модуль WinRE/EFI и три цветовые темы.',
          changes: [
            'Добавлен сканер 21/21 векторов закрепления с безопасным карантином и откатом.',
            'Реализован Snapshots Diff для сравнения файлов, реестра и правил Firewall.',
            'Добавлены темы Cyber Slate, Amber Triage и Ice Telemetry с мгновенным переключением.',
            'Внедрён экспорт самодостаточных отчётов Incident Triage (HTML / JSON).',
          ],
        },
        {
          version: 'v2.4.1',
          date: '2026-09-14',
          tag: 'Стабильный',
          summary: 'Оптимизация потребления памяти и исправление разбора IPv6 сокетов.',
          changes: [
            'Снижена нагрузка на CPU при опросе сокетов 500 мс на 38%.',
            'Добавлена проверка цифровых подписей Authenticode в фоновом кеше.',
            'Улучшена работа Unlocker с файлами, заблокированными службами ОС.',
          ],
        },
        {
          version: 'v2.1.0',
          date: '2026-05-03',
          tag: 'Архив',
          summary: 'Первая интеграция инспектора NTFS ADS и визуального редактора Hosts.',
          changes: [
            'Добавлен поиск скрытых потоков NTFS ADS с безопасной очисткой.',
            'Встроен бэкап и сравнение файла Hosts с заводским эталоном.',
            'Обновлён локальный переключатель языков UK / RU / EN.',
          ],
        },
      ],
      faqTitle: 'Частые вопросы',
      faqItems: [
        {
          q: 'Отправляет ли NetWatch v3 данные на серверы или в облако?',
          a: 'Нет. Утилита полностью автономна: все проверки, хеши SHA-256, IOC-правила и история изменений хранятся исключительно локально на диске.',
        },
        {
          q: 'Чем отличается Portable от Installer?',
          a: 'Portable запускается без установки даже с USB-флешки или в Safe Mode. Installer добавляет ярлыки, интеграцию с консолью и хук для WinRE.',
        },
        {
          q: 'Безопасно ли запускать модуль восстановления WinRE / EFI?',
          a: 'Каждое действие сначала создаёт резервную копию BCD и требует ручного подтверждения. Для критических правок мы рекомендуем Safe Mode.',
        },
        {
          q: 'Какие права нужны для работы всех 4 подсистем?',
          a: 'Базовый просмотр процессов и сети работает под обычным пользователем. Для сканирования 21/21, блокировки сокетов, EFI/BCD и Unlocker нужны права администратора.',
        },
      ],
    },
    downloadModal: {
      title: 'Загрузка NetWatch v3',
      subtitle: 'Выберите сборку, проверьте хеш SHA-256 и сохраните манифест релиза.',
      portableTab: 'Portable',
      installerTab: 'Installer',
      portableDesc: 'Один автономный .exe файл без записей в реестре. Идеально для флешки и Safe Mode.',
      installerDesc: 'Полный пакет с ярлыками, интеграцией WinRE и авто-бэкапом настроек.',
      fileNameLabel: 'Файл',
      sizeLabel: 'Размер',
      targetLabel: 'Среда',
      shaLabel: 'Контрольная сумма SHA-256',
      copyBtn: 'Копировать',
      copiedBtn: 'Скопировано',
      startDownload: 'Начать загрузку',
      downloading: 'Загрузка пакета…',
      verifying: 'Проверка контрольной сумы SHA-256…',
      completeTitle: 'Пакет готов к проверке',
      completeNote:
        'Демо-режим промо-страницы завершил симуляцию загрузки и верификацию SHA-256. Вы можете сохранить текстовый манифест релиза с командой проверки PowerShell.',
      downloadManifest: 'Сохранить манифест (.txt)',
      resetBtn: 'Скачать ещё раз',
      closeBtn: 'Закрыть',
      safeModeTip: 'Совет: для ремонта EFI/WinRE запускайте утилиту в Safe Mode.',
      simulationNotice: 'Симуляция загрузки (промо-версия)',
    },
    footer: {
      safeModeTitle: 'Напоминание о Safe Mode',
      safeModeBody:
        'Перед глубокой очисткой автозапуска, карантином системных DLL или правкой загрузчика EFI/BCD рекомендуем загрузить Windows в Safe Mode и сохранить Snapshot.',
      backToTop: 'Наверх',
      copyright: '© 2026 NetWatch v3 · Офлайн-диагностика Windows',
      linksLabel: 'Навигация',
    },
  },

  en: {
    metaTitle: 'NetWatch v3 — Full Control Over Windows',
    brand: 'NetWatch v3',
    nav: {
      trailer: 'Trailer',
      modules: 'Modules',
      screenshots: 'Screenshots',
      comparison: 'Comparison',
      download: 'Download',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    hero: {
      eyebrow: 'Windows 10 / 11 x64 · 100% Offline · v3.0.0',
      headlineLine1: 'Full control over Windows.',
      headlineLine2: 'No compromises.',
      subheadline:
        'Standalone Cyber SOC utility for live TCP/UDP monitoring, 21-vector threat auditing, system snapshot diffs, and safe WinRE / EFI recovery — zero cloud, zero telemetry.',
      ctaDownload: 'Download NetWatch v3 (.exe)',
      ctaTrailer: 'Watch Trailer',
      metaLine: 'Portable 18.4 MB · SHA-256 Verified · Safe Mode Ready',
      tickerPrefix: 'EVENT STREAM',
      tickerItems: [
        'TCP/UDP: 42 active sockets · 0 unsigned outbound',
        'Scanner 21/21: Hosts, DNS, Registry Run, WMI — OK',
        'EFI/BCD: bootloader hash matches baseline',
        'Snapshot Diff: 0 hidden NTFS ADS streams',
        'Quarantine Vault: SHA-256 manifest ready offline',
      ],
      windowTitle: 'NetWatch v3 — Live SOC Telemetry',
      windowTabs: ['TCP/UDP', 'Scanner 21/21', 'Snapshots', 'WinRE / EFI'],
      windowStatusOk: 'Offline · OK',
      windowThreatLabel: '0 critical',
      windowChartLabel: 'Inbound / outbound traffic (KB/s)',
      windowChartPeak: 'Peak: 482 KB/s',
      windowTableHeaders: ['Process / PID', 'Remote Address', 'Protocol', 'Signature', 'Status'],
      windowSummaryLeft: 'Snapshot: baseline-2026-12-28.nw',
      windowSummaryRight: 'Polling interval: 500 ms',
      terminalLine: 'netwatch> verify-signature --all --offline  [OK: 42/42]',
    },
    trailer: {
      kicker: 'Interactive Showcase',
      heading: 'Four incident workflows in one frame',
      subheading:
        'Walk through the complete triage loop — from spotting a suspicious socket to exporting a self-contained Incident Triage report.',
      play: 'Play',
      pause: 'Pause',
      openModal: 'Fullscreen',
      closeModal: 'Close player',
      prev: 'Previous scene',
      next: 'Next scene',
      sceneLabel: 'Scene',
      modalTitle: 'NetWatch v3 — Interactive Trailer',
      scenes: [
        {
          id: 'tcp',
          step: '01',
          shortTitle: 'TCP/UDP Monitor',
          title: 'Live socket map bound to PID and signature',
          caption:
            'Immediately reveals owning process, command line, binary path, and SHA-256 for every active connection without kernel drivers.',
          badge: '42 sockets · 500 ms',
        },
        {
          id: 'scanner',
          step: '02',
          shortTitle: '21/21 Threat Scanner',
          title: 'Inspect 21 persistence vectors in a single pass',
          caption:
            'Audits startup keys, scheduled tasks, WMI subscriptions, IFEO, Winlogon, Hosts, proxy rules, certificates, and hidden services.',
          badge: '21/21 checks',
        },
        {
          id: 'diff',
          step: '03',
          shortTitle: 'Snapshots Diff',
          title: 'Compare Windows state before and after changes',
          caption:
            'Clear differential view highlights newly dropped files, altered registry keys, Firewall rules, and swapped DLLs.',
          badge: '3 changes found',
        },
        {
          id: 'triage',
          step: '04',
          shortTitle: 'Incident Triage Report',
          title: 'Self-contained HTML/JSON report for review or audit',
          caption:
            'Exports event timeline, suspicious artifacts, quarantine hashes, and guided recovery steps in a single offline bundle.',
          badge: 'Offline export',
        },
      ],
    },
    modules: {
      kicker: 'Architecture & Modules',
      heading: 'Four subsystems instead of a dozen tools',
      subheading:
        'Select any card to expand the complete list of features, shortcuts, and safe-intervention safeguards.',
      inspectCta: 'Expand details',
      collapseCta: 'Collapse',
      items: [
        {
          id: 'monitoring',
          index: '01',
          title: 'Monitoring',
          kicker: 'Network · Processes · Threads',
          summary:
            'Real-time visibility into TCP/UDP sockets, process ancestry trees, loaded DLLs, and live throughput.',
          accentLabel: 'Cyan · Real-time',
          detailHeading: 'Network and process telemetry subsystem',
          detailIntro:
            'Runs locally via Win32 IP Helper API and ETW without SSL interception or external outbound calls.',
          features: [
            { name: 'TCP/UDP Live Collector', desc: 'Maps every socket to PID, parent process, IP, port, and state.' },
            { name: 'Digital signature check', desc: 'Instant Authenticode validation flagging unsigned binaries.' },
            { name: 'Process tree graph', desc: 'Spot suspicious ancestry chains like winword.exe → powershell.exe.' },
            { name: 'DNS cache & HTTP log', desc: 'Captures local lookups and matches against custom offline IOC rules.' },
            { name: 'One-click table export', desc: 'Save live snapshots to CSV or JSON for offline analysis.' },
            { name: 'Firewall isolation rule', desc: 'Temporarily block a PID with clean rollback support.' },
          ],
          commandHint: 'Shortcut: Ctrl+1 · Refresh 500 ms',
        },
        {
          id: 'system',
          index: '02',
          title: 'System',
          kicker: 'Startup · Services · Audit',
          summary:
            'Control autorun entries, scheduled tasks, installed apps, and run the 21/21 threat persistence scanner.',
          accentLabel: 'Emerald · 21/21 Audit',
          detailHeading: 'Persistence audit and Windows service control',
          detailIntro:
            'Unifies startup inspection, service verification, and safe file unlocking with automatic rollback snapshots.',
          features: [
            { name: '21/21 Threat Scanner', desc: 'Covers Run/RunOnce, WMI, IFEO, AppInit_DLLs, and COM hijacks.' },
            { name: 'Startup manager', desc: 'Disable entries non-destructively with instant backup restore.' },
            { name: 'Service & driver inspector', desc: 'Filters third-party kernel drivers and verifies SHA-256 hashes.' },
            { name: 'Locked file Unlocker', desc: 'Finds handles holding DLLs or folders and safely releases them.' },
            { name: 'Local hash history', desc: 'SQLite log tracking critical system binary changes over time.' },
            { name: 'Clean uninstaller', desc: 'Removes leftover registry entries and orphaned directories.' },
          ],
          commandHint: 'Shortcut: Ctrl+2 · Rollback Enabled',
        },
        {
          id: 'recovery',
          index: '03',
          title: 'Recovery (WinRE / EFI)',
          kicker: 'Bootloader · Safe Mode · Backup',
          summary:
            'Rescue tooling after crashes or intrusions: EFI/BCD auditing, Safe Mode profiles, and OS repair wrappers.',
          accentLabel: 'Amber · Guarded Actions',
          detailHeading: 'Offline Windows and bootloader recovery suite',
          detailIntro:
            'Every critical action requires explicit confirmation, backs up BCD/registry first, and recommends Safe Mode.',
          features: [
            { name: 'EFI & BCD audit', desc: 'Verifies bootmgfw.efi integrity, boot entries, and testsigning state.' },
            { name: 'Safe Mode profiles', desc: 'Switch cleanly into Safe Mode with or without networking.' },
            { name: 'SFC / DISM runner', desc: 'Step-by-step WinSxS repair with readable status output.' },
            { name: 'Rollback quarantine', desc: 'Isolates suspicious files with SHA-256 metadata manifests.' },
            { name: 'WinRE integration', desc: 'Prepares a portable toolkit ready for the WinRE command prompt.' },
            { name: 'Snapshot baselines', desc: 'Captures clean golden states right after fresh OS setup.' },
          ],
          commandHint: 'Requires elevation · Backup created first',
        },
        {
          id: 'tools',
          index: '04',
          title: 'Tools',
          kicker: 'ADS · DNS/Hosts · Timeline · Offline',
          summary:
            'Daily triage utilities: NTFS ADS inspector, Hosts editor, unified Timeline, and lightweight offline mini-games.',
          accentLabel: 'Cyan · Utility Kit',
          detailHeading: 'Investigation, hygiene, and air-gapped helper tools',
          detailIntro:
            'Everything ships inside a single binary with zero dependency on Python, external PowerShell modules, or internet access.',
          features: [
            { name: 'NTFS ADS Inspector', desc: 'Discovers and cleans hidden Alternate Data Streams across folders.' },
            { name: 'DNS & Hosts editor', desc: 'Visual baseline diffing, redirect detection, and instant backup.' },
            { name: 'Event Timeline', desc: 'Chronological view uniting launches, alerts, registry, and file edits.' },
            { name: 'Local IOC rules', desc: 'Manage custom hash, domain, and IP watchlists fully offline.' },
            { name: 'Cache & temp cleaner', desc: 'Preview exact reclaimable space before cleaning safely.' },
            { name: 'Offline mini-games', desc: 'Lightweight built-in puzzles while waiting on long scans.' },
          ],
          commandHint: 'Shortcut: Ctrl+K · Command Palette',
        },
      ],
    },
    gallery: {
      kicker: 'Interface Gallery',
      heading: 'Three calibrated themes for every workflow',
      subheading:
        'Switch themes live — all three preview mockups recolor immediately. Click any mockup to inspect it inside the lightbox.',
      themeLabel: 'Active theme:',
      themeNames: {
        'cyber-slate': 'Cyber Slate',
        'amber-triage': 'Amber Triage',
        'ice-telemetry': 'Ice Telemetry',
      },
      openLightbox: 'Open in lightbox',
      lightboxPrev: 'Previous screenshot',
      lightboxNext: 'Next screenshot',
      lightboxClose: 'Close lightbox',
      cards: [
        {
          id: 'network',
          title: 'TCP/UDP Network Monitor',
          subtitle: 'Live PID · Sparkline · Signatures',
          caption: 'Track active sockets and isolate suspicious outbound connections without latency.',
        },
        {
          id: 'scanner',
          title: '21/21 Threat Scanner',
          subtitle: 'Startup · WMI · Hosts · IFEO',
          caption: 'Consolidated persistence checklist with risk context and reversible actions.',
        },
        {
          id: 'recovery',
          title: 'WinRE & EFI Console',
          subtitle: 'BCD · Safe Mode · Backup',
          caption: 'Guided bootloader verification with automatic backup snapshots before repair.',
        },
      ],
    },
    comparison: {
      kicker: 'Why NetWatch v3',
      heading: 'NetWatch v3 vs Default Task Manager',
      subheading:
        'Task Manager shows symptoms. NetWatch v3 exposes the root cause and gives you offline recovery tools to fix it.',
      colFeature: 'Capability',
      colNetwatch: 'NetWatch v3',
      colTaskmgr: 'Task Manager',
      highlightLabel: 'Release v3.0.0 metrics',
      highlightStats: [
        { value: '< 1.2 s', label: 'Cold launch portable .exe' },
        { value: '100%', label: 'Offline with zero telemetry' },
        { value: '21 / 21', label: 'Persistence & threat checks' },
        { value: '18.4 MB', label: 'Single binary footprint' },
      ],
      rows: [
        {
          feature: 'Bind TCP/UDP sockets to PID, path, and SHA-256',
          netwatch: 'Built in real time',
          taskmgr: 'Not available',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: '100% offline privacy with zero telemetry',
          netwatch: 'Zero outbound requests',
          taskmgr: 'OS-level telemetry',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Instant portable launch from USB drive',
          netwatch: '1.1 s · single .exe',
          taskmgr: 'Tied to installed OS',
          netwatchOk: true,
          taskmgrOk: true,
        },
        {
          feature: '21/21 persistence & threat scanner with rollback',
          netwatch: 'Full audit & quarantine',
          taskmgr: 'Basic Startup tab only',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'System snapshot comparison (Snapshots Diff)',
          netwatch: 'Files, registry, Firewall',
          taskmgr: 'Not supported',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'EFI/BCD audit & guided Safe Mode switching',
          netwatch: 'Automatic backup first',
          taskmgr: 'Manual CLI tools required',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'NTFS ADS inspector & DNS / Hosts editor',
          netwatch: 'Visual diff + restore',
          taskmgr: 'Not available',
          netwatchOk: true,
          taskmgrOk: false,
        },
        {
          feature: 'Incident Triage report export (HTML / JSON)',
          netwatch: 'One-click offline report',
          taskmgr: 'Manual screenshots only',
          netwatchOk: true,
          taskmgrOk: false,
        },
      ],
    },
    downloadHub: {
      kicker: 'Download Hub',
      heading: 'Download NetWatch v3.0.0',
      subheading:
        'Pick the standalone portable executable for USB diagnostics or the full installer with WinRE integration. Always verify SHA-256 before running.',
      versionLabel: 'Version',
      dateLabel: 'Released',
      sizeLabel: 'Size',
      platformLabel: 'Platform',
      platformValue: 'Windows 10 / 11 (x64)',
      privacyLabel: 'Network',
      privacyValue: '0 telemetry · 100% offline',
      portableBtn: 'Portable (.exe · 18.4 MB)',
      installerBtn: 'Installer (.exe · 22.9 MB)',
      checksumLabel: 'Portable SHA-256 checksum',
      copySha: 'Copy SHA-256',
      copiedSha: 'Copied',
      changelogTitle: 'Changelog',
      changelogReleases: [
        {
          version: 'v3.0.0',
          date: '2026-12-20',
          tag: 'Latest',
          summary: 'Redesigned telemetry engine, WinRE/EFI suite, and three calibrated themes.',
          changes: [
            'Added 21/21 persistence threat scanner with rollback-safe quarantine.',
            'Introduced Snapshots Diff comparing files, registry keys, and Firewall rules.',
            'Added live-switchable Cyber Slate, Amber Triage, and Ice Telemetry themes.',
            'Enabled self-contained HTML / JSON Incident Triage report export.',
          ],
        },
        {
          version: 'v2.4.1',
          date: '2026-09-14',
          tag: 'Stable',
          summary: 'Memory footprint tuning and IPv6 socket parsing fixes.',
          changes: [
            'Cut CPU usage during 500 ms socket polling by 38%.',
            'Added cached Authenticode signature verification.',
            'Improved Unlocker handling for files held by system services.',
          ],
        },
        {
          version: 'v2.1.0',
          date: '2026-05-03',
          tag: 'Archive',
          summary: 'Initial NTFS ADS inspector and visual Hosts file editor.',
          changes: [
            'Added hidden NTFS ADS discovery with safe removal.',
            'Built Hosts backup and factory baseline diff viewer.',
            'Updated offline UK / RU / EN language switcher.',
          ],
        },
      ],
      faqTitle: 'Frequently Asked Questions',
      faqItems: [
        {
          q: 'Does NetWatch v3 send any data to cloud servers?',
          a: 'No. The utility is completely air-gapped by design: checks, SHA-256 hashes, IOC rules, and logs stay strictly on your local disk.',
        },
        {
          q: 'What is the difference between Portable and Installer?',
          a: 'Portable runs directly from a USB stick or Safe Mode with zero registry footprint. Installer adds shortcuts, CLI access, and WinRE integration.',
        },
        {
          q: 'Is the WinRE / EFI recovery module safe to run?',
          a: 'Every recovery action backs up BCD and registry state first and requires manual confirmation. Safe Mode is recommended for critical repairs.',
        },
        {
          q: 'Are administrator privileges required?',
          a: 'Basic process and socket inspection works as a standard user. Administrator rights unlock the 21/21 scanner, Firewall blocks, EFI/BCD, and Unlocker.',
        },
      ],
    },
    downloadModal: {
      title: 'Download NetWatch v3',
      subtitle: 'Select a build, verify its SHA-256 checksum, and save the release manifest.',
      portableTab: 'Portable',
      installerTab: 'Installer',
      portableDesc: 'Single self-contained .exe with zero registry writes. Ideal for USB and Safe Mode.',
      installerDesc: 'Full setup with shortcuts, WinRE integration, and automatic config backup.',
      fileNameLabel: 'File',
      sizeLabel: 'Size',
      targetLabel: 'Target',
      shaLabel: 'SHA-256 Checksum',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      startDownload: 'Start download',
      downloading: 'Downloading package…',
      verifying: 'Verifying SHA-256 checksum…',
      completeTitle: 'Package ready for verification',
      completeNote:
        'This promo preview completed the simulated download and SHA-256 verification. Save the release manifest below to keep the PowerShell verification command.',
      downloadManifest: 'Save manifest (.txt)',
      resetBtn: 'Download again',
      closeBtn: 'Close',
      safeModeTip: 'Tip: run EFI/WinRE repairs while booted into Safe Mode.',
      simulationNotice: 'Simulated download (promo preview)',
    },
    footer: {
      safeModeTitle: 'Safe Mode Reminder',
      safeModeBody:
        'Before deep startup cleanup, quarantining system DLLs, or modifying EFI/BCD boot entries, boot Windows into Safe Mode and capture a baseline Snapshot first.',
      backToTop: 'Back to top',
      copyright: '© 2026 NetWatch v3 · Offline Windows Diagnostics',
      linksLabel: 'Navigation',
    },
  },
};
