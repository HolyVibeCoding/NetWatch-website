import { InspectorId, V4_ARTIFACTS, V4_RELEASE_TAG, V4Lang } from '../utils/luxuryMotion';

export interface InspectorEntry {
  id: InspectorId;
  code: string;
  title: string;
  riskTag: string;
  howItWorks: string;
  logLines: string[];
}

export interface CarouselSlideMeta {
  index: string;
  inspectId: InspectorId;
  title: string;
  metric: string;
  meta: string;
}

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface V4Dictionary {
  pageTitle: string;
  metaDescription: string;
  ogLocale: string;
  nav: {
    brand: string;
    layers: string;
    showcase: string;
    models: string;
  };
  hero: {
    title: string;
    lead: string;
    cta: string;
    scrollCue: string;
    status: string;
    clickHint: string;
  };
  exploded: {
    kicker: string;
    title: string;
    clickHint: string;
    layers: Array<{ id: string; inspectId: InspectorId; index: string; label: string; meta: string }>;
  };
  showcase: {
    kicker: string;
    title: string;
    prevLabel: string;
    nextLabel: string;
    inspectBtn: string;
    swipeHint: string;
    filterAll: string;
    filterSigned: string;
    filterUnsigned: string;
    filterBlocked: string;
    scanRun: string;
    scanRunning: string;
    scanDone: string;
    scanRerun: string;
    slides: CarouselSlideMeta[];
  };
  models3d: {
    kicker: string;
    title: string;
    hint: string;
    cards: Array<{
      id: 'tesseract' | 'gyro' | 'monolith';
      inspectId: InspectorId;
      code: string;
      title: string;
      stat: string;
      subtitle: string;
      specs: string[];
    }>;
  };
  inspector: {
    kicker: string;
    howLabel: string;
    outputLabel: string;
    close: string;
    items: Record<InspectorId, InspectorEntry>;
  };
  download: {
    kicker: string;
    version: string;
    cta: string;
    meta: string;
    safeMode: string;
    githubRepo: string;
  };
  modal: {
    title: string;
    compact: string;
    setup: string;
    winre: string;
    copy: string;
    copied: string;
    verifyCmdLabel: string;
    copyCmd: string;
    copiedCmd: string;
    downloadCta: string;
    started: string;
    avNote: string;
    close: string;
    releaseTag: string;
  };
  seo: {
    kicker: string;
    title: string;
    modulesTitle: string;
    buildsTitle: string;
    buildsColumns: {
      build: string;
      size: string;
      mode: string;
      bestFor: string;
    };
    buildsRows: Array<{
      id: 'compact' | 'setup' | 'winre';
      name: string;
      size: string;
      mode: string;
      bestFor: string;
    }>;
    guideTitle: string;
    guideSteps: Array<{
      step: string;
      title: string;
      desc: string;
    }>;
    requirementsTitle: string;
    requirements: string[];
    faqTitle: string;
    faqItems: SeoFaqItem[];
  };
}

