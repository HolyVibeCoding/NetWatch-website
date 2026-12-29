import React, { useState } from 'react';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

type ToolkitSubTab = 'thelper' | 'dmhelper' | 'offline' | 'accounts';

const REPAIR_COMMANDS = [
  'Відновити диски (CHKDSK)',
  'Відновити завантаження (bcdboot)',
  'Виконати команду',
  'Доступ до файлу (takeown/icacls)',
  'Журнал DISM',
  'Командний рядок',
  'Компоненти Windows',
  'Перевірка / копія sethc і utilman',
  'Знайти копії Windows',
  'Звіт про мережу',
  'Перезавантаження ПК',
  'Резервна копія BCD',
  'Мова і розкладка',
  'Стан дисків (SMART)',
  'Список дисків і томів',
  'Шрифт Windows',
  'DISM + SFC',
  'DISM CheckHealth',
  'DISM ScanHealth',
  'DISM RestoreHealth',
  'DISM Cleanup',
  'DNS очистити',
  'hosts відновити',
  'SFC /scannow',
  'SFC sethc / utilman',
  'SFC офлайн Windows',
  'TEMP очистити',
  'UAC увімкнути',
  'Windows Update',
  'Winlogon перевірити',
];

const SYSTEM_WINDOWS = [
  'Асоціації файлів',
  'Відновлення системи',
  'Диски (diskmgmt)',
  'Диспетчер завдань',
  'Драйвери (devmgmt)',
  'Журнал подій (eventvwr)',
  'Планувальник завдань',
  'Пошук файлів',
  'Провідник',
  'Реєстр (regedit)',
  'Служби (services.msc)',
  'WinRE / MBR',
];

const DMHELPER_CARDS = [
  { id: 'extra', title: 'Екстра-розблокування', action: 'Запустити', cmd: 'Скидання політик, IFEO та Winlogon' },
  { id: 'bsod', title: 'Виправити BSOD 0xC000021A', action: 'Запустити', cmd: 'Перевірка winlogon/csrss + RegBack' },
  { id: 'defender', title: 'Відновити Defender', action: 'Відновити', cmd: 'Очистка DisableAntiSpyware / RTP' },
  { id: 'logonui', title: 'Відновити LogonUI', action: 'Відновити', cmd: 'sfc /scanfile=LogonUI.exe' },
  { id: 'winfiles', title: 'Відновити файли Windows', action: 'Відновити', cmd: 'DISM RestoreHealth + SFC' },
  { id: 'origfile', title: 'Відновити оригінальний файл', action: 'Вибрати файл', cmd: 'Відновлення з WinSxS' },
  { id: 'fonts', title: 'Відновити шрифти і курсор', action: 'Відновити', cmd: 'FontCache + стандартні курсори' },
  { id: 'vss', title: 'Відновити з тіньової копії (VSS)', action: 'Відновити', cmd: 'vssadmin list shadows' },
  { id: 'cmdline', title: 'Скинути Setup CmdLine', action: 'Налаштувати', cmd: 'SYSTEM\\Setup CmdLine = "" · SetupType = 0' },
  { id: 'special', title: 'Відновити спеціальні служби', action: 'Відновити', cmd: 'BITS / wuauserv / RpcSs / Dnscache' },
  { id: 'gpo', title: 'Скинути локальні GPO', action: 'Скинути', cmd: 'Видалення Registry.pol + gpupdate /force' },
  { id: 'cmdapp', title: 'CMD у папці вибраної програми', action: 'Відкрити CMD', cmd: 'cmd.exe /K cd /d ...' },
  { id: 'policies', title: 'Відновити політики Windows', action: 'Відновити', cmd: 'Policies\\System та Policies\\Explorer' },
  { id: 'usb', title: 'Розблокувати USB-накопичувачі', action: 'Відновити', cmd: 'USBSTOR Start = 3' },
  { id: 'snapshot', title: 'Відновити зі знімка', action: 'Відновити', cmd: 'Імпорт знімка стану' },
  { id: 'boot', title: 'Відновити завантажувач', action: 'Відновити', cmd: 'bcdboot C:\\Windows /f ALL' },
];

