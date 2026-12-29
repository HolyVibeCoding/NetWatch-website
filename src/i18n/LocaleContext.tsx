import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'uk' | 'ru' | 'en';

export interface Translations {
  langName: string;
  nav: {
    architecture: string;
    code: string;
    preview: string;
    downloadZip: string;
    archiving: string;
    lightTheme: string;
    darkTheme: string;
    quickJump: string;
    footerMeta: string;
  };
  arch: {
    eyebrow: string;
    title: string;
    subtitle: string;
    downloadBtn: string;
    openPreviewBtn: string;
    statFiles: string;
    statCs: string;
    statXaml: string;
    statModules: string;
    sketchesTitle: string;
    sketchesHint: string;
    pipelineTitle: string;
    pipelineHint: string;
    modulesTitle: string;
    modulesHint: string;
    nugetTitle: string;
    safetyTitle: string;
    readmeHint: string;
  };
  preview: {
    simNotice: string;
    resetDemo: string;
    searchPlaceholder: string;
    hideLocal: string;
    onlySuspicious: string;
    udp: string;
    pause: string;
    resume: string;
    emptyTable: string;
    details: string;
    selectRowHint: string;
    processAndParent: string;
    path: string;
    signature: string;
    country: string;
    shaNotComputed: string;
    folder: string;
    removeAllow: string;
    logTitle: string;
    records: string;
    riskNormal: string;
    groups: {
      monitoring: string;
      recovery: string;
      system: string;
      tools: string;
    };
    tabs: {
      network: string;
      process_hacker: string;
      httplog: string;
      scanner21: string;
      winre: string;
      efi_audit: string;
      thelper_dm: string;
      winre_ci: string;
      simple_unlocker: string;
      autorun: string;
      uninstall: string;
      nhelper: string;
      unlocker: string;
      cleaner: string;
      explorer: string;
      minigames: string;
      snapshots: string;
      ioc_rules: string;
      safemode: string;
      timeline: string;
      hash_history: string;
      process_graph: string;
      quarantine: string;
      audit_log: string;
    };
    cols: {
      protocol: string;
      process: string;
      ipPort: string;
      status: string;
      domainCountry: string;
      risks: string;
    };
  };
  scanner: {
    headerBanner: string;
    firstPass: string;
    alerts: string;
    warnings: string;
    fixed: string;
    runBtn: string;
    runningBtn: string;
    fixAllBtn: string;
    fixingBtn: string;
    exportTxt: string;
    exportJson: string;
    showAllTitle: string;
    checkingLine: string;
    fixingLine: string;
    allFixedBanner: string;
    firmwareNote: string;
    confirmTitle: string;
    confirmMessage: string;
    confirmAction: string;
    steps: Array<{
      step: number;
      title: string;
      status: 'OK' | 'DISABLED' | 'WARN' | 'SKIPPED' | 'ALERT';
      detail: string;
      fixedStatus?: 'OK' | 'WARN' | 'DISABLED';
      fixedDetail?: string;
      fixAction?: string;
    }>;
  };
  palette: {
    placeholder: string;
    empty: string;
    hintNavigate: string;
    hintSelect: string;
    hintClose: string;
    groupViews: string;
    groupModules: string;
    groupActions: string;
    toggleTheme: string;
    switchTo: string;
    openScanner: string;
    downloadSolution: string;
  };
  workbench: {
    cancel: string;
    exportCaseBtn: string;
    caseModalTitle: string;
    caseTagsLabel: string;
    caseNotesLabel: string;
    caseNotesPlaceholder: string;
    safeModeLabel: string;
    safeModeOn: string;
    safeModeOff: string;
    safeModeBlockedBanner: string;
    safeModeUnlockTitle: string;
    safeModeUnlockMsg: string;
    safeModeUnlockBtn: string;
    safeModeCardTitle: string;
    safeModeCardDesc: string;
    profileTitle: string;
    profileDesc: string;
    exportProfile: string;
    importProfile: string;
    snapSaveBefore: string;
    snapSaveAfter: string;
    snapSimChange: string;
    snapExport: string;
    snapImport: string;
    snapDelete: string;
    snapFilterAll: string;
    snapFilterNew: string;
    snapFilterChanged: string;
    snapBefore: string;
    snapAfter: string;
    snapColStatus: string;
    snapColCategory: string;
    snapColName: string;
    snapColBefore: string;
    snapColAfter: string;
    snapEmpty: string;
    iocTitle: string;
    iocPatternPlaceholder: string;
    iocNotePlaceholder: string;
    iocAddBtn: string;
    iocExport: string;
    iocImport: string;
    iocDelete: string;
    iocHitPrefix: string;
  };
  diag: {
    copySha: string;
    copied: string;
    adsTitle: string;
    adsEmpty: string;
    adsInspectHint: string;
    adsDeleteBtn: string;
    adsConfirmTitle: string;
    adsConfirmMsg: string;
    hostsTabAudit: string;
    hostsTabDns: string;
    hostsBackupBtn: string;
    hostsSaveBtn: string;
    hostsBackupsTitle: string;
    hostsRestoreBtn: string;
    hostsStd: string;
    hostsCustom: string;
    hostsSuspicious: string;
    hostsSaveConfirmTitle: string;
    hostsSaveConfirmMsg: string;
    hostsBackupDone: string;
    dnsSearchPlaceholder: string;
    dnsFlushBtn: string;
    dnsColDomain: string;
    dnsColIp: string;
    dnsColType: string;
    dnsColTtl: string;
    dnsColSource: string;
    dnsColStatus: string;
    suspiciousOnly: string;
    unsignedTag: string;
    tempAppDataTag: string;
    signedTag: string;
    hashTitle: string;
    hashEmpty: string;
    hashExport: string;
    hashImport: string;
    hashClear: string;
    hashClearConfirmTitle: string;
    hashClearConfirmMsg: string;
    hashSearchPlaceholder: string;
    hashAllVerdicts: string;
    hashColFile: string;
    hashColSha: string;
    hashColVerdict: string;
    hashColTag: string;
    hashColSource: string;
    hashColDate: string;
    timelineTitle: string;
    timelineSearchPlaceholder: string;
    timelinePidPlaceholder: string;
    timelineExport: string;
    timelineCatAll: string;
    timelineCatProcess: string;
    timelineCatNetwork: string;
    timelineCatRegistry: string;
    timelineCatFile: string;
    timelineColTime: string;
    timelineColPid: string;
    timelineColProcess: string;
    timelineColCat: string;
    timelineColAction: string;
    timelineColTarget: string;
    timelineEmpty: string;
  };
  uiPolish: {
    densityCompact: string;
    densityComfortable: string;
    accentCyber: string;
    accentAmber: string;
    accentIce: string;
    colActivity: string;
    colSign: string;
    signedShort: string;
    unsignedShort: string;
    presetAll: string;
    presetUnsigned: string;
    presetTempAppData: string;
    presetExternal: string;
    presetNewSinceSnap: string;
    presetBookmarked: string;
    bookmarkAdd: string;
    bookmarkSaved: string;
    bookmarkTagsPlaceholder: string;
    bookmarkNotePlaceholder: string;
    bookmarkSectionTitle: string;
    inspectorOpen: string;
    inspectorClose: string;
  };
  v5: {
    privacyMask: string;
    privacyMaskOn: string;
    heatmapLabel: string;
    heatmapClear: string;
    columnsBtn: string;
    presetSoc: string;
    presetTriage: string;
    presetMinimal: string;
    graphTitle: string;
    graphHint: string;
    graphStageBtn: string;
    sandboxTitle: string;
    sandboxTestBtn: string;
    sandboxApplyBtn: string;
    sandboxNoMatches: string;
    sandboxMatchedLabel: string;
    quarantineTitle: string;
    quarantineEmpty: string;
    quarantineExportJson: string;
    quarantineExportMd: string;
    quarantineRemoveBtn: string;
    quarantineAddBtn: string;
    quarantineLabelPlaceholder: string;
    quarantineTargetPlaceholder: string;
    quarantineReasonPlaceholder: string;
    quarantineStageFromDrawer: string;
    auditTitle: string;
    auditEmpty: string;
    auditCopyCase: string;
    auditCopied: string;
    auditExport: string;
    auditSearchPlaceholder: string;
    auditAllTypes: string;
  };
}