export const V4_TRANSLATIONS: Record<V4Lang, V4Dictionary> = {
  uk: {
    pageTitle: 'NetWatch v4 — офлайн-утиліта безпеки Windows 10/11 (x64)',
    metaDescription:
      'NetWatch v4 для Windows 10/11 x64: TCP/UDP-монітор, сканер 21 вектора автозапуску, NTFS ADS, Snapshots Diff, Safe Mode та WinRE/EFI без інтернету.',
    ogLocale: 'uk_UA',
    nav: {
      brand: 'NETWATCH v4',
      layers: '3D ШАРИ',
      showcase: 'МОДУЛІ 01–06',
      models: '3D МОДЕЛІ',
    },
    hero: {
      title: 'NETWATCH v4',
      lead: 'Локальний офлайн-аудит Windows 10/11 x64: TCP/UDP-монітор, сканер 21 вектора автозапуску, NTFS ADS, Snapshots Diff, Safe Mode та WinRE/EFI.',
      cta: 'DOWNLOAD',
      scrollCue: 'SCROLL',
      status: 'OFFLINE · 64-BIT',
      clickHint: 'НАВЕДІТЬ КУРСОР · ОПИС ФУНКЦІЇ',
    },
    exploded: {
      kicker: '02 / 05',
      title: 'ВІСІМ ШАРІВ ЯДРА',
      clickHint: 'НАВЕДІТЬ НА ШАР ДЛЯ ОПИСУ',
      layers: [
        { id: 'ui', inspectId: 'timeline', index: '01', label: 'UI / Timeline', meta: 'WPF · 60 FPS' },
        { id: 'diff', inspectId: 'snapshots-diff', index: '02', label: 'Snapshots Diff', meta: '03 DELTA' },
        { id: 'scanner', inspectId: 'scanner-21', index: '03', label: 'Scanner 21/21', meta: 'AUDIT · 0 THREATS' },
        { id: 'ads', inspectId: 'ads', index: '04', label: 'NTFS ADS', meta: '$DATA · 02 STREAMS' },
        { id: 'hosts', inspectId: 'hosts', index: '05', label: 'Hosts Guard', meta: 'ETC/HOSTS · LOCK' },
        { id: 'network', inspectId: 'tcp-udp', index: '06', label: 'TCP-UDP', meta: '42 SOCKETS' },
        { id: 'safemode', inspectId: 'safe-mode', index: '07', label: 'Safe Mode', meta: 'BCD · MINIMAL' },
        { id: 'kernel', inspectId: 'winre-efi', index: '08', label: 'WinRE / EFI', meta: 'EFI · SIGNED' },
      ],
    },
    showcase: {
      kicker: '03 / 05',
      title: 'ЕКРАНИ МОДУЛІВ',
      prevLabel: 'НАЗАД',
      nextLabel: 'ДАЛІ',
      inspectBtn: 'НАВЕДІТЬ · ОПИС',
      swipeHint: 'СВАЙП · ← / →',
      filterAll: 'ALL',
      filterSigned: 'SIGNED',
      filterUnsigned: 'UNSIGNED',
      filterBlocked: 'BLOCKED',
      scanRun: 'ЗАПУСТИТИ 21/21',
      scanRunning: 'СКАНУВАННЯ...',
      scanDone: 'ЧИСТО · 21/21',
      scanRerun: 'ПОВТОРИТИ',
      slides: [
        { index: '01', inspectId: 'tcp-udp', title: 'TCP / UDP Матриця', metric: '482 KB/s', meta: 'LIVE SOCKETS · PID' },
        { index: '02', inspectId: 'scanner-21', title: 'Сканер 21/21', metric: '21 / 21', meta: 'AUTORUN · WMI · IFEO' },
        { index: '03', inspectId: 'snapshots-diff', title: 'Snapshots Diff', metric: '03 DELTA', meta: 'FILES · REG · FW' },
        { index: '04', inspectId: 'ads', title: 'NTFS ADS & Hosts', metric: '02 STREAMS', meta: '$DATA · ETC/HOSTS' },
        { index: '05', inspectId: 'timeline', title: 'Forensic Timeline', metric: '14 EVENTS', meta: 'PROC · REG · NET' },
        { index: '06', inspectId: 'safe-mode', title: 'Safe Mode & WinRE / EFI', metric: 'RING 0 OK', meta: 'BCD · BOOTMGFW' },
      ],
    },
    models3d: {
      kicker: '04 / 05',
      title: '3D МОДЕЛІ АРХІТЕКТУРИ',
      hint: 'РУХАЙТЕ КУРСОРОМ · ОКРЕМИЙ 3D СТЕНД',
      cards: [
        {
          id: 'tesseract',
          inspectId: 'timeline',
          code: '01 · CORE::TESSERACT',
          title: 'ТЕСЕРАКТ ЯДРА',
          stat: '60 FPS',
          subtitle: 'WPF · TIMELINE & SNAPSHOTS DIFF',
          specs: ['Зріз процесів і сокетів у реальному часі', 'Дельта реєстру T0 ↔ T1 за 12 мс', 'Двоконтурний офлайн-моніторинг'],
        },
        {
          id: 'gyro',
          inspectId: 'winre-efi',
          code: '02 · GYRO::RING0',
          title: 'ГІРОСКОП EFI / SAFE',
          stat: 'RING 0',
          subtitle: 'WINRE · BOOTMGFW.EFI · SAFE BOOT',
          specs: ['Перевірка підписів EFI у режимі читання', 'Ізольована черга BCD Safe Boot', 'Стійкість до rootkit-перехоплень'],
        },
        {
          id: 'monolith',
          inspectId: 'scanner-21',
          code: '03 · VAULT::21',
          title: 'МОНОЛІТ СКАНЕРА',
          stat: '21 / 21',
          subtitle: 'AUTORUN · WMI · NTFS $DATA',
          specs: ['21 вектор автозапуску за 340 мс', 'Виявлення прихованих NTFS ADS потоків', 'Повна робота без доступу до мережі'],
        },
      ],
    },
    inspector: {
      kicker: 'ЯК ЦЕ ПРАЦЮЄ · ІНСПЕКТОР',
      howLabel: 'МЕХАНІКА',
      outputLabel: 'ПРИКЛАД ВИВОДУ',
      close: 'ЗАКРИТИ',
      items: {
        'tcp-udp': {
          id: 'tcp-udp',
          code: '01 · TCP/UDP',
          title: 'TCP / UDP Монітор',
          riskTag: 'РИЗИК: ВИСОКИЙ',
          howItWorks: 'Зчитує таблицю сокетів ядра Windows напряму через IP Helper API і прив’язує кожен порт до PID та цифрового підпису. Непідписані процеси з вихідним трафіком миттєво маркуються.',
          logLines: [
            '[16:04:11] PID:4812 msedge.exe   → 192.0.2.14:443     [SIGNED]',
            '[16:04:12] PID:7040 helper.tmp   → 203.0.113.4:8443   [UNSIGNED]',
            '[ACTION]   Quarantine socket rule applied :: BLOCK_OUT',
          ],
        },
        'scanner-21': {
          id: 'scanner-21',
          code: '02 · 21/21',
          title: 'Сканер 21/21',
          riskTag: 'РИЗИК: КРИТИЧНИЙ',
          howItWorks: 'За один прохід перевіряє 21 вектор автозапуску: Run-ключі, планувальник, WMI-підписки, IFEO-перехоплення, Winlogon і драйвери. Працює повністю офлайн без доступу до інтернету.',
          logLines: [
            '[01/21] HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run :: OK',
            '[15/21] WMI::__EventFilter -> CommandLineConsumer :: CLEAN',
            '[21/21] Audit complete in 340 ms :: 0 persistence hooks',
          ],
        },
        'snapshots-diff': {
          id: 'snapshots-diff',
          code: '03 · DIFF',
          title: 'Snapshots Diff',
          riskTag: 'РИЗИК: СЕРЕДНІЙ',
          howItWorks: 'Знімає криптографічний зліпок реєстру, служб і правил брандмауера до та після запуску невідомого файлу. Показує точні додані, змінені та видалені вузли.',
          logLines: [
            '[+] HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\SyncAgent',
            '[~] C:\\Windows\\System32\\drivers\\etc\\hosts [SHA256 CHANGED]',
            '[-] WindowsFirewall::Allow_Inbound_4444 [RESTORED]',
          ],
        },
        ads: {
          id: 'ads',
          code: '04 · ADS',
          title: 'NTFS ADS Потоки',
          riskTag: 'РИЗИК: ВИСОКИЙ',
          howItWorks: 'Сканує альтернативні потоки даних NTFS (:Zone.Identifier та приховані $DATA-додатки), у які часто ховають пейлоади. Дозволяє безпечно очистити потік без видалення файлу.',
          logLines: [
            '[ADS] invoice_2026.pdf:Zone.Identifier [34 B · HostUrl=external]',
            '[ADS] readme.txt:hidden_payload.bin    [48.4 KB · UNSIGNED EXEC]',
            '[STRIP] Alternate stream purged safely :: inode intact',
          ],
        },
        hosts: {
          id: 'hosts',
          code: '05 · HOSTS',
          title: 'Контроль Hosts',
          riskTag: 'РИЗИК: СЕРЕДНІЙ',
          howItWorks: 'Перевіряє файл etc/hosts на неавторизовані перенаправлення банківських, антивірусних і системних доменів. За один клік відновлює еталонний стан та блокує перезапис.',
          logLines: [
            '[HOSTS] Line 28: 127.0.0.1  security-updates.example [HIJACK]',
            '[HASH]  Expected: a94f...12e0 | Found: d81c...90aa',
            '[FIX]   Restored baseline hosts + READONLY attribute set',
          ],
        },
        timeline: {
          id: 'timeline',
          code: '06 · TIMELINE',
          title: 'Forensic Timeline',
          riskTag: 'РИЗИК: НИЗЬКИЙ',
          howItWorks: 'Об’єднує події процесів, файлової системи та мережі на єдиній часовій осі з точністю до мілісекунди. Відтворює ланцюжок дій від запуску першого бінарника.',
          logLines: [
            'T-00.412s  CREATE  C:\\Users\\Public\\stage1.dll',
            'T-00.180s  REGSET  HKCU\\...\\Run\\Updater',
            'T-00.000s  SYN     203.0.113.4:443 [BLOCKED BY GUARD]',
          ],
        },
        'safe-mode': {
          id: 'safe-mode',
          code: '07 · SAFE',
          title: 'Safe Mode Модуль',
          riskTag: 'РИЗИК: КРИТИЧНИЙ',
          howItWorks: 'Готує чисте завантаження Windows із мінімальним набором драйверів, коли активний руткіт блокує видалення у звичайній сесії. Автоматично планує очищення до старту провідника.',
          logLines: [
            '[BCD]   bootsequence {safeboot:minimal} queued',
            '[LOCK]  RunOnce cleanup script signed :: SHA-256 OK',
            '[STATE] Ready for isolated Safe Mode remediation',
          ],
        },
        'winre-efi': {
          id: 'winre-efi',
          code: '08 · EFI',
          title: 'WinRE / EFI Захист',
          riskTag: 'РИЗИК: КРИТИЧНИЙ',
          howItWorks: 'Монтує розділ EFI в режимі читання та звіряє цифрові підписи bootmgfw.efi, BCD і образу WinRE. Виявляє bootkit-втручання ще до завантаження ядра Windows.',
          logLines: [
            '[EFI]   \\EFI\\Microsoft\\Boot\\bootmgfw.efi :: Microsoft PCA 2011 OK',
            '[BCD]   Integrity check 12/12 entries :: NO ANOMALY',
            '[WINRE] \\Recovery\\WindowsRE\\Winre.wim :: SIGNATURE VALID',
          ],
        },
      },
    },
    download: {
      kicker: '05 / 05',
      version: V4_RELEASE_TAG,
      cta: 'DOWNLOAD .EXE',
      meta: `WINDOWS 10 / 11 · x64 · ${V4_RELEASE_TAG}`,
      safeMode: 'SAFE MODE READY',
      githubRepo: 'GITHUB · NETWATCH',
    },
    modal: {
      title: `NETWATCH ${V4_RELEASE_TAG}`,
      compact: 'COMPACT',
      setup: 'SETUP',
      winre: 'WINRE',
      copy: 'COPY',
      copied: 'COPIED',
      verifyCmdLabel: 'ПЕРЕВІРКА У POWERSHELL',
      copyCmd: 'COPY CMD',
      copiedCmd: 'COPIED',
      downloadCta: 'DOWNLOAD .EXE',
      started: 'ЗАВАНТАЖЕННЯ РОЗПОЧАТО · SHA-256',
      avNote: 'АНТИВІРУСИ ТА SMARTSCREEN МОЖУТЬ ДАВАТИ ХИБНЕ СПРАЦЮВАННЯ — ЦЕ НОРМАЛЬНО ДЛЯ УТИЛІТ АУДИТУ СИСТЕМИ. ПЕРЕВІРЯЙТЕ SHA-256.',
      close: 'CLOSE',
      releaseTag: `GITHUB RELEASE · ${V4_RELEASE_TAG}`,
    },
    seo: {
      kicker: 'ДОКУМЕНТАЦІЯ · FAQ',
      title: 'МОДУЛІ, ВИМОГИ ТА БЕЗПЕКА',
      modulesTitle: 'ОПИС 8 МОДУЛІВ ЯДРА',
      buildsTitle: 'ПОРІВНЯНЯ ЗБІРОК',
      buildsColumns: {
        build: 'ЗБІРКА',
        size: 'РОЗМІР',
        mode: 'ФОРМАТ',
        bestFor: 'КОЛИ ОБРАТИ',
      },
      buildsRows: [
        {
          id: 'compact',
          name: 'Compact',
          size: V4_ARTIFACTS.compact.sizeLabel,
          mode: 'Портативний .exe',
          bestFor: 'Швидка разова перевірка ПК або запуск із флешки без встановлення.',
        },
        {
          id: 'setup',
          name: 'Setup',
          size: V4_ARTIFACTS.setup.sizeLabel,
          mode: 'Інсталятор Windows',
          bestFor: 'Регулярний моніторинг, історія зліпків та ярлики у системі.',
        },
        {
          id: 'winre',
          name: 'WinRE',
          size: V4_ARTIFACTS.winre.sizeLabel,
          mode: 'Self-contained / WinPE',
          bestFor: 'Аварійне відновлення, перевірка BCD та EFI без залежності від .NET.',
        },
      ],
      guideTitle: 'ЩО РОБИТИ ПРИ ПІДОЗРІ НА ЗАГРОЗУ',
      guideSteps: [
        {
          step: '01',
          title: 'Зробіть базовий знімок',
          desc: 'Зафіксуйте стан реєстру, служб і правил брандмауера у Snapshots Diff перед змінами.',
        },
        {
          step: '02',
          title: 'Проженіть сканер 21/21',
          desc: 'Перевірте ключі автозапуску, планувальник, WMI-підписки, IFEO та непідписані драйвери.',
        },
        {
          step: '03',
          title: 'Огляньте сокети, hosts і ADS',
          desc: 'Відфільтруйте непідписані вихідні з’єднання TCP/UDP, перевірте etc/hosts та потоки $DATA.',
        },
        {
          step: '04',
          title: 'Очистіть у Safe Mode / WinRE',
          desc: 'Якщо процес блокує видалення — перезавантажтесь у Safe Mode або звірте EFI через WinRE.',
        },
      ],
      requirementsTitle: 'СИСТЕМНІ ВИМОГИ',
      requirements: [
        'Windows 10 / Windows 11 (x64)',
        'Права адміністратора для аудиту BCD та EFI',
        'Контроль цілісності через SHA-256 (Get-FileHash)',
      ],
      faqTitle: 'ЧАСТІ ЗАПИТАННЯ',
      faqItems: [
        {
          question: 'Чи потрібен інтернет для роботи NetWatch v4?',
          answer: 'Ні. NetWatch v4 працює повністю офлайн: аудит TCP/UDP-сокетів, 21 вектора автозапуску, NTFS ADS, hosts, Safe Mode та WinRE/EFI виконується локально без передачі даних.',
        },
        {
          question: 'Як перевірити справжність завантаженого .exe файлу?',
          answer: `Кожна збірка релізу ${V4_RELEASE_TAG} супроводжується точною контрольною сумою SHA-256. Звірте її у PowerShell командою Get-FileHash.`,
        },
        {
          question: 'Чим відрізняються збірки Compact, Setup та WinRE?',
          answer: `Compact (${V4_ARTIFACTS.compact.sizeLabel}) — портативний запуск без встановлення, Setup (${V4_ARTIFACTS.setup.sizeLabel}) — повноцінний інсталятор Windows, WinRE (${V4_ARTIFACTS.winre.sizeLabel}) — автономний образ для відновлення та перевірки EFI.`,
        },
        {
          question: 'Чи безпечна перевірка розділу EFI та WinRE?',
          answer: 'Так. Модуль WinRE / EFI монтує системний розділ у режимі лише для читання та перевіряє цифрові підписи bootmgfw.efi, BCD і Winre.wim без модифікації файлів.',
        },
        {
          question: 'Чому антивірус або Windows SmartScreen попереджає про файл?',
          answer: 'NetWatch аналізує сокети ядра, автозапуск, BCD та розділ EFI й розповсюджується як відкритий .exe без дорогого комерційного EV-підпису. Через це антивіруси інколи реагують хибно — звіряйте SHA-256 перед запуском.',
        },
      ],
    },
  },
  ru: {
    pageTitle: 'NetWatch v4 — офлайн-утилита безопасности Windows 10/11 (x64)',
    metaDescription:
      'NetWatch v4 для Windows 10/11 x64: TCP/UDP-монитор, сканер 21 вектора автозагрузки, NTFS ADS, Snapshots Diff, Safe Mode и WinRE/EFI без интернета.',
    ogLocale: 'ru_RU',
    nav: {
      brand: 'NETWATCH v4',
      layers: '3D СЛОИ',
      showcase: 'МОДУЛИ 01–06',
      models: '3D МОДЕЛИ',
    },
    hero: {
      title: 'NETWATCH v4',
      lead: 'Локальный офлайн-аудит Windows 10/11 x64: TCP/UDP-монитор, сканер 21 вектора автозагрузки, NTFS ADS, Snapshots Diff, Safe Mode и WinRE/EFI.',
      cta: 'DOWNLOAD',
      scrollCue: 'SCROLL',
      status: 'OFFLINE · 64-BIT',
      clickHint: 'НАВЕДИТЕ КУРСОР · ОПИСАНИЕ ФУНКЦИИ',
    },
    exploded: {
      kicker: '02 / 05',
      title: 'ВОСЕМЬ СЛОЁВ ЯДРА',
      clickHint: 'НАВЕДИТЕ НА СЛОЙ ДЛЯ ОПИСАНИЯ',
      layers: [
        { id: 'ui', inspectId: 'timeline', index: '01', label: 'UI / Timeline', meta: 'WPF · 60 FPS' },
        { id: 'diff', inspectId: 'snapshots-diff', index: '02', label: 'Snapshots Diff', meta: '03 DELTA' },
        { id: 'scanner', inspectId: 'scanner-21', index: '03', label: 'Scanner 21/21', meta: 'AUDIT · 0 THREATS' },
        { id: 'ads', inspectId: 'ads', index: '04', label: 'NTFS ADS', meta: '$DATA · 02 STREAMS' },
        { id: 'hosts', inspectId: 'hosts', index: '05', label: 'Hosts Guard', meta: 'ETC/HOSTS · LOCK' },
        { id: 'network', inspectId: 'tcp-udp', index: '06', label: 'TCP-UDP', meta: '42 SOCKETS' },
        { id: 'safemode', inspectId: 'safe-mode', index: '07', label: 'Safe Mode', meta: 'BCD · MINIMAL' },
        { id: 'kernel', inspectId: 'winre-efi', index: '08', label: 'WinRE / EFI', meta: 'EFI · SIGNED' },
      ],
    },
    showcase: {
      kicker: '03 / 05',
      title: 'ЭКРАНЫ МОДУЛЕЙ',
      prevLabel: 'НАЗАД',
      nextLabel: 'ДАЛЕЕ',
      inspectBtn: 'НАВЕДИТЕ · ОПИСАНИЕ',
      swipeHint: 'СВАЙП · ← / →',
      filterAll: 'ALL',
      filterSigned: 'SIGNED',
      filterUnsigned: 'UNSIGNED',
      filterBlocked: 'BLOCKED',
      scanRun: 'ЗАПУСТИТЬ 21/21',
      scanRunning: 'СКАНИРОВАНИЕ...',
      scanDone: 'ЧИСТО · 21/21',
      scanRerun: 'ПОВТОРИТЬ',
      slides: [
        { index: '01', inspectId: 'tcp-udp', title: 'TCP / UDP Матрица', metric: '482 KB/s', meta: 'LIVE SOCKETS · PID' },
        { index: '02', inspectId: 'scanner-21', title: 'Сканер 21/21', metric: '21 / 21', meta: 'AUTORUN · WMI · IFEO' },
        { index: '03', inspectId: 'snapshots-diff', title: 'Snapshots Diff', metric: '03 DELTA', meta: 'FILES · REG · FW' },
        { index: '04', inspectId: 'ads', title: 'NTFS ADS & Hosts', metric: '02 STREAMS', meta: '$DATA · ETC/HOSTS' },
        { index: '05', inspectId: 'timeline', title: 'Forensic Timeline', metric: '14 EVENTS', meta: 'PROC · REG · NET' },
        { index: '06', inspectId: 'safe-mode', title: 'Safe Mode & WinRE / EFI', metric: 'RING 0 OK', meta: 'BCD · BOOTMGFW' },
      ],
    },
    models3d: {
      kicker: '04 / 05',
      title: '3D МОДЕЛИ АРХИТЕКТУРЫ',
      hint: 'ДВИГАЙТЕ КУРСОР · ОТДЕЛЬНЫЙ 3D СТЕНД',
      cards: [
        {
          id: 'tesseract',
          inspectId: 'timeline',
          code: '01 · CORE::TESSERACT',
          title: 'ТЕССЕРАКТ ЯДРА',
          stat: '60 FPS',
          subtitle: 'WPF · TIMELINE & SNAPSHOTS DIFF',
          specs: ['Срез процессов и сокетов в реальном времени', 'Дельта реестра T0 ↔ T1 за 12 мс', 'Двухконтурный офлайн-мониторинг'],
        },
        {
          id: 'gyro',
          inspectId: 'winre-efi',
          code: '02 · GYRO::RING0',
          title: 'ГИРОСКОП EFI / SAFE',
          stat: 'RING 0',
          subtitle: 'WINRE · BOOTMGFW.EFI · SAFE BOOT',
          specs: ['Проверка подписей EFI в режиме чтения', 'Изолированная очередь BCD Safe Boot', 'Устойчивость к rootkit-перехватам'],
        },
        {
          id: 'monolith',
          inspectId: 'scanner-21',
          code: '03 · VAULT::21',
          title: 'МОНОЛИТ СКАНЕРА',
          stat: '21 / 21',
          subtitle: 'AUTORUN · WMI · NTFS $DATA',
          specs: ['21 вектор автозапуска за 340 мс', 'Обнаружение скрытых NTFS ADS потоков', 'Полная работа без доступа к сети'],
        },
      ],
    },
    inspector: {
      kicker: 'КАК ЭТО РАБОТАЕТ · ИНСПЕКТОР',
      howLabel: 'МЕХАНИКА',
      outputLabel: 'ПРИМЕР ВЫВОДА',
      close: 'ЗАКРЫТЬ',
      items: {
        'tcp-udp': {
          id: 'tcp-udp',
          code: '01 · TCP/UDP',
          title: 'TCP / UDP Монитор',
          riskTag: 'РИСК: ВЫСОКИЙ',
          howItWorks: 'Считывает таблицу сокетов ядра Windows напрямую через IP Helper API и связывает каждый порт с PID и цифровой подписью. Неподписанные процессы с исходящим трафиком помечаются мгновенно.',
          logLines: [
            '[16:04:11] PID:4812 msedge.exe   → 192.0.2.14:443     [SIGNED]',
            '[16:04:12] PID:7040 helper.tmp   → 203.0.113.4:8443   [UNSIGNED]',
            '[ACTION]   Quarantine socket rule applied :: BLOCK_OUT',
          ],
        },
        'scanner-21': {
          id: 'scanner-21',
          code: '02 · 21/21',
          title: 'Сканер 21/21',
          riskTag: 'РИСК: КРИТИЧЕСКИЙ',
          howItWorks: 'За один проход проверяет 21 вектор автозапуска: ветки Run, планировщик, WMI-подписки, перехваты IFEO, Winlogon и драйверы. Работает полностью офлайн без сети.',
          logLines: [
            '[01/21] HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run :: OK',
            '[15/21] WMI::__EventFilter -> CommandLineConsumer :: CLEAN',
            '[21/21] Audit complete in 340 ms :: 0 persistence hooks',
          ],
        },
        'snapshots-diff': {
          id: 'snapshots-diff',
          code: '03 · DIFF',
          title: 'Snapshots Diff',
          riskTag: 'РИСК: СРЕДНИЙ',
          howItWorks: 'Снимает криптографический слепок реестра, служб и правил брандмауэра до и после запуска неизвестного файла. Показывает точные добавленные, изменённые и удалённые узлы.',
          logLines: [
            '[+] HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\SyncAgent',
            '[~] C:\\Windows\\System32\\drivers\\etc\\hosts [SHA256 CHANGED]',
            '[-] WindowsFirewall::Allow_Inbound_4444 [RESTORED]',
          ],
        },
        ads: {
          id: 'ads',
          code: '04 · ADS',
          title: 'NTFS ADS Потоки',
          riskTag: 'РИСК: ВЫСОКИЙ',
          howItWorks: 'Сканирует альтернативные потоки данных NTFS (:Zone.Identifier и скрытые $DATA-вложения), куда часто прячут нагрузку. Безопасно удаляет поток без потери самого файла.',
          logLines: [
            '[ADS] invoice_2026.pdf:Zone.Identifier [34 B · HostUrl=external]',
            '[ADS] readme.txt:hidden_payload.bin    [48.4 KB · UNSIGNED EXEC]',
            '[STRIP] Alternate stream purged safely :: inode intact',
          ],
        },
        hosts: {
          id: 'hosts',
          code: '05 · HOSTS',
          title: 'Контроль Hosts',
          riskTag: 'РИСК: СРЕДНИЙ',
          howItWorks: 'Проверяет файл etc/hosts на несанкционированные перенаправления банковских, антивирусных и системных доменов. В один клик возвращает эталон и защищает от перезаписи.',
          logLines: [
            '[HOSTS] Line 28: 127.0.0.1  security-updates.example [HIJACK]',
            '[HASH]  Expected: a94f...12e0 | Found: d81c...90aa',
            '[FIX]   Restored baseline hosts + READONLY attribute set',
          ],
        },
        timeline: {
          id: 'timeline',
          code: '06 · TIMELINE',
          title: 'Forensic Timeline',
          riskTag: 'РИСК: НИЗКИЙ',
          howItWorks: 'Объединяет события процессов, файловой системы и сети на единой временной оси с точностью до миллисекунды. Восстанавливает цепочку действий от запуска первого файла.',
          logLines: [
            'T-00.412s  CREATE  C:\\Users\\Public\\stage1.dll',
            'T-00.180s  REGSET  HKCU\\...\\Run\\Updater',
            'T-00.000s  SYN     203.0.113.4:443 [BLOCKED BY GUARD]',
          ],
        },
        'safe-mode': {
          id: 'safe-mode',
          code: '07 · SAFE',
          title: 'Safe Mode Модуль',
          riskTag: 'РИСК: КРИТИЧЕСКИЙ',
          howItWorks: 'Готовит чистую загрузку Windows с минимальным набором драйверов, когда активный руткит блокирует удаление в обычной сессии. Автоматически выполняет очистку до старта оболочки.',
          logLines: [
            '[BCD]   bootsequence {safeboot:minimal} queued',
            '[LOCK]  RunOnce cleanup script signed :: SHA-256 OK',
            '[STATE] Ready for isolated Safe Mode remediation',
          ],
        },
        'winre-efi': {
          id: 'winre-efi',
          code: '08 · EFI',
          title: 'WinRE / EFI Защита',
          riskTag: 'РИСК: КРИТИЧЕСКИЙ',
          howItWorks: 'Монтирует раздел EFI только на чтение и сверяет цифровые подписи bootmgfw.efi, BCD и образа WinRE. Выявляет вмешательство буткитов ещё до старта ядра Windows.',
          logLines: [
            '[EFI]   \\EFI\\Microsoft\\Boot\\bootmgfw.efi :: Microsoft PCA 2011 OK',
            '[BCD]   Integrity check 12/12 entries :: NO ANOMALY',
            '[WINRE] \\Recovery\\WindowsRE\\Winre.wim :: SIGNATURE VALID',
          ],
        },
      },
    },
    download: {
      kicker: '05 / 05',
      version: V4_RELEASE_TAG,
      cta: 'DOWNLOAD .EXE',
      meta: `WINDOWS 10 / 11 · x64 · ${V4_RELEASE_TAG}`,
      safeMode: 'SAFE MODE READY',
      githubRepo: 'GITHUB · NETWATCH',
    },
    modal: {
      title: `NETWATCH ${V4_RELEASE_TAG}`,
      compact: 'COMPACT',
      setup: 'SETUP',
      winre: 'WINRE',
      copy: 'COPY',
      copied: 'COPIED',
      verifyCmdLabel: 'ПРОВЕРКА В POWERSHELL',
      copyCmd: 'COPY CMD',
      copiedCmd: 'COPIED',
      downloadCta: 'DOWNLOAD .EXE',
      started: 'ЗАГРУЗКА НАЧАТА · SHA-256',
      avNote: 'АНТИВИРУСЫ И SMARTSCREEN МОГУТ ДАВАТЬ ЛОЖНОЕ СРАБАТЫВАНИЕ — ЭТО НОРМАЛЬНО ДЛЯ УТИЛИТ АУДИТА СИСТЕМЫ. СВЕРЯЙТЕ SHA-256.',
      close: 'CLOSE',
      releaseTag: `GITHUB RELEASE · ${V4_RELEASE_TAG}`,
    },
    seo: {
      kicker: 'ДОКУМЕНТАЦИЯ · FAQ',
      title: 'МОДУЛИ, ТРЕБОВАНИЯ И БЕЗОПАСНОСТЬ',
      modulesTitle: 'ОПИСАНИЕ 8 МОДУЛЕЙ ЯДРА',
      buildsTitle: 'СРАВНЕНИЕ СБОРОК',
      buildsColumns: {
        build: 'СБОРКА',
        size: 'РАЗМЕР',
        mode: 'ФОРМАТ',
        bestFor: 'КОГДА ВЫБРАТЬ',
      },
      buildsRows: [
        {
          id: 'compact',
          name: 'Compact',
          size: V4_ARTIFACTS.compact.sizeLabel,
          mode: 'Портативный .exe',
          bestFor: 'Быстрая разовая проверка ПК или запуск с флешки без установки.',
        },
        {
          id: 'setup',
          name: 'Setup',
          size: V4_ARTIFACTS.setup.sizeLabel,
          mode: 'Установщик Windows',
          bestFor: 'Регулярный мониторинг, история слепков и ярлыки в системе.',
        },
        {
          id: 'winre',
          name: 'WinRE',
          size: V4_ARTIFACTS.winre.sizeLabel,
          mode: 'Self-contained / WinPE',
          bestFor: 'Аварийное восстановление, проверка BCD и EFI без зависимости от .NET.',
        },
      ],
      guideTitle: 'ЧТО ДЕЛАТЬ ПРИ ПОДОЗРЕНИИ НА УГРОЗУ',
      guideSteps: [
        {
          step: '01',
          title: 'Сделайте базовый снимок',
          desc: 'Зафиксируйте состояние реестра, служб и правил брандмауэра в Snapshots Diff до правок.',
        },
        {
          step: '02',
          title: 'Запустите сканер 21/21',
          desc: 'Проверьте автозагрузку, планировщик, WMI-подписки, IFEO и неподписанные драйверы.',
        },
        {
          step: '03',
          title: 'Проверьте сокеты, hosts и ADS',
          desc: 'Отфильтруйте неподписанные исходящие TCP/UDP, проверьте etc/hosts и потоки $DATA.',
        },
        {
          step: '04',
          title: 'Очистка в Safe Mode / WinRE',
          desc: 'Если процесс блокирует удаление — перейдите в Safe Mode или сверьте EFI через WinRE.',
        },
      ],
      requirementsTitle: 'СИСТЕМНЫЕ ТРЕБОВАНИЯ',
      requirements: [
        'Windows 10 / Windows 11 (x64)',
        'Права администратора для аудита BCD и EFI',
        'Контроль целостности по SHA-256 (Get-FileHash)',
      ],
      faqTitle: 'ЧАСТЫЕ ВОПРОСЫ',
      faqItems: [
        {
          question: 'Нужен ли интернет для работы NetWatch v4?',
          answer: 'Нет. NetWatch v4 работает полностью офлайн: аудит TCP/UDP-сокетов, 21 вектора автозагрузки, NTFS ADS, hosts, Safe Mode и WinRE/EFI выполняется локально без отправки данных.',
        },
        {
          question: 'Как проверить подлинность скачанного .exe файла?',
          answer: `Каждая сборка релиза ${V4_RELEASE_TAG} имеет точную контрольную сумму SHA-256. Сверьте её в PowerShell командой Get-FileHash.`,
        },
        {
          question: 'Чем отличаются сборки Compact, Setup и WinRE?',
          answer: `Compact (${V4_ARTIFACTS.compact.sizeLabel}) — портативный запуск без установки, Setup (${V4_ARTIFACTS.setup.sizeLabel}) — полноценный установщик Windows, WinRE (${V4_ARTIFACTS.winre.sizeLabel}) — автономный образ для восстановления и проверки EFI.`,
        },
        {
          question: 'Безопасна ли проверка раздела EFI и WinRE?',
          answer: 'Да. Модуль WinRE / EFI монтирует системный раздел только на чтение и проверяет цифровые подписи bootmgfw.efi, BCD и Winre.wim без изменения файлов.',
        },
        {
          question: 'Почему антивирус или Windows SmartScreen предупреждает о файле?',
          answer: 'NetWatch анализирует сокеты ядра, автозагрузку, BCD и раздел EFI и распространяется как открытый .exe без дорогой коммерческой EV-подписи. Поэтому антивирусы иногда реагируют ложно — сверяйте SHA-256 перед запуском.',
        },
      ],
    },
  },
  en: {
    pageTitle: 'NetWatch v4 — Offline Windows 10/11 (x64) Security Utility',
    metaDescription:
      'NetWatch v4 for Windows 10/11 x64: live TCP/UDP monitor, 21-vector persistence scanner, NTFS ADS, Snapshots Diff, Safe Mode, and WinRE/EFI offline audit.',
    ogLocale: 'en_US',
    nav: {
      brand: 'NETWATCH v4',
      layers: '3D LAYERS',
      showcase: 'MODULES 01–06',
      models: '3D MODELS',
    },
    hero: {
      title: 'NETWATCH v4',
      lead: 'Air-gapped Windows 10/11 x64 security audit: TCP/UDP monitor, 21-vector persistence scanner, NTFS ADS, Snapshots Diff, Safe Mode, and WinRE/EFI.',
      cta: 'DOWNLOAD',
      scrollCue: 'SCROLL',
      status: 'OFFLINE · 64-BIT',
      clickHint: 'HOVER ELEMENT · FUNCTION INFO',
    },
    exploded: {
      kicker: '02 / 05',
      title: 'EIGHT CORE LAYERS',
      clickHint: 'HOVER A LAYER TO INSPECT',
      layers: [
        { id: 'ui', inspectId: 'timeline', index: '01', label: 'UI / Timeline', meta: 'WPF · 60 FPS' },
        { id: 'diff', inspectId: 'snapshots-diff', index: '02', label: 'Snapshots Diff', meta: '03 DELTA' },
        { id: 'scanner', inspectId: 'scanner-21', index: '03', label: 'Scanner 21/21', meta: 'AUDIT · 0 THREATS' },
        { id: 'ads', inspectId: 'ads', index: '04', label: 'NTFS ADS', meta: '$DATA · 02 STREAMS' },
        { id: 'hosts', inspectId: 'hosts', index: '05', label: 'Hosts Guard', meta: 'ETC/HOSTS · LOCK' },
        { id: 'network', inspectId: 'tcp-udp', index: '06', label: 'TCP-UDP', meta: '42 SOCKETS' },
        { id: 'safemode', inspectId: 'safe-mode', index: '07', label: 'Safe Mode', meta: 'BCD · MINIMAL' },
        { id: 'kernel', inspectId: 'winre-efi', index: '08', label: 'WinRE / EFI', meta: 'EFI · SIGNED' },
      ],
    },
    showcase: {
      kicker: '03 / 05',
      title: 'MODULE SCREENS',
      prevLabel: 'PREV',
      nextLabel: 'NEXT',
      inspectBtn: 'HOVER · INFO',
      swipeHint: 'SWIPE · ← / →',
      filterAll: 'ALL',
      filterSigned: 'SIGNED',
      filterUnsigned: 'UNSIGNED',
      filterBlocked: 'BLOCKED',
      scanRun: 'RUN 21/21',
      scanRunning: 'SCANNING...',
      scanDone: 'CLEAN · 21/21',
      scanRerun: 'RE-RUN',
      slides: [
        { index: '01', inspectId: 'tcp-udp', title: 'TCP / UDP Matrix', metric: '482 KB/s', meta: 'LIVE SOCKETS · PID' },
        { index: '02', inspectId: 'scanner-21', title: 'Scanner 21/21', metric: '21 / 21', meta: 'AUTORUN · WMI · IFEO' },
        { index: '03', inspectId: 'snapshots-diff', title: 'Snapshots Diff', metric: '03 DELTA', meta: 'FILES · REG · FW' },
        { index: '04', inspectId: 'ads', title: 'NTFS ADS & Hosts', metric: '02 STREAMS', meta: '$DATA · ETC/HOSTS' },
        { index: '05', inspectId: 'timeline', title: 'Forensic Timeline', metric: '14 EVENTS', meta: 'PROC · REG · NET' },
        { index: '06', inspectId: 'safe-mode', title: 'Safe Mode & WinRE / EFI', metric: 'RING 0 OK', meta: 'BCD · BOOTMGFW' },
      ],
    },
    models3d: {
      kicker: '04 / 05',
      title: '3D ARCHITECTURE MODELS',
      hint: 'MOVE CURSOR · DEDICATED 3D STAGE',
      cards: [
        {
          id: 'tesseract',
          inspectId: 'timeline',
          code: '01 · CORE::TESSERACT',
          title: 'KERNEL TESSERACT',
          stat: '60 FPS',
          subtitle: 'WPF · TIMELINE & SNAPSHOTS DIFF',
          specs: ['Live process & socket frame correlation', 'T0 ↔ T1 registry delta in 12 ms', 'Dual-loop zero-network telemetry'],
        },
        {
          id: 'gyro',
          inspectId: 'winre-efi',
          code: '02 · GYRO::RING0',
          title: 'EFI / SAFE GYROSCOPE',
          stat: 'RING 0',
          subtitle: 'WINRE · BOOTMGFW.EFI · SAFE BOOT',
          specs: ['Read-only EFI signature verification', 'Isolated BCD Safe Boot remediation', 'Resilient to Ring-0 rootkit hooks'],
        },
        {
          id: 'monolith',
          inspectId: 'scanner-21',
          code: '03 · VAULT::21',
          title: 'SCANNER MONOLITH',
          stat: '21 / 21',
          subtitle: 'AUTORUN · WMI · NTFS $DATA',
          specs: ['21 persistence vectors audited in 340 ms', 'Hidden NTFS ADS stream inspection', '100% air-gapped offline execution'],
        },
      ],
    },
    inspector: {
      kicker: 'HOW IT WORKS · INSPECTOR',
      howLabel: 'MECHANISM',
      outputLabel: 'SAMPLE OUTPUT',
      close: 'CLOSE',
      items: {
        'tcp-udp': {
          id: 'tcp-udp',
          code: '01 · TCP/UDP',
          title: 'TCP / UDP Monitor',
          riskTag: 'RISK: HIGH',
          howItWorks: 'Queries the Windows kernel socket table directly via IP Helper API and binds every port to its PID and digital signature. Unsigned processes sending outbound traffic are flagged immediately.',
          logLines: [
            '[16:04:11] PID:4812 msedge.exe   → 192.0.2.14:443     [SIGNED]',
            '[16:04:12] PID:7040 helper.tmp   → 203.0.113.4:8443   [UNSIGNED]',
            '[ACTION]   Quarantine socket rule applied :: BLOCK_OUT',
          ],
        },
        'scanner-21': {
          id: 'scanner-21',
          code: '02 · 21/21',
          title: 'Scanner 21/21',
          riskTag: 'RISK: CRITICAL',
          howItWorks: 'Audits 21 Windows persistence vectors in a single pass: Run keys, scheduled tasks, WMI subscriptions, IFEO hijacks, Winlogon, and drivers. Runs 100% offline with zero network calls.',
          logLines: [
            '[01/21] HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run :: OK',
            '[15/21] WMI::__EventFilter -> CommandLineConsumer :: CLEAN',
            '[21/21] Audit complete in 340 ms :: 0 persistence hooks',
          ],
        },
        'snapshots-diff': {
          id: 'snapshots-diff',
          code: '03 · DIFF',
          title: 'Snapshots Diff',
          riskTag: 'RISK: MEDIUM',
          howItWorks: 'Captures cryptographic snapshots of the registry, services, and firewall rules before and after running an unknown binary. Highlights exact added, modified, and removed entries.',
          logLines: [
            '[+] HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\SyncAgent',
            '[~] C:\\Windows\\System32\\drivers\\etc\\hosts [SHA256 CHANGED]',
            '[-] WindowsFirewall::Allow_Inbound_4444 [RESTORED]',
          ],
        },
        ads: {
          id: 'ads',
          code: '04 · ADS',
          title: 'NTFS ADS Streams',
          riskTag: 'RISK: HIGH',
          howItWorks: 'Scans NTFS Alternate Data Streams (:Zone.Identifier and hidden $DATA attachments) commonly used to conceal payloads. Strips malicious streams safely without deleting the host file.',
          logLines: [
            '[ADS] invoice_2026.pdf:Zone.Identifier [34 B · HostUrl=external]',
            '[ADS] readme.txt:hidden_payload.bin    [48.4 KB · UNSIGNED EXEC]',
            '[STRIP] Alternate stream purged safely :: inode intact',
          ],
        },
        hosts: {
          id: 'hosts',
          code: '05 · HOSTS',
          title: 'Hosts Integrity',
          riskTag: 'RISK: MEDIUM',
          howItWorks: 'Verifies etc/hosts against unauthorized redirects targeting security, update, or banking domains. Restores the clean baseline in one click and locks write access.',
          logLines: [
            '[HOSTS] Line 28: 127.0.0.1  security-updates.example [HIJACK]',
            '[HASH]  Expected: a94f...12e0 | Found: d81c...90aa',
            '[FIX]   Restored baseline hosts + READONLY attribute set',
          ],
        },
        timeline: {
          id: 'timeline',
          code: '06 · TIMELINE',
          title: 'Forensic Timeline',
          riskTag: 'RISK: LOW',
          howItWorks: 'Correlates process execution, filesystem writes, and network sockets on a single millisecond-accurate axis. Reconstructs the exact chain of events from initial launch.',
          logLines: [
            'T-00.412s  CREATE  C:\\Users\\Public\\stage1.dll',
            'T-00.180s  REGSET  HKCU\\...\\Run\\Updater',
            'T-00.000s  SYN     203.0.113.4:443 [BLOCKED BY GUARD]',
          ],
        },
        'safe-mode': {
          id: 'safe-mode',
          code: '07 · SAFE',
          title: 'Safe Mode Engine',
          riskTag: 'RISK: CRITICAL',
          howItWorks: 'Stages a minimal-driver Windows Safe Boot when an active rootkit locks removal inside the normal session. Executes signed cleanup automatically before the shell loads.',
          logLines: [
            '[BCD]   bootsequence {safeboot:minimal} queued',
            '[LOCK]  RunOnce cleanup script signed :: SHA-256 OK',
            '[STATE] Ready for isolated Safe Mode remediation',
          ],
        },
        'winre-efi': {
          id: 'winre-efi',
          code: '08 · EFI',
          title: 'WinRE / EFI Guard',
          riskTag: 'RISK: CRITICAL',
          howItWorks: 'Mounts the EFI System Partition read-only and verifies digital signatures of bootmgfw.efi, BCD, and WinRE. Detects bootkit tampering before the Windows kernel initializes.',
          logLines: [
            '[EFI]   \\EFI\\Microsoft\\Boot\\bootmgfw.efi :: Microsoft PCA 2011 OK',
            '[BCD]   Integrity check 12/12 entries :: NO ANOMALY',
            '[WINRE] \\Recovery\\WindowsRE\\Winre.wim :: SIGNATURE VALID',
          ],
        },
      },
    },
    download: {
      kicker: '05 / 05',
      version: V4_RELEASE_TAG,
      cta: 'DOWNLOAD .EXE',
      meta: `WINDOWS 10 / 11 · x64 · ${V4_RELEASE_TAG}`,
      safeMode: 'SAFE MODE READY',
      githubRepo: 'GITHUB · NETWATCH',
    },
    modal: {
      title: `NETWATCH ${V4_RELEASE_TAG}`,
      compact: 'COMPACT',
      setup: 'SETUP',
      winre: 'WINRE',
      copy: 'COPY',
      copied: 'COPIED',
      verifyCmdLabel: 'POWERSHELL VERIFY',
      copyCmd: 'COPY CMD',
      copiedCmd: 'COPIED',
      downloadCta: 'DOWNLOAD .EXE',
      started: 'DOWNLOAD STARTED · SHA-256',
      avNote: 'ANTIVIRUS & SMARTSCREEN MAY FLAG FALSE POSITIVES — NORMAL FOR LOW-LEVEL SYSTEM AUDIT TOOLS. VERIFY SHA-256.',
      close: 'CLOSE',
      releaseTag: `GITHUB RELEASE · ${V4_RELEASE_TAG}`,
    },
    seo: {
      kicker: 'DOCS · FAQ',
      title: 'MODULES, SPECS & SECURITY',
      modulesTitle: '8 CORE MODULES OVERVIEW',
      buildsTitle: 'BUILD COMPARISON',
      buildsColumns: {
        build: 'BUILD',
        size: 'SIZE',
        mode: 'FORMAT',
        bestFor: 'BEST FOR',
      },
      buildsRows: [
        {
          id: 'compact',
          name: 'Compact',
          size: V4_ARTIFACTS.compact.sizeLabel,
          mode: 'Portable .exe',
          bestFor: 'Quick one-off checks or running directly from USB without installing.',
        },
        {
          id: 'setup',
          name: 'Setup',
          size: V4_ARTIFACTS.setup.sizeLabel,
          mode: 'Windows installer',
          bestFor: 'Regular auditing, snapshot history, and desktop/menu shortcuts.',
        },
        {
          id: 'winre',
          name: 'WinRE',
          size: V4_ARTIFACTS.winre.sizeLabel,
          mode: 'Self-contained / WinPE',
          bestFor: 'Emergency recovery, BCD and EFI checks with no external .NET runtime.',
        },
      ],
      guideTitle: 'INCIDENT RESPONSE CHECKLIST',
      guideSteps: [
        {
          step: '01',
          title: 'Capture a baseline',
          desc: 'Snapshot registry keys, services, and firewall rules in Snapshots Diff before making edits.',
        },
        {
          step: '02',
          title: 'Run the 21/21 scanner',
          desc: 'Audit startup vectors, scheduled tasks, WMI subscriptions, IFEO, and unsigned drivers.',
        },
        {
          step: '03',
          title: 'Inspect sockets, hosts & ADS',
          desc: 'Filter unsigned outbound TCP/UDP traffic, check etc/hosts, and scan hidden $DATA streams.',
        },
        {
          step: '04',
          title: 'Remediate in Safe Mode / WinRE',
          desc: 'If an active process blocks removal, reboot to Safe Mode or verify EFI inside WinRE.',
        },
      ],
      requirementsTitle: 'SYSTEM REQUIREMENTS',
      requirements: [
        'Windows 10 / Windows 11 (x64)',
        'Administrator rights for BCD and EFI auditing',
        'SHA-256 verification via PowerShell Get-FileHash',
      ],
      faqTitle: 'FREQUENTLY ASKED QUESTIONS',
      faqItems: [
        {
          question: 'Does NetWatch v4 require an internet connection?',
          answer: 'No. NetWatch v4 runs 100% offline: TCP/UDP socket auditing, 21 persistence vectors, NTFS ADS, hosts checks, Safe Mode, and WinRE/EFI verification execute locally with zero telemetry.',
        },
        {
          question: 'How do I verify the downloaded .exe checksum?',
          answer: `Every ${V4_RELEASE_TAG} build includes an exact SHA-256 hash. Compare it in PowerShell using Get-FileHash.`,
        },
        {
          question: 'What is the difference between Compact, Setup, and WinRE?',
          answer: `Compact (${V4_ARTIFACTS.compact.sizeLabel}) runs portably without installation, Setup (${V4_ARTIFACTS.setup.sizeLabel}) is the standard Windows installer, and WinRE (${V4_ARTIFACTS.winre.sizeLabel}) is built for offline recovery and EFI checks.`,
        },
        {
          question: 'Is WinRE and EFI partition scanning safe?',
          answer: 'Yes. The WinRE / EFI guard mounts the EFI partition read-only and verifies bootmgfw.efi, BCD, and Winre.wim signatures without altering files.',
        },
        {
          question: 'Why might antivirus software or SmartScreen flag the .exe?',
          answer: 'NetWatch inspects kernel sockets, persistence vectors, BCD, and EFI and ships as an open-source .exe without a commercial EV certificate. This can trigger false positives — always verify the SHA-256 checksum first.',
        },
      ],
    },
  },
};
