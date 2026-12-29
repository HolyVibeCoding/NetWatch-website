import JSZip from 'jszip';
import { csharpAppFiles } from './csharpAppFiles';
import { csharpCoreFiles } from './csharpCoreFiles';
import { csharpExtendedServices } from './csharpExtendedServices';
import { csharpFullSuiteFiles } from './csharpFullSuiteFiles';
import { csharpSystemAuditFiles } from './csharpSystemAuditFiles';
import { csharpWinReAndCiFiles } from './csharpWinReAndCiFiles';
import { csharpWorkbenchV4Files } from './csharpWorkbenchV4Files';
import { csharpDiagnosticsV45Files } from './csharpDiagnosticsV45Files';
import { moduleStage23Files } from './moduleStage23Files';
import { csharpServicesFiles } from './csharpServicesFiles';
import {
  ModuleRoadmapItem,
  NugetPackageInfo,
  PipelineStageInfo,
  SolutionFile,
} from './projectTypes';

export const allSolutionFiles: SolutionFile[] = [
  ...csharpCoreFiles,
  ...csharpServicesFiles,
  ...moduleStage23Files,
  ...csharpExtendedServices,
  ...csharpFullSuiteFiles,
  ...csharpSystemAuditFiles,
  ...csharpWinReAndCiFiles,
  ...csharpWorkbenchV4Files,
  ...csharpDiagnosticsV45Files,
  ...csharpAppFiles,
];

export const pipelineStages: PipelineStageInfo[] = [
  {
    id: 'collector',
    title: '01. Collector',
    component: 'NetworkCollectorService + IpHlpApiNative',
    stage: 'Stage 1',
    summary:
      'Читає активні TCP (IPv4/IPv6) та UDP (IPv4) сокети через Windows API без запуску сторонніх утиліт і будує карту Parent PID.',
    responsibilities: [
      'Виклики GetExtendedTcpTable і GetExtendedUdpTable з iphlpapi.dll',
      'Отримання Parent PID через CreateToolhelp32Snapshot',
      'Зчитування ProcessName та MainModule.FileName у try/catch (Win32Exception, UnauthorizedAccess)',
    ],
    keyApis: ['iphlpapi.dll', 'kernel32.dll', 'System.Diagnostics.Process'],
  },
  {
    id: 'enricher',
    title: '02. Filter & Enricher',
    component: 'FilterEnricherService',
    stage: 'Stage 1',
    summary:
      'Відсіює локальний трафік, кешує результати з TTL і підтримує опційну локальну офлайн-базу GeoLite2 без зовнішніх запитів.',
    responsibilities: [
      'Фільтрація 127.0.0.0/8, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, ::1',
      'ConcurrentDictionary кеш (TTL 30 хв)',
      'Reverse DNS з тайм-аутом та опційний локальний файл GeoLite2-Country.mmdb (ліцензується окремо)',
      'Перевірка цифрового підпису .exe (X509Certificate + кеш на 2 год)',
    ],
    keyApis: ['MaxMind.GeoIP2 (offline)', 'X509Certificate2'],
  },
  {
    id: 'analyzer',
    title: '03. Analyzer',
    component: 'ConnectionAnalyzer',
    stage: 'Stage 1',
    summary:
      'Порівнює поточні з’єднання з базовою лінією та Allowlist, формуючи текстові мітки ризиків для миттєвої перевірки.',
    responsibilities: [
      'Детекція нових з’єднань (NEW) відносно базового зрізу',
      'Перевірка запуску з Temp або AppData\\Roaming',
      'Виявлення рідкісних віддалених портів та непідписаних файлів',
      'Аналіз підозрілих ланцюжків Parent PID (наприклад, Word/Chrome → PowerShell)',
    ],
    keyApis: ['RiskFlags [Flags]', 'Allowlist matching'],
  },
  {
    id: 'storage',
    title: '04. Storage & UI',
    component: 'SqliteStorageService + NetworkViewModel',
    stage: 'Stage 1',
    summary:
      'Зберігає події, теги процесів та Allowlist у локальну базу SQLite і віддає дані у WPF DataGrid через MVVM.',
    responsibilities: [
      'Таблиці allowlist, process_tags, audit_events, connection_logs з індексами',
      'Стрімінговий експорт у CSV (UTF-8 BOM) та JSONL',
      'Пауза, живий пошук, SHA-256, Kill із модальним підтвердженням, Відкрити папку',
    ],
    keyApis: ['Microsoft.Data.Sqlite', 'CommunityToolkit.Mvvm', 'SHA256'],
  },
];