export const HelperToolkitPanel: React.FC<TabProps> = ({ onLog, onRequestConfirm }) => {
  const [subTab, setSubTab] = useState<ToolkitSubTab>('thelper');
  const [adminUser, setAdminUser] = useState('RescueAdmin');
  const [adminPass, setAdminPass] = useState('');
  const [filePath, setFilePath] = useState('C:\\Windows\\System32\\drivers\\etc\\hosts');

  const [offlineItems, setOfflineItems] = useState([
    { key: 'AppInit_DLLs', value: '(порожньо)', hive: 'HKLM\\OfflineSoftware_1364_1\\...\\Windows' },
    { key: 'LoadAppInit_DLLs', value: '0', hive: 'HKLM\\OfflineSoftware_1364_1\\...\\Windows' },
    { key: 'EnableCursorSuppression', value: '1', hive: 'HKLM\\OfflineSoftware_1364_1\\...\\Policies\\System' },
    { key: 'CmdLine', value: 'cmd.exe /c setup_fix.bat', hive: 'HKLM\\OfflineSystem_1364_1\\Setup' },
    { key: 'SetupType', value: '0', hive: 'HKLM\\OfflineSystem_1364_1\\Setup' },
    { key: 'VMApplet', value: 'SystemPropertiesPerformance.exe /pagefile', hive: 'HKLM\\OfflineSoftware\\...\\Winlogon' },
  ]);

  const handleCreateAdmin = () => {
    if (!adminUser.trim() || !adminPass.trim()) {
      onLog('WARN', 'Accounts', 'Введіть ім’я користувача та пароль.');
      return;
    }
    onRequestConfirm(
      'Створення локального адміністратора',
      `Виконати net user "${adminUser}" *** /add та додати в групу Administrators?`,
      'Створити Адміна',
      () => {
        onLog('WARN', 'Accounts', `Створено локального адміністратора: ${adminUser}`);
        setAdminPass('');
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto">
        {(
          [
            ['thelper', 'T-Helper (30+ команд і вікон)'],
            ['dmhelper', 'DMHelper V3 (16 карток)'],
            ['offline', 'Офлайн-реєстр і Winlogon'],
            ['accounts', 'Користувачі / Права'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              subTab === id
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4 text-xs">
        {subTab === 'thelper' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Відновлення і ремонт
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {REPAIR_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => onLog('INFO', 'T-Helper', `Команда: ${cmd}`)}
                    className="text-left px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 transition-colors"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Системні вікна
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                {SYSTEM_WINDOWS.map((win) => (
                  <button
                    key={win}
                    type="button"
                    onClick={() => onLog('INFO', 'T-Helper', `Запуск вікна: ${win}`)}
                    className="text-left px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 transition-colors"
                  >
                    {win}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {subTab === 'dmhelper' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DMHELPER_CARDS.map((card) => (
              <div
                key={card.id}
                className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {card.title}
                  </div>
                  <div className="mt-1 font-mono text-[10.5px] text-slate-500 dark:text-slate-400">
                    {card.cmd}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm(
                      card.title,
                      `Виконати операцію «${card.title}» (${card.cmd})?`,
                      card.action,
                      () => onLog('WARN', 'DMHelper', `Виконано: ${card.title}`)
                    )
                  }
                  className="w-full py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium text-slate-800 dark:text-slate-100"
                >
                  {card.action}
                </button>
              </div>
            ))}
          </div>
        )}

        {subTab === 'offline' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-slate-600 dark:text-slate-300">
                Змонтовані кущі WinRE: <span className="font-mono">OfflineSoftware</span> · <span className="font-mono">OfflineSystem</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  onRequestConfirm(
                    'Очистити офлайн-автозавантаження',
                    'Скинути Setup CmdLine та AppInit_DLLs у підключеному офлайн-реєстрі Windows?',
                    'Очистити',
                    () => {
                      setOfflineItems((prev) =>
                        prev.map((x) => (x.key === 'CmdLine' ? { ...x, value: '(очищено)' } : x))
                      );
                      onLog('WARN', 'OfflineReg', 'Очищено підозрілий Setup CmdLine у OfflineSystem.');
                    }
                  )
                }
                className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white font-medium whitespace-nowrap"
              >
                Очистити офлайн-автозавантаження
              </button>
            </div>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Назва / запис</th>
                  <th className="py-2 px-3 font-medium">Значення</th>
                  <th className="py-2 pl-3 font-medium">Джерело запуску (кущ реєстру)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-[11px]">
                {offlineItems.map((i) => (
                  <tr key={i.key}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">{i.key}</td>
                    <td className={`py-2.5 px-3 ${i.value.includes('setup_fix') ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-300'}`}>
                      {i.value}
                    </td>
                    <td className="py-2.5 pl-3 text-slate-500">{i.hive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {subTab === 'accounts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Створити локального адміністратора
              </div>
              <input
                type="text"
                value={adminUser}
                onChange={(e) => setAdminUser(e.target.value)}
                placeholder="Логін"
                className="w-full px-3 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <input
                type="password"
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="Тимчасовий пароль"
                className="w-full px-3 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={handleCreateAdmin}
                className="px-3 py-1.5 font-medium rounded bg-blue-600 text-white hover:bg-blue-700"
              >
                Створити користувача (Адмін)
              </button>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Відновити доступ до файлу (takeown / icacls)
              </div>
              <input
                type="text"
                value={filePath}
                onChange={(e) => setFilePath(e.target.value)}
                className="w-full px-3 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={() =>
                  onRequestConfirm(
                    'Зміна власника файлу',
                    `Передати права власника та повний доступ Administrators для «${filePath}»?`,
                    'Надати доступ',
                    () => onLog('WARN', 'Permissions', `takeown + icacls /grant Administrators:F → ${filePath}`)
                  )
                }
                className="px-3 py-1.5 font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Забрати права (Administrators:F)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