const TRANSLATIONS: Record<AppLanguage, Translations> = {
  uk: {
    langName: 'УКР',
    nav: {
      architecture: 'Архітектура',
      code: 'Код C#',
      preview: 'Макет UI',
      downloadZip: 'Завантажити .zip',
      archiving: 'Архівування...',
      lightTheme: 'Світла тема',
      darkTheme: 'Темна тема',
      quickJump: 'Команди',
      footerMeta: 'NetWatch v4 · C# (.NET 8, WPF, CommunityToolkit.Mvvm, Microsoft.Data.Sqlite)',
    },
    arch: {
      eyebrow: 'C# (.NET 8) · WPF · CommunityToolkit.Mvvm · Windows 10/11 x64',
      title: 'Архітектура та вихідний код NetWatch v4',
      subtitle:
        'Структура Visual Studio Solution (NetWatch.sln) із робочим монітором мережі Stage 1 (TCP/UDP через iphlpapi.dll, кеш TTL, GeoIP, підпис, Allowlist, SHA-256, SQLite), 16 модулями відновлення Windows, режимом WinRE та GitHub Actions білдом .exe.',
      downloadBtn: 'Завантажити NetWatch.sln (.zip)',
      openPreviewBtn: 'Відкрити макет UI',
      statFiles: 'Файлів у Solution',
      statCs: 'Файлів C# (.cs)',
      statXaml: 'Вікон WPF (.xaml)',
      statModules: 'Модулів у v4',
      sketchesTitle: 'Вихідні ескізи проєкту',
      sketchesHint: 'Натисніть для збільшення',
      pipelineTitle: 'Конвеєр обробки даних (Stage 1)',
      pipelineHint: 'Оберіть етап, щоб переглянути контракт і виклики Windows API',
      modulesTitle: 'Модулі NetWatch v4',
      modulesHint: 'Згруповані за напрямами: моніторинг, відновлення, система та інструменти',
      nugetTitle: 'NuGet залежності',
      safetyTitle: 'Стандарти безпеки та відмовостійкості',
      readmeHint: 'Дивіться інструкцію запуску',
    },
    preview: {
      simNotice:
        'Інтерактивний макет вікна WPF · Демонстраційні дані (браузер не має прямого доступу до iphlpapi.dll, реєстру та процесів Windows)',
      resetDemo: 'Скинути демо',
      searchPlaceholder: 'Пошук: процес, PID, IP, домен...',
      hideLocal: 'Приховати локальні',
      onlySuspicious: 'Лише підозрілі',
      udp: 'UDP',
      pause: 'Пауза',
      resume: 'Відновити',
      emptyTable: 'Немає з’єднань за поточними фільтрами.',
      details: 'Деталі',
      selectRowHint: 'Виберіть рядок у таблиці зліва.',
      processAndParent: 'Процес і батько',
      path: 'Шлях',
      signature: 'Підпис',
      country: 'Країна',
      shaNotComputed: 'Не обчислено — натисніть «SHA-256»',
      folder: 'Папка',
      removeAllow: 'Зняти',
      logTitle: 'Журнал подій (SQLite netwatch.db)',
      records: 'Записів',
      riskNormal: 'Норма',
      groups: {
        monitoring: 'Моніторинг',
        recovery: 'Відновлення',
        system: 'Система',
        tools: 'Інструменти',
      },
      tabs: {
        network: 'Мережа',
        process_hacker: 'Інспектор процесів',
        httplog: 'HTTP-лог',
        scanner21: 'Сканер 21/21',
        winre: 'WinRE / RecoveryKit',
        efi_audit: 'EFI / Завантажувачі',
        thelper_dm: 'T-Helper / DMHelper',
        winre_ci: 'WinRE / Build EXE',
        simple_unlocker: 'Політики системи',
        autorun: 'Автозапуск і служби',
        uninstall: 'Uninstall & Monitor',
        nhelper: 'NHelper',
        unlocker: 'Unlocker',
        cleaner: 'Cleaner',
        explorer: 'Файловий менеджер / CMD',
        minigames: 'Міні-ігри',
        snapshots: 'Snapshots & Diff',
        ioc_rules: 'IOC / Правила',
        safemode: 'Safe Mode / Профіль',
        timeline: 'Timeline подій',
        hash_history: 'Історія хешів',
        process_graph: 'Дерево процесів',
        quarantine: 'Карантин (Staging)',
        audit_log: 'Аудит сесії',
      },
      cols: {
        protocol: 'Протокол',
        process: 'Процес',
        ipPort: 'IP:Порт',
        status: 'Статус',
        domainCountry: 'Домен / Країна',
        risks: 'Ризики',
      },
    },
    scanner: {
      headerBanner: '--- ПЕРШИЙ ПРОХІД: ДІАГНОСТИКА ТА АНАЛІЗ ЗАГРОЗ ---',
      firstPass: 'Перший прохід',
      alerts: 'Тривог',
      warnings: 'Попереджень',
      fixed: 'Виправлено',
      runBtn: 'Запустити 21/21',
      runningBtn: 'Сканування...',
      fixAllBtn: 'Виправити все',
      fixingBtn: 'Виправлення...',
      exportTxt: 'Звіт .txt',
      exportJson: 'Звіт .json',
      showAllTitle: 'Показати всі кроки',
      checkingLine: 'Виконується перевірка...',
      fixingLine: 'Застосування безпечних виправлень...',
      allFixedBanner:
        'Усі програмні проблеми виправлено автоматично. Резервна копія BCD збережена.',
      firmwareNote: 'Secure Boot / TPM потребують перемикання вручну в налаштуваннях BIOS/UEFI.',
      confirmTitle: 'Автовиправлення всіх знайдених загроз',
      confirmMessage:
        'NetWatch v4 створить резервну копію BCD, видалить IFEO Debugger для taskmgr.exe / regedit.exe, вимкне testsigning, відновить bootmgfw.efi через bcdboot та перевірить sethc/utilman через SFC. Продовжити?',
      confirmAction: 'Виправити все',
      steps: [
        { step: 1, title: 'Перевірка прав адміністратора', status: 'OK', detail: 'Підвищені права' },
        { step: 2, title: 'Збір відомостей про ОС Windows', status: 'OK', detail: 'Windows 10 Pro 22H2 · Build 19045 · x64' },
        { step: 3, title: 'Пошук встановлених копій Windows', status: 'OK', detail: 'Знайдено 1: C:\\Windows [VALID]' },
        { step: 4, title: 'Визначення типу прошивки (UEFI / BIOS)', status: 'OK', detail: 'UEFI' },
        {
          step: 5,
          title: 'Перевірка стану Secure Boot',
          status: 'DISABLED',
          detail: 'DISABLED',
          fixedStatus: 'DISABLED',
          fixedDetail: 'Увімкніть вручну в BIOS/UEFI (апаратний параметр)',
        },
        {
          step: 6,
          title: 'Перевірка модуля безпеки TPM',
          status: 'WARN',
          detail: 'Not Detected or Disabled in Firmware',
          fixedStatus: 'WARN',
          fixedDetail: 'Потрібно увімкнути fTPM/PTT у налаштуваннях BIOS/UEFI',
        },
        { step: 7, title: 'Перевірка управління груповими політиками (GPO)', status: 'OK', detail: 'Робоча група (Локальний ПК)' },
        {
          step: 8,
          title: 'Сканування сховища завантаження BCD',
          status: 'SKIPPED',
          detail: 'Потрібні права адміністратора (демо)',
          fixedStatus: 'OK',
          fixedDetail: 'Створено бекап bcd_backup.bcd і перевірено записи',
          fixAction: 'bcdedit /export C:\\NetWatchV4\\Backups\\bcd_backup.bcd',
        },
        { step: 9, title: 'Перевірка цілісності Winlogon (Userinit, Shell, VMApplet)', status: 'OK', detail: 'explorer.exe · userinit.exe' },
        { step: 10, title: 'Сканування розширень Провідника Explorer', status: 'OK', detail: 'Перевірено: 26' },
        { step: 11, title: 'Сканування автозавантаження в Реєстрі (HKCU/HKLM 32/64)', status: 'OK', detail: 'Виявлено 14 записів' },
        { step: 12, title: 'Сканування системних папок Автозавантаження', status: 'OK', detail: 'User & Common Startup' },
        { step: 13, title: 'Сканування системних служб Windows', status: 'OK', detail: 'Перевірено 218 служб' },
        { step: 14, title: 'Сканування системних драйверів ядра', status: 'OK', detail: 'Усі системні драйвери підписано' },
        { step: 15, title: 'Сканування завдань Планувальника (усі каталоги)', status: 'OK', detail: 'Перевірено 64 завдання' },
        { step: 16, title: 'Сканування об’єктів WMI (root\\subscription)', status: 'OK', detail: 'Підозрілих споживачів не знайдено' },
        { step: 17, title: 'Сканування механізмів AppInit_DLLs', status: 'OK', detail: 'LoadAppInit_DLLs = 0' },
        {
          step: 18,
          title: 'Сканування перехоплювачів IFEO Debugger',
          status: 'ALERT',
          detail: 'Знайдено 2 підозрілі записи (taskmgr.exe, regedit.exe)',
          fixedStatus: 'OK',
          fixedDetail: 'Видалено Debugger-перехоплювачі для taskmgr.exe та regedit.exe',
          fixAction: 'reg delete HKLM\\...\\IFEO\\taskmgr.exe /v Debugger /f',
        },
        { step: 19, title: 'Сканування Setup CmdLine, BootExecute та інших векторів', status: 'OK', detail: 'autocheck autochk *' },
        { step: 20, title: 'Перевірка цілісності sethc.exe / utilman.exe / LogonUI.exe', status: 'OK', detail: 'Підписи Microsoft перевірено' },
        {
          step: 21,
          title: 'Аудит EFI-завантажувачів і BCD TestSigning',
          status: 'ALERT',
          detail: 'testsigning = Yes · bootmgfw.efi без підпису',
          fixedStatus: 'OK',
          fixedDetail: 'testsigning = No · bootmgfw.efi відновлено через bcdboot',
          fixAction: 'bcdedit /set {current} testsigning off && bcdboot C:\\Windows /f ALL',
        },
      ],
    },
    palette: {
      placeholder: 'Швидкий перехід до модуля, мови або дії...',
      empty: 'Нічого не знайдено.',
      hintNavigate: 'навігація',
      hintSelect: 'відкрити',
      hintClose: 'закрити',
      groupViews: 'Розділи',
      groupModules: 'Модулі (16)',
      groupActions: 'Швидкі дії',
      toggleTheme: 'Перемкнути тему (світла / темна)',
      switchTo: 'Мова',
      openScanner: 'Запустити сканер 21/21',
      downloadSolution: 'Завантажити NetWatch-v4.zip',
    },
    workbench: {
      cancel: 'Скасувати',
      exportCaseBtn: 'Експорт кейсу',
      caseModalTitle: 'Експорт кейсу інциденту',
      caseTagsLabel: 'Теги (через кому)',
      caseNotesLabel: 'Нотатки аналітика',
      caseNotesPlaceholder: 'Опишіть контекст, підозрілий ланцюжок запусків або наступний крок...',
      safeModeLabel: 'Safe Mode',
      safeModeOn: 'Увімкнено',
      safeModeOff: 'Вимкнено',
      safeModeBlockedBanner: 'Safe Mode активний: Kill, правки реєстру, EFI/WinRE та Auto-Fix заблоковано.',
      safeModeUnlockTitle: 'Вимкнути Safe Mode?',
      safeModeUnlockMsg: 'Після розблокування знову стануть доступними Kill процесів, правка реєстру, дії EFI/WinRE та «Виправити все» у сканері 21/21.',
      safeModeUnlockBtn: 'Розблокувати',
      safeModeCardTitle: 'Режим Safe Mode (тільки читання)',
      safeModeCardDesc: 'Блокує всі потенційно небезпечні операції (Kill, видалення файлів, EFI/WinRE, правку реєстру, Auto-Fix) до явного підтвердження користувача.',
      profileTitle: 'Профіль налаштувань і Allowlist',
      profileDesc: 'Експортуйте або відновіть мову, стан Safe Mode, фільтри мережі, Allowlist процесів та локальні IOC-правила у форматі JSON.',
      exportProfile: 'Експорт профілю .json',
      importProfile: 'Імпорт профілю .json',
      snapSaveBefore: 'Зберегти ДО',
      snapSaveAfter: 'Зберегти ПІСЛЯ',
      snapSimChange: 'Симулювати зміну',
      snapExport: 'Експорт .json',
      snapImport: 'Імпорт .json',
      snapDelete: 'Очистити',
      snapFilterAll: 'Усі',
      snapFilterNew: 'Тільки нове',
      snapFilterChanged: 'Змінене',
      snapBefore: 'ДО',
      snapAfter: 'ПІСЛЯ',
      snapColStatus: 'Стан',
      snapColCategory: 'Тип',
      snapColName: 'Об’єкт',
      snapColBefore: 'Значення ДО',
      snapColAfter: 'Значення ПІСЛЯ',
      snapEmpty: 'Немає відмінностей для вибраного фільтра.',
      iocTitle: 'Локальні правила IOC (домени, IP, шляхи, SHA-256)',
      iocPatternPlaceholder: 'Шаблон: домен, IP, шлях або хеш...',
      iocNotePlaceholder: 'Короткий опис ризику...',
      iocAddBtn: 'Додати',
      iocExport: 'Експорт .json',
      iocImport: 'Імпорт .json',
      iocDelete: 'Видалити',
      iocHitPrefix: 'IOC',
    },
    diag: {
      copySha: 'Копіювати SHA-256',
      copied: 'Скопійовано',
      adsTitle: 'NTFS Alternate Data Streams (ADS)',
      adsEmpty: 'Прихованих потоків NTFS не знайдено.',
      adsInspectHint: 'Оберіть потік для перегляду вмісту.',
      adsDeleteBtn: 'Видалити потік',
      adsConfirmTitle: 'Видалити потік NTFS ADS',
      adsConfirmMsg: 'Безповоротно видалити прихований потік даних?',
      hostsTabAudit: 'Аудит hosts',
      hostsTabDns: 'DNS-кеш',
      hostsBackupBtn: 'Створити бекап',
      hostsSaveBtn: 'Зберегти з бекапом',
      hostsBackupsTitle: 'Резервні копії hosts',
      hostsRestoreBtn: 'Відновити',
      hostsStd: 'Стандартний',
      hostsCustom: 'Нестандартний',
      hostsSuspicious: 'Підозрілий',
      hostsSaveConfirmTitle: 'Змінити файл hosts',
      hostsSaveConfirmMsg: 'Перед збереженням автоматично буде створено резервну копію поточного hosts. Продовжити?',
      hostsBackupDone: 'Бекап створено',
      dnsSearchPlaceholder: 'Пошук домену або IP...',
      dnsFlushBtn: 'Оновити / Flush DNS',
      dnsColDomain: 'Домен',
      dnsColIp: 'IP-адреса',
      dnsColType: 'Тип',
      dnsColTtl: 'TTL',
      dnsColSource: 'Джерело',
      dnsColStatus: 'Статус',
      suspiciousOnly: 'Підозрілі',
      unsignedTag: 'Без підпису',
      tempAppDataTag: 'Temp / AppData',
      signedTag: 'Підписано',
      hashTitle: 'Локальний кеш хешів (SQLite / JSON, без зовнішніх API)',
      hashEmpty: 'Немає збережених хешів за фільтром.',
      hashExport: 'Експорт .json',
      hashImport: 'Імпорт .json',
      hashClear: 'Очистити',
      hashClearConfirmTitle: 'Очистити історію хешів?',
      hashClearConfirmMsg: 'Усі локально збережені SHA-256 записи та вердикти буде видалено.',
      hashSearchPlaceholder: 'Пошук: файл, шлях, SHA-256, тег...',
      hashAllVerdicts: 'Усі вердикти',
      hashColFile: 'Файл / Шлях',
      hashColSha: 'SHA-256',
      hashColVerdict: 'Вердикт',
      hashColTag: 'Тег',
      hashColSource: 'Модуль',
      hashColDate: 'Дата (UTC)',
      timelineTitle: 'Єдина стрічка подій (Процес → Мережа → Реєстр / Файл)',
      timelineSearchPlaceholder: 'Пошук: процес, дія, ціль, шлях...',
      timelinePidPlaceholder: 'PID...',
      timelineExport: 'Експорт .json',
      timelineCatAll: 'Усі',
      timelineCatProcess: 'Процес',
      timelineCatNetwork: 'Мережа',
      timelineCatRegistry: 'Реєстр',
      timelineCatFile: 'Файл',
      timelineColTime: 'Час',
      timelineColPid: 'PID',
      timelineColProcess: 'Процес',
      timelineColCat: 'Тип',
      timelineColAction: 'Подія',
      timelineColTarget: 'Ціль / Деталі',
      timelineEmpty: 'Подій за обраним фільтром немає.',
    },
    uiPolish: {
      densityCompact: 'Compact',
      densityComfortable: 'Comfortable',
      accentCyber: 'Cyber Slate',
      accentAmber: 'Amber Triage',
      accentIce: 'Ice Telemetry',
      colActivity: 'Активність',
      colSign: 'Підпис',
      signedShort: 'Signed',
      unsignedShort: 'Unsigned',
      presetAll: 'Усі',
      presetUnsigned: 'Тільки Unsigned',
      presetTempAppData: 'Temp / AppData',
      presetExternal: 'Зовнішні IP',
      presetNewSinceSnap: 'Нові з моменту знімка',
      presetBookmarked: 'Закріплені',
      bookmarkAdd: 'Закріпити',
      bookmarkSaved: 'Закріплено',
      bookmarkTagsPlaceholder: 'Теги сесії (через кому)...',
      bookmarkNotePlaceholder: 'Коротка нотатка для кейсу...',
      bookmarkSectionTitle: 'Закладка та нотатка сесії',
      inspectorOpen: 'Інспектор',
      inspectorClose: 'Згорнути',
    },
    v5: {
      privacyMask: 'Privacy Mask',
      privacyMaskOn: 'Маска ON',
      heatmapLabel: 'Ризики:',
      heatmapClear: 'Скинути',
      columnsBtn: 'Колонки',
      presetSoc: 'SOC',
      presetTriage: 'Quick Triage',
      presetMinimal: 'Minimal',
      graphTitle: 'Дерево запусків (Parent → Child Graph)',
      graphHint: 'Клікніть вузол, щоб додати до Quarantine Staging або переглянути зв’язок.',
      graphStageBtn: 'У карантин',
      sandboxTitle: 'Rule Sandbox / Dry-Run (перевірка до збереження)',
      sandboxTestBtn: 'Тестувати',
      sandboxApplyBtn: 'Додати в активні',
      sandboxNoMatches: 'Жодного збігу на поточному знімку та логах.',
      sandboxMatchedLabel: 'Спрацювало б на:',
      quarantineTitle: 'Quarantine Staging List (без миттєвого видалення)',
      quarantineEmpty: 'Черга перевірки порожня.',
      quarantineExportJson: 'Експорт .json',
      quarantineExportMd: 'Експорт .md',
      quarantineRemoveBtn: 'Прибрати',
      quarantineAddBtn: 'Додати',
      quarantineLabelPlaceholder: 'Назва (напр. helper.exe)',
      quarantineTargetPlaceholder: 'Шлях до файлу або ключ реєстру...',
      quarantineReasonPlaceholder: 'Причина позначення...',
      quarantineStageFromDrawer: 'У Quarantine Staging',
      auditTitle: 'Session Replay / Аудит дій оператора',
      auditEmpty: 'Подій оператора за фільтром немає.',
      auditCopyCase: 'Копіювати для кейсу',
      auditCopied: 'Скопійовано',
      auditExport: 'Експорт .json',
      auditSearchPlaceholder: 'Пошук дії або деталі...',
      auditAllTypes: 'Усі типи',
    },
  },
  ru: {
    langName: 'РУС',
    nav: {
      architecture: 'Архитектура',
      code: 'Код C#',
      preview: 'Макет UI',
      downloadZip: 'Скачать .zip',
      archiving: 'Архивация...',
      lightTheme: 'Светлая тема',
      darkTheme: 'Тёмная тема',
      quickJump: 'Команды',
      footerMeta: 'NetWatch v4 · C# (.NET 8, WPF, CommunityToolkit.Mvvm, Microsoft.Data.Sqlite)',
    },
    arch: {
      eyebrow: 'C# (.NET 8) · WPF · CommunityToolkit.Mvvm · Windows 10/11 x64',
      title: 'Архитектура и исходный код NetWatch v4',
      subtitle:
        'Структура Visual Studio Solution (NetWatch.sln) с рабочим монитором сети Stage 1 (TCP/UDP через iphlpapi.dll, кэш TTL, GeoIP, подпись, Allowlist, SHA-256, SQLite), 16 модулями восстановления Windows, режимом WinRE и GitHub Actions сборкой .exe.',
      downloadBtn: 'Скачать NetWatch.sln (.zip)',
      openPreviewBtn: 'Открыть макет UI',
      statFiles: 'Файлов в Solution',
      statCs: 'Файлов C# (.cs)',
      statXaml: 'Окон WPF (.xaml)',
      statModules: 'Модулей в v4',
      sketchesTitle: 'Исходные эскизы проекта',
      sketchesHint: 'Нажмите для увеличения',
      pipelineTitle: 'Конвейер обработки данных (Stage 1)',
      pipelineHint: 'Выберите этап, чтобы просмотреть контракт и вызовы Windows API',
      modulesTitle: 'Модули NetWatch v4',
      modulesHint: 'Сгруппированы по направлениям: мониторинг, восстановление, система и инструменты',
      nugetTitle: 'NuGet зависимости',
      safetyTitle: 'Стандарты безопасности и отказоустойчивости',
      readmeHint: 'Смотрите инструкцию запуска',
    },
    preview: {
      simNotice:
        'Интерактивный макет окна WPF · Демонстрационные данные (браузер не имеет прямого доступа к iphlpapi.dll, реестру и процессам Windows)',
      resetDemo: 'Сбросить демо',
      searchPlaceholder: 'Поиск: процесс, PID, IP, домен...',
      hideLocal: 'Скрыть локальные',
      onlySuspicious: 'Только подозрительные',
      udp: 'UDP',
      pause: 'Пауза',
      resume: 'Возобновить',
      emptyTable: 'Нет соединений по текущим фильтрам.',
      details: 'Детали',
      selectRowHint: 'Выберите строку в таблице слева.',
      processAndParent: 'Процесс и родитель',
      path: 'Путь',
      signature: 'Подпись',
      country: 'Страна',
      shaNotComputed: 'Не вычислено — нажмите «SHA-256»',
      folder: 'Папка',
      removeAllow: 'Снять',
      logTitle: 'Журнал событий (SQLite netwatch.db)',
      records: 'Записей',
      riskNormal: 'Норма',
      groups: {
        monitoring: 'Мониторинг',
        recovery: 'Восстановление',
        system: 'Система',
        tools: 'Инструменты',
      },
      tabs: {
        network: 'Сеть',
        process_hacker: 'Інспектор процесів',
        httplog: 'HTTP-лог',
        scanner21: 'Сканер 21/21',
        winre: 'WinRE / RecoveryKit',
        efi_audit: 'EFI / Загрузчики',
        thelper_dm: 'T-Helper / DMHelper',
        winre_ci: 'WinRE / Build EXE',
        simple_unlocker: 'Політики системи',
        autorun: 'Автозапуск і служби',
        uninstall: 'Uninstall & Monitor',
        nhelper: 'NHelper',
        unlocker: 'Unlocker',
        cleaner: 'Cleaner',
        explorer: 'Файловий менеджер / CMD',
        minigames: 'Мини-игры',
        snapshots: 'Snapshots & Diff',
        ioc_rules: 'IOC / Правила',
        safemode: 'Safe Mode / Профиль',
        timeline: 'Timeline событий',
        hash_history: 'История хешей',
        process_graph: 'Дерево процессов',
        quarantine: 'Карантин (Staging)',
        audit_log: 'Аудит сессии',
      },
      cols: {
        protocol: 'Протокол',
        process: 'Процесс',
        ipPort: 'IP:Порт',
        status: 'Статус',
        domainCountry: 'Домен / Страна',
        risks: 'Риски',
      },
    },
    scanner: {
      headerBanner: '--- ПЕРВЫЙ ПРОХОД: ДИАГНОСТИКА И АНАЛИЗ УГРОЗ ---',
      firstPass: 'Первый проход',
      alerts: 'Тревог',
      warnings: 'Предупреждений',
      fixed: 'Исправлено',
      runBtn: 'Запустить 21/21',
      runningBtn: 'Сканирование...',
      fixAllBtn: 'Исправить всё',
      fixingBtn: 'Исправление...',
      exportTxt: 'Отчёт .txt',
      exportJson: 'Отчёт .json',
      showAllTitle: 'Показать все шаги',
      checkingLine: 'Выполняется проверка...',
      fixingLine: 'Применение безопасных исправлений...',
      allFixedBanner:
        'Все программные проблемы исправлены автоматически. Резервная копия BCD сохранена.',
      firmwareNote: 'Secure Boot / TPM необходимо включать вручную в настройках BIOS/UEFI.',
      confirmTitle: 'Автоисправление всех найденных угроз',
      confirmMessage:
        'NetWatch v4 создаст резервную копию BCD, удалит IFEO Debugger для taskmgr.exe / regedit.exe, отключит testsigning, восстановит bootmgfw.efi через bcdboot и проверит sethc/utilman через SFC. Продолжить?',
      confirmAction: 'Исправить всё',
      steps: [
        { step: 1, title: 'Проверка прав администратора', status: 'OK', detail: 'Повышенные права' },
        { step: 2, title: 'Сбор сведений об ОС Windows', status: 'OK', detail: 'Windows 10 Pro 22H2 · Build 19045 · x64' },
        { step: 3, title: 'Поиск установленных копий Windows', status: 'OK', detail: 'Найдено 1: C:\\Windows [VALID]' },
        { step: 4, title: 'Определение типа прошивки (UEFI / BIOS)', status: 'OK', detail: 'UEFI' },
        {
          step: 5,
          title: 'Проверка состояния Secure Boot',
          status: 'DISABLED',
          detail: 'DISABLED',
          fixedStatus: 'DISABLED',
          fixedDetail: 'Включите вручную в BIOS/UEFI (аппаратный параметр)',
        },
        {
          step: 6,
          title: 'Проверка модуля безопасности TPM',
          status: 'WARN',
          detail: 'Not Detected or Disabled in Firmware',
          fixedStatus: 'WARN',
          fixedDetail: 'Необходимо включить fTPM/PTT в настройках BIOS/UEFI',
        },
        { step: 7, title: 'Проверка управления групповыми политиками (GPO)', status: 'OK', detail: 'Рабочая группа (Локальный ПК)' },
        {
          step: 8,
          title: 'Сканирование хранилища загрузки BCD',
          status: 'SKIPPED',
          detail: 'Требуются права администратора (демо)',
          fixedStatus: 'OK',
          fixedDetail: 'Создан бэкап bcd_backup.bcd и проверены записи',
          fixAction: 'bcdedit /export C:\\NetWatchV4\\Backups\\bcd_backup.bcd',
        },
        { step: 9, title: 'Проверка целостности Winlogon (Userinit, Shell, VMApplet)', status: 'OK', detail: 'explorer.exe · userinit.exe' },
        { step: 10, title: 'Сканирование расширений Проводника Explorer', status: 'OK', detail: 'Проверено: 26' },
        { step: 11, title: 'Сканирование автозагрузки в Реестре (HKCU/HKLM 32/64)', status: 'OK', detail: 'Обнаружено 14 записей' },
        { step: 12, title: 'Сканирование системных папок Автозагрузки', status: 'OK', detail: 'User & Common Startup' },
        { step: 13, title: 'Сканирование системных служб Windows', status: 'OK', detail: 'Проверено 218 служб' },
        { step: 14, title: 'Сканирование системных драйверов ядра', status: 'OK', detail: 'Все системные драйверы подписаны' },
        { step: 15, title: 'Сканирование задач Планировщика (все каталоги)', status: 'OK', detail: 'Проверено 64 задачи' },
        { step: 16, title: 'Сканирование объектов WMI (root\\subscription)', status: 'OK', detail: 'Подозрительных потребителей не найдено' },
        { step: 17, title: 'Сканирование механизмов AppInit_DLLs', status: 'OK', detail: 'LoadAppInit_DLLs = 0' },
        {
          step: 18,
          title: 'Сканирование перехватчиков IFEO Debugger',
          status: 'ALERT',
          detail: 'Найдено 2 подозрительные записи (taskmgr.exe, regedit.exe)',
          fixedStatus: 'OK',
          fixedDetail: 'Удалены Debugger-перехватчики для taskmgr.exe и regedit.exe',
          fixAction: 'reg delete HKLM\\...\\IFEO\\taskmgr.exe /v Debugger /f',
        },
        { step: 19, title: 'Сканирование Setup CmdLine, BootExecute и других векторов', status: 'OK', detail: 'autocheck autochk *' },
        { step: 20, title: 'Проверка целостности sethc.exe / utilman.exe / LogonUI.exe', status: 'OK', detail: 'Подписи Microsoft проверены' },
        {
          step: 21,
          title: 'Аудит EFI-загрузчиков и BCD TestSigning',
          status: 'ALERT',
          detail: 'testsigning = Yes · bootmgfw.efi без подписи',
          fixedStatus: 'OK',
          fixedDetail: 'testsigning = No · bootmgfw.efi восстановлен через bcdboot',
          fixAction: 'bcdedit /set {current} testsigning off && bcdboot C:\\Windows /f ALL',
        },
      ],
    },
    palette: {
      placeholder: 'Быстрый переход к модулю, языку или действию...',
      empty: 'Ничего не найдено.',
      hintNavigate: 'навигация',
      hintSelect: 'открыть',
      hintClose: 'закрыть',
      groupViews: 'Разделы',
      groupModules: 'Модули (16)',
      groupActions: 'Быстрые действия',
      toggleTheme: 'Переключить тему (светлая / тёмная)',
      switchTo: 'Язык',
      openScanner: 'Запустить сканер 21/21',
      downloadSolution: 'Скачать NetWatch-v4.zip',
    },
    workbench: {
      cancel: 'Отмена',
      exportCaseBtn: 'Экспорт кейса',
      caseModalTitle: 'Экспорт кейса инцидента',
      caseTagsLabel: 'Теги (через запятую)',
      caseNotesLabel: 'Заметки аналитика',
      caseNotesPlaceholder: 'Опишите контекст, цепочку запуска или следующий шаг...',
      safeModeLabel: 'Safe Mode',
      safeModeOn: 'Включён',
      safeModeOff: 'Выключен',
      safeModeBlockedBanner: 'Safe Mode активен: Kill, правки реестра, EFI/WinRE и Auto-Fix заблокированы.',
      safeModeUnlockTitle: 'Отключить Safe Mode?',
      safeModeUnlockMsg: 'После разблокировки снова станут доступны Kill процессов, правка реестра, операции EFI/WinRE и «Исправить всё» в сканере 21/21.',
      safeModeUnlockBtn: 'Разблокировать',
      safeModeCardTitle: 'Режим Safe Mode (только чтение)',
      safeModeCardDesc: 'Блокирует все потенциально опасные операции (Kill, удаление файлов, EFI/WinRE, правку реестра, Auto-Fix) до явного подтверждения пользователя.',
      profileTitle: 'Профиль настроек и Allowlist',
      profileDesc: 'Экспортируйте или восстановите язык, состояние Safe Mode, фильтры сети, Allowlist процессов и локальные IOC-правила в формате JSON.',
      exportProfile: 'Экспорт профиля .json',
      importProfile: 'Импорт профиля .json',
      snapSaveBefore: 'Сохранить ДО',
      snapSaveAfter: 'Сохранить ПОСЛЕ',
      snapSimChange: 'Симулировать изменение',
      snapExport: 'Экспорт .json',
      snapImport: 'Импорт .json',
      snapDelete: 'Очистить',
      snapFilterAll: 'Все',
      snapFilterNew: 'Только новое',
      snapFilterChanged: 'Изменённое',
      snapBefore: 'ДО',
      snapAfter: 'ПОСЛЕ',
      snapColStatus: 'Статус',
      snapColCategory: 'Тип',
      snapColName: 'Объект',
      snapColBefore: 'Значение ДО',
      snapColAfter: 'Значение ПОСЛЕ',
      snapEmpty: 'Нет отличий для выбранного фильтра.',
      iocTitle: 'Локальные правила IOC (домены, IP, пути, SHA-256)',
      iocPatternPlaceholder: 'Шаблон: домен, IP, путь или хеш...',
      iocNotePlaceholder: 'Краткое описание риска...',
      iocAddBtn: 'Добавить',
      iocExport: 'Экспорт .json',
      iocImport: 'Импорт .json',
      iocDelete: 'Удалить',
      iocHitPrefix: 'IOC',
    },
    diag: {
      copySha: 'Копировать SHA-256',
      copied: 'Скопировано',
      adsTitle: 'NTFS Alternate Data Streams (ADS)',
      adsEmpty: 'Скрытых потоков NTFS не найдено.',
      adsInspectHint: 'Выберите поток для просмотра содержимого.',
      adsDeleteBtn: 'Удалить поток',
      adsConfirmTitle: 'Удалить поток NTFS ADS',
      adsConfirmMsg: 'Безвозвратно удалить скрытый поток данных?',
      hostsTabAudit: 'Аудит hosts',
      hostsTabDns: 'DNS-кэш',
      hostsBackupBtn: 'Создать бэкап',
      hostsSaveBtn: 'Сохранить с бэкапом',
      hostsBackupsTitle: 'Резервные копии hosts',
      hostsRestoreBtn: 'Восстановить',
      hostsStd: 'Стандартный',
      hostsCustom: 'Нестандартный',
      hostsSuspicious: 'Подозрительный',
      hostsSaveConfirmTitle: 'Изменить файл hosts',
      hostsSaveConfirmMsg: 'Перед сохранением автоматически создастся резервная копия текущего hosts. Продолжить?',
      hostsBackupDone: 'Бэкап создан',
      dnsSearchPlaceholder: 'Поиск домена или IP...',
      dnsFlushBtn: 'Обновить / Flush DNS',
      dnsColDomain: 'Домен',
      dnsColIp: 'IP-адрес',
      dnsColType: 'Тип',
      dnsColTtl: 'TTL',
      dnsColSource: 'Источник',
      dnsColStatus: 'Статус',
      suspiciousOnly: 'Подозрительные',
      unsignedTag: 'Без подписи',
      tempAppDataTag: 'Temp / AppData',
      signedTag: 'Подписано',
      hashTitle: 'Локальный кэш хешей (SQLite / JSON, без внешних API)',
      hashEmpty: 'Нет сохранённых хешей по фильтру.',
      hashExport: 'Экспорт .json',
      hashImport: 'Импорт .json',
      hashClear: 'Очистить',
      hashClearConfirmTitle: 'Очистить историю хешей?',
      hashClearConfirmMsg: 'Все локально сохранённые SHA-256 записи и вердикты будут удалены.',
      hashSearchPlaceholder: 'Поиск: файл, путь, SHA-256, тег...',
      hashAllVerdicts: 'Все вердикты',
      hashColFile: 'Файл / Путь',
      hashColSha: 'SHA-256',
      hashColVerdict: 'Вердикт',
      hashColTag: 'Тег',
      hashColSource: 'Модуль',
      hashColDate: 'Дата (UTC)',
      timelineTitle: 'Единая лента событий (Процесс → Сеть → Реестр / Файл)',
      timelineSearchPlaceholder: 'Поиск: процесс, действие, цель, путь...',
      timelinePidPlaceholder: 'PID...',
      timelineExport: 'Экспорт .json',
      timelineCatAll: 'Все',
      timelineCatProcess: 'Процесс',
      timelineCatNetwork: 'Сеть',
      timelineCatRegistry: 'Реестр',
      timelineCatFile: 'Файл',
      timelineColTime: 'Время',
      timelineColPid: 'PID',
      timelineColProcess: 'Процесс',
      timelineColCat: 'Тип',
      timelineColAction: 'Событие',
      timelineColTarget: 'Цель / Детали',
      timelineEmpty: 'Событий по выбранному фильтру нет.',
    },
    uiPolish: {
      densityCompact: 'Compact',
      densityComfortable: 'Comfortable',
      accentCyber: 'Cyber Slate',
      accentAmber: 'Amber Triage',
      accentIce: 'Ice Telemetry',
      colActivity: 'Активность',
      colSign: 'Подпись',
      signedShort: 'Signed',
      unsignedShort: 'Unsigned',
      presetAll: 'Все',
      presetUnsigned: 'Только Unsigned',
      presetTempAppData: 'Temp / AppData',
      presetExternal: 'Внешние IP',
      presetNewSinceSnap: 'Новые с момента снимка',
      presetBookmarked: 'Закреплённые',
      bookmarkAdd: 'Закрепить',
      bookmarkSaved: 'Закреплено',
      bookmarkTagsPlaceholder: 'Теги сессии (через запятую)...',
      bookmarkNotePlaceholder: 'Краткая заметка для кейса...',
      bookmarkSectionTitle: 'Закладка и заметка сессии',
      inspectorOpen: 'Инспектор',
      inspectorClose: 'Свернуть',
    },
    v5: {
      privacyMask: 'Privacy Mask',
      privacyMaskOn: 'Маска ON',
      heatmapLabel: 'Риски:',
      heatmapClear: 'Сбросить',
      columnsBtn: 'Колонки',
      presetSoc: 'SOC',
      presetTriage: 'Quick Triage',
      presetMinimal: 'Minimal',
      graphTitle: 'Дерево запусков (Parent → Child Graph)',
      graphHint: 'Нажмите на узел, чтобы отправить в Quarantine Staging или изучить цепочку.',
      graphStageBtn: 'В карантин',
      sandboxTitle: 'Rule Sandbox / Dry-Run (проверка до сохранения)',
      sandboxTestBtn: 'Тестировать',
      sandboxApplyBtn: 'Добавить в активные',
      sandboxNoMatches: 'Совпадений на текущем снимке и логах нет.',
      sandboxMatchedLabel: 'Сработало бы на:',
      quarantineTitle: 'Quarantine Staging List (без мгновенного удаления)',
      quarantineEmpty: 'Очередь проверки пуста.',
      quarantineExportJson: 'Экспорт .json',
      quarantineExportMd: 'Экспорт .md',
      quarantineRemoveBtn: 'Убрать',
      quarantineAddBtn: 'Добавить',
      quarantineLabelPlaceholder: 'Имя (напр. helper.exe)',
      quarantineTargetPlaceholder: 'Путь к файлу или ключ реестра...',
      quarantineReasonPlaceholder: 'Причина пометки...',
      quarantineStageFromDrawer: 'В Quarantine Staging',
      auditTitle: 'Session Replay / Аудит действий оператора',
      auditEmpty: 'Действий оператора по фильтру нет.',
      auditCopyCase: 'Копировать для кейса',
      auditCopied: 'Скопировано',
      auditExport: 'Экспорт .json',
      auditSearchPlaceholder: 'Поиск действия или детали...',
      auditAllTypes: 'Все типы',
    },
  },
  en: {
    langName: 'ENG',
    nav: {
      architecture: 'Architecture',
      code: 'C# Code',
      preview: 'UI Preview',
      downloadZip: 'Download .zip',
      archiving: 'Archiving...',
      lightTheme: 'Light theme',
      darkTheme: 'Dark theme',
      quickJump: 'Commands',
      footerMeta: 'NetWatch v4 · C# (.NET 8, WPF, CommunityToolkit.Mvvm, Microsoft.Data.Sqlite)',
    },
    arch: {
      eyebrow: 'C# (.NET 8) · WPF · CommunityToolkit.Mvvm · Windows 10/11 x64',
      title: 'NetWatch v4 Architecture & Source Code',
      subtitle:
        'Full Visual Studio Solution (NetWatch.sln) with a working Stage 1 network monitor (TCP/UDP via iphlpapi.dll, TTL cache, GeoIP, Authenticode, Allowlist, SHA-256, SQLite), 16 Windows recovery modules, WinRE support, and GitHub Actions .exe builds.',
      downloadBtn: 'Download NetWatch.sln (.zip)',
      openPreviewBtn: 'Open UI Preview',
      statFiles: 'Solution Files',
      statCs: 'C# Files (.cs)',
      statXaml: 'WPF Views (.xaml)',
      statModules: 'v4 Modules',
      sketchesTitle: 'Original Project Sketches',
      sketchesHint: 'Click to enlarge',
      pipelineTitle: 'Data Processing Pipeline (Stage 1)',
      pipelineHint: 'Select a stage to inspect its contract and Windows API calls',
      modulesTitle: 'NetWatch v4 Modules',
      modulesHint: 'Grouped by monitoring, recovery, system, and tools',
      nugetTitle: 'NuGet Dependencies',
      safetyTitle: 'Safety & Resilience Standards',
      readmeHint: 'See setup guide',
    },
    preview: {
      simNotice:
        'Interactive WPF window preview · Demo data (browsers cannot call iphlpapi.dll, registry, or Windows processes directly)',
      resetDemo: 'Reset demo',
      searchPlaceholder: 'Search: process, PID, IP, domain...',
      hideLocal: 'Hide local',
      onlySuspicious: 'Suspicious only',
      udp: 'UDP',
      pause: 'Pause',
      resume: 'Resume',
      emptyTable: 'No connections match the current filters.',
      details: 'Details',
      selectRowHint: 'Select a row from the table on the left.',
      processAndParent: 'Process & Parent',
      path: 'Path',
      signature: 'Signature',
      country: 'Country',
      shaNotComputed: 'Not computed — click SHA-256',
      folder: 'Folder',
      removeAllow: 'Remove',
      logTitle: 'Event Log (SQLite netwatch.db)',
      records: 'Entries',
      riskNormal: 'OK',
      groups: {
        monitoring: 'Monitoring',
        recovery: 'Recovery',
        system: 'System',
        tools: 'Tools',
      },
      tabs: {
        network: 'Network',
        process_hacker: 'Інспектор процесів',
        httplog: 'HTTP Log',
        scanner21: 'Scanner 21/21',
        winre: 'WinRE / RecoveryKit',
        efi_audit: 'EFI / Bootloaders',
        thelper_dm: 'T-Helper / DMHelper',
        winre_ci: 'WinRE / Build EXE',
        simple_unlocker: 'Політики системи',
        autorun: 'Автозапуск і служби',
        uninstall: 'Uninstall & Monitor',
        nhelper: 'NHelper',
        unlocker: 'Unlocker',
        cleaner: 'Cleaner',
        explorer: 'Файловий менеджер / CMD',
        minigames: 'Mini-Games',
        snapshots: 'Snapshots & Diff',
        ioc_rules: 'IOC / Rules',
        safemode: 'Safe Mode / Profile',
        timeline: 'Event Timeline',
        hash_history: 'Hash History',
        process_graph: 'Process Graph',
        quarantine: 'Quarantine Staging',
        audit_log: 'Session Audit',
      },
      cols: {
        protocol: 'Protocol',
        process: 'Process',
        ipPort: 'IP:Port',
        status: 'State',
        domainCountry: 'Domain / Country',
        risks: 'Risks',
      },
    },
    scanner: {
      headerBanner: '--- FIRST PASS: DIAGNOSTICS & THREAT ANALYSIS ---',
      firstPass: 'First pass',
      alerts: 'Alerts',
      warnings: 'Warnings',
      fixed: 'Fixed',
      runBtn: 'Run 21/21',
      runningBtn: 'Scanning...',
      fixAllBtn: 'Fix all',
      fixingBtn: 'Fixing...',
      exportTxt: 'Report .txt',
      exportJson: 'Report .json',
      showAllTitle: 'Show all steps',
      checkingLine: 'Running checks...',
      fixingLine: 'Applying safe repairs...',
      allFixedBanner: 'All software issues were repaired automatically. BCD backup saved.',
      firmwareNote: 'Secure Boot / TPM must be toggled manually inside BIOS/UEFI firmware.',
      confirmTitle: 'Auto-fix all detected threats',
      confirmMessage:
        'NetWatch v4 will export a BCD backup, remove IFEO Debugger hijacks for taskmgr.exe / regedit.exe, turn off testsigning, rebuild bootmgfw.efi via bcdboot, and verify sethc/utilman via SFC. Continue?',
      confirmAction: 'Fix all',
      steps: [
        { step: 1, title: 'Administrator privileges check', status: 'OK', detail: 'Elevated rights' },
        { step: 2, title: 'Windows OS version info', status: 'OK', detail: 'Windows 10 Pro 22H2 · Build 19045 · x64' },
        { step: 3, title: 'Discover installed Windows copies', status: 'OK', detail: 'Found 1: C:\\Windows [VALID]' },
        { step: 4, title: 'Firmware type detection (UEFI / BIOS)', status: 'OK', detail: 'UEFI' },
        {
          step: 5,
          title: 'Secure Boot status check',
          status: 'DISABLED',
          detail: 'DISABLED',
          fixedStatus: 'DISABLED',
          fixedDetail: 'Enable manually in BIOS/UEFI firmware settings',
        },
        {
          step: 6,
          title: 'TPM security module check',
          status: 'WARN',
          detail: 'Not Detected or Disabled in Firmware',
          fixedStatus: 'WARN',
          fixedDetail: 'Enable fTPM/PTT manually in BIOS/UEFI firmware',
        },
        { step: 7, title: 'Group Policy (GPO) management check', status: 'OK', detail: 'Workgroup (Local PC)' },
        {
          step: 8,
          title: 'BCD boot store scan',
          status: 'SKIPPED',
          detail: 'Administrator rights required (demo)',
          fixedStatus: 'OK',
          fixedDetail: 'Exported bcd_backup.bcd and validated entries',
          fixAction: 'bcdedit /export C:\\NetWatchV4\\Backups\\bcd_backup.bcd',
        },
        { step: 9, title: 'Winlogon integrity check (Userinit, Shell, VMApplet)', status: 'OK', detail: 'explorer.exe · userinit.exe' },
        { step: 10, title: 'Explorer shell extensions scan', status: 'OK', detail: 'Checked: 26' },
        { step: 11, title: 'Registry Run keys scan (HKCU/HKLM 32/64)', status: 'OK', detail: 'Found 14 entries' },
        { step: 12, title: 'System Startup folders scan', status: 'OK', detail: 'User & Common Startup' },
        { step: 13, title: 'Windows system services scan', status: 'OK', detail: 'Checked 218 services' },
        { step: 14, title: 'Kernel drivers scan', status: 'OK', detail: 'All system drivers signed' },
        { step: 15, title: 'Task Scheduler scan (all folders)', status: 'OK', detail: 'Checked 64 tasks' },
        { step: 16, title: 'WMI persistence scan (root\\subscription)', status: 'OK', detail: 'No suspicious consumers found' },
        { step: 17, title: 'AppInit_DLLs mechanism scan', status: 'OK', detail: 'LoadAppInit_DLLs = 0' },
        {
          step: 18,
          title: 'IFEO Debugger hijacks scan',
          status: 'ALERT',
          detail: 'Found 2 suspicious entries (taskmgr.exe, regedit.exe)',
          fixedStatus: 'OK',
          fixedDetail: 'Removed Debugger hijacks for taskmgr.exe and regedit.exe',
          fixAction: 'reg delete HKLM\\...\\IFEO\\taskmgr.exe /v Debugger /f',
        },
        { step: 19, title: 'Setup CmdLine, BootExecute & other vectors', status: 'OK', detail: 'autocheck autochk *' },
        { step: 20, title: 'sethc.exe / utilman.exe / LogonUI.exe integrity check', status: 'OK', detail: 'Microsoft signatures verified' },
        {
          step: 21,
          title: 'EFI bootloaders & BCD TestSigning audit',
          status: 'ALERT',
          detail: 'testsigning = Yes · unsigned bootmgfw.efi',
          fixedStatus: 'OK',
          fixedDetail: 'testsigning = No · bootmgfw.efi restored via bcdboot',
          fixAction: 'bcdedit /set {current} testsigning off && bcdboot C:\\Windows /f ALL',
        },
      ],
    },
    palette: {
      placeholder: 'Jump to a module, switch language, or run an action...',
      empty: 'No matching commands.',
      hintNavigate: 'navigate',
      hintSelect: 'select',
      hintClose: 'close',
      groupViews: 'Views',
      groupModules: 'Modules (16)',
      groupActions: 'Quick Actions',
      toggleTheme: 'Toggle theme (light / dark)',
      switchTo: 'Language',
      openScanner: 'Open 21/21 Scanner',
      downloadSolution: 'Download NetWatch-v4.zip',
    },
    workbench: {
      cancel: 'Cancel',
      exportCaseBtn: 'Export case',
      caseModalTitle: 'Incident Triage Export',
      caseTagsLabel: 'Tags (comma-separated)',
      caseNotesLabel: 'Analyst notes',
      caseNotesPlaceholder: 'Document context, suspicious parent chain, or next action...',
      safeModeLabel: 'Safe Mode',
      safeModeOn: 'On',
      safeModeOff: 'Off',
      safeModeBlockedBanner: 'Safe Mode is active: Kill, registry edits, EFI/WinRE, and Auto-Fix are locked.',
      safeModeUnlockTitle: 'Unlock Safe Mode?',
      safeModeUnlockMsg: 'Unlocking re-enables Kill actions, registry edits, EFI/WinRE changes, and Fix All in the 21/21 scanner.',
      safeModeUnlockBtn: 'Unlock',
      safeModeCardTitle: 'Safe Mode (read-only lock)',
      safeModeCardDesc: 'Blocks destructive operations (Kill, file deletion, EFI/WinRE changes, registry edits, Auto-Fix) until explicitly unlocked.',
      profileTitle: 'Settings & Allowlist Profile',
      profileDesc: 'Export or import language, Safe Mode state, network filters, process Allowlist, and local IOC rules as JSON.',
      exportProfile: 'Export profile .json',
      importProfile: 'Import profile .json',
      snapSaveBefore: 'Save Before',
      snapSaveAfter: 'Save After',
      snapSimChange: 'Simulate change',
      snapExport: 'Export .json',
      snapImport: 'Import .json',
      snapDelete: 'Clear',
      snapFilterAll: 'All',
      snapFilterNew: 'New only',
      snapFilterChanged: 'Changed',
      snapBefore: 'BEFORE',
      snapAfter: 'AFTER',
      snapColStatus: 'Status',
      snapColCategory: 'Type',
      snapColName: 'Object',
      snapColBefore: 'Before value',
      snapColAfter: 'After value',
      snapEmpty: 'No differences match the selected filter.',
      iocTitle: 'Local IOC Rules (domains, IPs, paths, SHA-256)',
      iocPatternPlaceholder: 'Pattern: domain, IP, path, or hash...',
      iocNotePlaceholder: 'Short risk description...',
      iocAddBtn: 'Add',
      iocExport: 'Export .json',
      iocImport: 'Import .json',
      iocDelete: 'Delete',
      iocHitPrefix: 'IOC',
    },
    diag: {
      copySha: 'Copy SHA-256',
      copied: 'Copied',
      adsTitle: 'NTFS Alternate Data Streams (ADS)',
      adsEmpty: 'No hidden NTFS streams found.',
      adsInspectHint: 'Select a stream to inspect its content.',
      adsDeleteBtn: 'Delete stream',
      adsConfirmTitle: 'Delete NTFS ADS stream',
      adsConfirmMsg: 'Permanently delete this alternate data stream?',
      hostsTabAudit: 'hosts Audit',
      hostsTabDns: 'DNS Cache',
      hostsBackupBtn: 'Create backup',
      hostsSaveBtn: 'Save with backup',
      hostsBackupsTitle: 'hosts Backups',
      hostsRestoreBtn: 'Restore',
      hostsStd: 'Standard',
      hostsCustom: 'Custom',
      hostsSuspicious: 'Suspicious',
      hostsSaveConfirmTitle: 'Modify hosts file',
      hostsSaveConfirmMsg: 'An automatic backup of the current hosts file will be created before saving. Continue?',
      hostsBackupDone: 'Backup created',
      dnsSearchPlaceholder: 'Search domain or IP...',
      dnsFlushBtn: 'Refresh / Flush DNS',
      dnsColDomain: 'Domain',
      dnsColIp: 'IP Address',
      dnsColType: 'Type',
      dnsColTtl: 'TTL',
      dnsColSource: 'Source',
      dnsColStatus: 'Status',
      suspiciousOnly: 'Suspicious',
      unsignedTag: 'Unsigned',
      tempAppDataTag: 'Temp / AppData',
      signedTag: 'Signed',
      hashTitle: 'Local Hash Cache (SQLite / JSON, no external APIs)',
      hashEmpty: 'No cached hashes match the current filter.',
      hashExport: 'Export .json',
      hashImport: 'Import .json',
      hashClear: 'Clear',
      hashClearConfirmTitle: 'Clear hash history?',
      hashClearConfirmMsg: 'All locally cached SHA-256 entries and verdicts will be removed.',
      hashSearchPlaceholder: 'Search: file, path, SHA-256, tag...',
      hashAllVerdicts: 'All verdicts',
      hashColFile: 'File / Path',
      hashColSha: 'SHA-256',
      hashColVerdict: 'Verdict',
      hashColTag: 'Tag',
      hashColSource: 'Module',
      hashColDate: 'Date (UTC)',
      timelineTitle: 'Unified Event Timeline (Process → Network → Registry / File)',
      timelineSearchPlaceholder: 'Search: process, action, target, path...',
      timelinePidPlaceholder: 'PID...',
      timelineExport: 'Export .json',
      timelineCatAll: 'All',
      timelineCatProcess: 'Process',
      timelineCatNetwork: 'Network',
      timelineCatRegistry: 'Registry',
      timelineCatFile: 'File',
      timelineColTime: 'Time',
      timelineColPid: 'PID',
      timelineColProcess: 'Process',
      timelineColCat: 'Type',
      timelineColAction: 'Action',
      timelineColTarget: 'Target / Details',
      timelineEmpty: 'No events match the current filter.',
    },
    uiPolish: {
      densityCompact: 'Compact',
      densityComfortable: 'Comfortable',
      accentCyber: 'Cyber Slate',
      accentAmber: 'Amber Triage',
      accentIce: 'Ice Telemetry',
      colActivity: 'Activity',
      colSign: 'Sign',
      signedShort: 'Signed',
      unsignedShort: 'Unsigned',
      presetAll: 'All',
      presetUnsigned: 'Unsigned only',
      presetTempAppData: 'Temp / AppData',
      presetExternal: 'External IPs',
      presetNewSinceSnap: 'New since snapshot',
      presetBookmarked: 'Starred',
      bookmarkAdd: 'Star',
      bookmarkSaved: 'Starred',
      bookmarkTagsPlaceholder: 'Session tags (comma-separated)...',
      bookmarkNotePlaceholder: 'Short note for case export...',
      bookmarkSectionTitle: 'Session Bookmark & Note',
      inspectorOpen: 'Inspector',
      inspectorClose: 'Close',
    },
    v5: {
      privacyMask: 'Privacy Mask',
      privacyMaskOn: 'Mask ON',
      heatmapLabel: 'Risk:',
      heatmapClear: 'Clear',
      columnsBtn: 'Columns',
      presetSoc: 'SOC',
      presetTriage: 'Quick Triage',
      presetMinimal: 'Minimal',
      graphTitle: 'Process Launch Tree (Parent → Child Graph)',
      graphHint: 'Inspect parent chains or stage suspicious nodes into Quarantine Staging.',
      graphStageBtn: 'Stage',
      sandboxTitle: 'Rule Sandbox / Dry-Run (test before saving)',
      sandboxTestBtn: 'Dry-run',
      sandboxApplyBtn: 'Add to active',
      sandboxNoMatches: 'No hits on current connections or logs.',
      sandboxMatchedLabel: 'Would match:',
      quarantineTitle: 'Quarantine Staging List (non-destructive review queue)',
      quarantineEmpty: 'Staging queue is empty.',
      quarantineExportJson: 'Export .json',
      quarantineExportMd: 'Export .md',
      quarantineRemoveBtn: 'Remove',
      quarantineAddBtn: 'Add',
      quarantineLabelPlaceholder: 'Label (e.g. helper.exe)',
      quarantineTargetPlaceholder: 'File path or registry key...',
      quarantineReasonPlaceholder: 'Reason for review...',
      quarantineStageFromDrawer: 'Add to Quarantine Staging',
      auditTitle: 'Session Replay / Operator Audit Log',
      auditEmpty: 'No operator actions match the current filter.',
      auditCopyCase: 'Copy for case',
      auditCopied: 'Copied',
      auditExport: 'Export .json',
      auditSearchPlaceholder: 'Search action or detail...',
      auditAllTypes: 'All types',
    },
  },
};

interface LocaleContextValue {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  t: Translations;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem('netwatch_lang');
      if (saved === 'uk' || saved === 'ru' || saved === 'en') return saved;
    } catch {
      // ignore storage access errors
    }
    return 'uk';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem('netwatch_lang', lang);
    } catch {
      // ignore storage access errors
    }
  }, [lang]);

  return (
    <LocaleContext.Provider value={{ lang, setLang: setLangState, t: TRANSLATIONS[lang] }}>
      {children}
    </LocaleContext.Provider>
  );
};

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}

export const LanguageSwitcher: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { lang, setLang } = useLocale();
  const options: Array<{ id: AppLanguage; label: string }> = [
    { id: 'uk', label: 'УКР' },
    { id: 'ru', label: 'РУС' },
    { id: 'en', label: 'ENG' },
  ];

  return (
    <div
      className={`inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-900 p-0.5 ${
        compact ? 'text-[10.5px]' : 'text-[11px]'
      }`}
      role="group"
      aria-label="Language"
    >
      {options.map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLang(opt.id)}
            className={`px-2 py-0.5 rounded font-medium transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