export const moduleRoadmap: ModuleRoadmapItem[] = [
  {
    id: 'network',
    index: '00',
    name: 'Мережа (TCP / UDP монітор)',
    stage: 'Stage 1',
    status: 'Готово (код Stage 1)',
    description:
      'Базова робоча вкладка: таблиця з’єднань у реальному часі, пошук, пауза, фільтр локальних IP, Allowlist, права панель деталей (SHA-256, Kill, Відкрити папку), експорт CSV/JSONL та журнал SQLite.',
    windowsApis: ['iphlpapi.dll', 'kernel32.dll (Toolhelp32)', 'SHA-256', 'X509Certificate'],
    risks: ['Потрібні права адміністратора для шляхів системних процесів'],
    entryFile: 'src/NetWatch.App/ViewModels/NetworkViewModel.cs',
  },
  {
    id: 'autorun',
    index: '01',
    name: 'Автозапуск та служби',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Повний менеджер автозапуску (Run, RunOnce, Winlogon, Планувальник, Служби, Драйвери, BHO, Shell Ext), індекс ризику 0–100, затримка запуску, карантин, вартовий змін та оптимізатор RAM (EmptyWorkingSet).',
    windowsApis: ['Microsoft.Win32.Registry', 'ServiceController', 'psapi.dll', 'schtasks.exe'],
    risks: ['Критичний вплив на завантаження Windows — обов’язковий бекап і діалог підтвердження'],
    entryFile: 'src/NetWatch.Core/Services/Modules/AnvirStartupGuardService.cs',
  },
  {
    id: 'unlocker',
    index: '02',
    name: 'Unlocker',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Визначення процесів, які блокують вибраний файл або папку через Windows Restart Manager API, із вибором: завершити процес або запланувати видалення після перезавантаження.',
    windowsApis: ['rstrtmgr.dll (RmGetList)', 'kernel32.dll (MoveFileEx)'],
    risks: ['Потрібне підтвердження перед Kill та права адміністратора для MoveFileEx'],
    entryFile: 'src/NetWatch.Core/Services/Modules/RestartManagerUnlockerService.cs',
  },
  {
    id: 'explorer',
    index: '03',
    name: 'Файловий менеджер / CMD & PowerShell',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Двопанельний файловий менеджер із вкладками, закладками, хешами MD5/SHA-1/SHA-256, NTFS ADS (Zone.Identifier), атрибутами, пакетним перейменуванням, Shredder (3 проходи) та запуском CMD / PowerShell Admin.',
    windowsApis: ['System.IO.Directory', 'MD5/SHA1/SHA256', 'NTFS ADS', 'Process.Start'],
    risks: ['Shredder безповоротно перезаписує файл — потрібне підтвердження'],
    entryFile: 'src/NetWatch.Core/Services/Modules/ExplorerPlusService.cs',
  },
  {
    id: 'uninstall',
    index: '04',
    name: 'Uninstall & Monitor (До / Після)',
    stage: 'Stage 3',
    status: 'Контракт і сервіс',
    description:
      'Реєстр встановлених програм (HKLM/HKCU Uninstall), пошук залишків і режим знімку стану файлів/реєстру до та після інсталяції.',
    windowsApis: ['Registry Uninstall keys', 'Directory.EnumerateFiles'],
    risks: ['Великий обсяг сканування — виконувати у фоновому Task з CancellationToken'],
    entryFile: 'src/NetWatch.Core/Services/Modules/InstallSnapshotService.cs',
  },
  {
    id: 'cleaner',
    index: '05',
    name: 'Cleaner',
    stage: 'Stage 3',
    status: 'Контракт і сервіс',
    description:
      'Сканування User Temp, Windows Temp, CrashDumps та системних логів із попереднім підрахунком розміру в МБ і підтримкою Allowlist виключень.',
    windowsApis: ['System.IO.FileInfo', 'Environment.SpecialFolder'],
    risks: ['Видалення невідворотне — обов’язковий попередній перегляд і Allowlist'],
    entryFile: 'src/NetWatch.Core/Services/Modules/CleanerService.cs',
  },
  {
    id: 'httplog',
    index: '06',
    name: 'HTTP-лог / фільтри хостів',
    stage: 'Stage 3',
    status: 'Заплановано',
    description:
      'Окремий табличний вигляд для фільтрації та аналізу HTTP/HTTPS-запитів за доменом, процесом, MIME-типом і статус-кодом (інтеграція з локальним проксі або імпорт HAR/ETW).',
    windowsApis: ['ETW / Microsoft.Diagnostics.Tracing', 'Local loopback proxy'],
    risks: ['HTTPS потребує окремої політики перегляду лише метаданих SNI/DNS або власного сертифіката'],
    entryFile: 'src/NetWatch.App/ViewModels/ModuleViewModels.cs',
  },
  {
    id: 'winre',
    index: '07',
    name: 'WinRE / Діагностика (RecoveryKit)',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      '4-кроковий помічник відновлення за зразком відео: опис проблеми → read-only перевірка (bcdedit, dir, dism, sfc) → явне підтвердження кожної команди користувачем → звіт.',
    windowsApis: ['bcdedit.exe', 'bcdboot.exe', 'dism.exe', 'sfc.exe'],
    risks: ['Кожна зміна завантажувача або системних файлів виконується лише після підтвердження'],
    entryFile: 'src/NetWatch.Core/Services/Modules/DiagnosticsAssistantService.cs',
  },
  {
    id: 'simple_unlocker',
    index: '08',
    name: 'Політики системи',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Зняття вірусних блокувань Windows: відновлення TaskMgr, Regedit, CMD, Winlogon Shell/Userinit, асоціацій .exe та перевірка IFEO-перехоплювачів.',
    windowsApis: ['Microsoft.Win32.Registry', 'Policies\\System'],
    risks: ['Потрібні права адміністратора для правок HKLM\\Winlogon'],
    entryFile: 'src/NetWatch.Core/Services/Modules/SimpleUnlockerService.cs',
  },
  {
    id: 'nhelper',
    index: '09',
    name: 'NHelper (ремонт мережі)',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Перегляд і скидання hosts-файлу, очищення DNS-кешу (ipconfig /flushdns), скидання Winsock, вбудований Ping та DNS-резолв.',
    windowsApis: ['drivers\\etc\\hosts', 'System.Net.NetworkInformation.Ping', 'netsh.exe'],
    risks: ['Скидання Winsock може потребувати перезавантаження системи'],
    entryFile: 'src/NetWatch.Core/Services/Modules/NetworkHelperService.cs',
  },
  {
    id: 'process_hacker',
    index: '10',
    name: 'Інспектор процесів',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Дерево процесів Parent → Child, інспекція завантажених DLL-модулів, пріоритет, безпечні Suspend/Resume (ntdll) та завершення дерева процесів.',
    windowsApis: ['ntdll.dll (NtSuspendProcess)', 'Process.Modules'],
    risks: ['Призупинення PID 0/4 заблоковано; небезпечні дії потребують підтвердження'],
    entryFile: 'src/NetWatch.Core/Services/Modules/ProcessInspectorService.cs',
  },
  {
    id: 'scanner21',
    index: '11',
    name: 'Сканер загроз (21/21 крок)',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Покроковий перший прохід діагностики: права, ОС, копії Windows, UEFI/BIOS, Secure Boot, TPM, GPO, BCD, Winlogon, Explorer, Run, служби, драйвери, Планувальник, WMI, AppInit_DLLs, IFEO, Setup CmdLine, sethc/utilman, EFI.',
    windowsApis: ['SecureBoot Registry', 'Get-Tpm', 'WMI root\\subscription', 'bcdedit.exe'],
    risks: ['Потрібні права адміністратора для BCD та розділу ESP'],
    entryFile: 'src/NetWatch.Core/Services/Modules/SystemThreatScannerService.cs',
  },
  {
    id: 'efi_audit',
    index: '12',
    name: 'EFI / Завантажувачі (HUnlocker)',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Аудит файлів UEFI ESP (bootmgfw.efi, bootmgr.efi, cdboot.efi, bootx64.efi, memtest.efi) та BCD-прапорців (TestSigning, nointegritychecks, LoadOptions) із бекапом BCD та відновленням.',
    windowsApis: ['bcdedit.exe', 'bcdboot.exe', 'X509Certificate'],
    risks: ['Зміна BCD без резервної копії може перервати завантаження Windows'],
    entryFile: 'src/NetWatch.Core/Services/Modules/BootloaderAuditService.cs',
  },
  {
    id: 'thelper_dm',
    index: '13',
    name: 'T-Helper & DMHelper V3',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Швидкі системні команди (30+), картки ремонту BSOD 0xC000021A, Defender, LogonUI, VSS, GPO, USBSTOR, UAC, Setup CmdLine, офлайн-автозапуск (AppInit_DLLs / VMApplet), takeown/icacls та створення локального Адміна.',
    windowsApis: ['vssadmin.exe', 'reg load', 'takeown/icacls', 'net.exe', 'gpupdate.exe'],
    risks: ['Обов’язкове підтвердження користувачем для облікових записів та офлайн-реєстру'],
    entryFile: 'src/NetWatch.Core/Services/Modules/SystemRepairToolkitService.cs',
  },
  {
    id: 'winre_portable',
    index: '14',
    name: 'WinRE / WinPE + Build EXE',
    stage: 'Stage 1',
    status: 'Готово (код Stage 1)',
    description:
      'Self-contained single-file EXE для запуску без встановлення .NET у середовищі відновлення (X:\\), автопошук офлайн-копій Windows, монтування кущів реєстру та GitHub Actions workflow.',
    windowsApis: ['MiniNT / X:\\ detection', 'reg load / unload', 'GitHub Actions'],
    risks: ['Перед відключенням офлайн-кущів закрити всі відкриті дескриптори'],
    entryFile: '.github/workflows/build-exe.yml',
  },
  {
    id: 'minigames',
    index: '15',
    name: 'Міні-ігри (офлайн)',
    stage: 'Stage 2',
    status: 'Контракт і сервіс',
    description:
      'Сапер (9×9), Змійка та 2048 прямо всередині утиліти — працюють повністю без інтернету під час тривалих перевірок CHKDSK / DISM / SFC у WinRE.',
    windowsApis: ['Офлайн UI (без зовнішніх залежностей)'],
    risks: ['Не впливають на основний робочий потік моніторингу'],
    entryFile: 'src/NetWatch.App/ViewModels/MiniGamesViewModel.cs',
  },
];

export const nugetPackages: NugetPackageInfo[] = [
  {
    name: 'CommunityToolkit.Mvvm',
    version: '8.3.2',
    project: 'NetWatch.App',
    purpose: 'Source generators [ObservableProperty] та [RelayCommand] для чистого MVVM без шаблонного коду.',
  },
  {
    name: 'Microsoft.Extensions.DependencyInjection',
    version: '8.0.1',
    project: 'NetWatch.App',
    purpose: 'DI-контейнер для розділення сервісів Collector, Enricher, Analyzer, SQLite та ViewModels.',
  },
  {
    name: 'Microsoft.Data.Sqlite',
    version: '8.0.10',
    project: 'NetWatch.Core',
    purpose: 'Локальне сховище логів, тегів процесів, журналу аудиту та Allowlist без зовнішніх серверів.',
  },
  {
    name: 'MaxMind.GeoIP2',
    version: '5.2.0',
    project: 'NetWatch.Core',
    purpose: 'Швидка офлайн-перевірка країни за IP через локальну базу GeoLite2-Country.mmdb (додається користувачем окремо).',
  },
  {
    name: 'System.ServiceProcess.ServiceController',
    version: '8.0.1',
    project: 'NetWatch.Core',
    purpose: 'Читання та безпечне керування службами Windows у модулі AutoRun / Реєстр.',
  },
];

export async function downloadSolutionZip(): Promise<void> {
  const zip = new JSZip();
  for (const file of allSolutionFiles) {
    zip.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'NetWatch-v4.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadSingleFile(file: SolutionFile): void {
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
