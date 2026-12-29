import { ShieldAlert } from 'lucide-react';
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

type UnlockerSubTab = 'policies' | 'winlogon_ifeo' | 'assoc' | 'repair';

export const SimpleUnlockerFullPanel: React.FC<TabProps> = ({ onLog, onRequestConfirm }) => {
  const [subTab, setSubTab] = useState<UnlockerSubTab>('policies');
  const [policies, setPolicies] = useState([
    { id: 'tm', label: 'Диспетчер завдань (DisableTaskMgr)', hive: 'HKCU\\...\\Policies\\System', blocked: true },
    { id: 'reg', label: 'Редактор реєстру (DisableRegistryTools)', hive: 'HKCU\\...\\Policies\\System', blocked: true },
    { id: 'cmd', label: 'Командний рядок (DisableCMD)', hive: 'HKCU\\...\\Policies\\Microsoft\\Windows\\System', blocked: false },
    { id: 'cp', label: 'Панель керування (NoControlPanel)', hive: 'HKCU\\...\\Policies\\Explorer', blocked: false },
    { id: 'run', label: 'Вікно «Виконати» Win+R (NoRun)', hive: 'HKCU\\...\\Policies\\Explorer', blocked: true },
    { id: 'fo', label: 'Параметри папок (NoFolderOptions)', hive: 'HKCU\\...\\Policies\\Explorer', blocked: false },
    { id: 'pw', label: 'Зміна пароля (DisableChangePassword)', hive: 'HKCU\\...\\Policies\\System', blocked: false },
    { id: 'lock', label: 'Блокування екрана (DisableLockWorkstation)', hive: 'HKCU\\...\\Policies\\System', blocked: false },
    { id: 'sr', label: 'Відновлення системи (DisableSR)', hive: 'HKLM\\...\\SystemRestore', blocked: false },
    { id: 'def', label: 'Windows Defender (DisableAntiSpyware)', hive: 'HKLM\\...\\Windows Defender', blocked: false },
  ]);

  const [ifeo, setIfeo] = useState([
    { exe: 'taskmgr.exe', debugger: 'C:\\Users\\User\\AppData\\Local\\Temp\\fake_mgr.exe' },
    { exe: 'regedit.exe', debugger: 'svchost_fake.exe /block' },
  ]);

  const [winlogon, setWinlogon] = useState([
    { name: 'Shell', current: 'explorer.exe, updater_helper.exe', expected: 'explorer.exe', bad: true },
    { name: 'Userinit', current: 'C:\\Windows\\system32\\userinit.exe,', expected: 'C:\\Windows\\system32\\userinit.exe,', bad: false },
    { name: 'AppInit_DLLs', current: '(порожньо)', expected: '(порожньо)', bad: false },
  ]);

  const [assocs, setAssocs] = useState([
    { ext: '.exe (exefile)', current: '"%1" %*', expected: '"%1" %*', bad: false },
    { ext: '.bat (batfile)', current: 'notepad.exe "%1"', expected: '"%1" %*', bad: true },
    { ext: '.cmd (cmdfile)', current: '"%1" %*', expected: '"%1" %*', bad: false },
    { ext: '.reg (regfile)', current: 'regedit.exe "%1"', expected: 'regedit.exe "%1"', bad: false },
    { ext: '.lnk (lnkfile)', current: 'Standard ShellLink', expected: 'Standard ShellLink', bad: false },
    { ext: '.vbs (VBSFile)', current: 'wscript.exe "%1" %*', expected: 'wscript.exe "%1" %*', bad: false },
  ]);

  const [attribPath, setAttribPath] = useState('E:\\FlashDrive');
  const blockedCount =
    policies.filter((p) => p.blocked).length +
    ifeo.length +
    winlogon.filter((w) => w.bad).length +
    assocs.filter((a) => a.bad).length;

  const unlockAll = () => {
    onRequestConfirm(
      'Повне розблокування Політики системи',
      'Зняти всі знайдені обмеження політик, прибрати IFEO-перехоплювачі, відновити Winlogon Shell та асоціацію .bat?',
      'Виправити все',
      () => {
        setPolicies((prev) => prev.map((p) => ({ ...p, blocked: false })));
        setIfeo([]);
        setWinlogon((prev) => prev.map((w) => ({ ...w, current: w.expected, bad: false })));
        setAssocs((prev) => prev.map((a) => ({ ...a, current: a.expected, bad: false })));
        onLog('WARN', 'SimpleUnlocker', 'Усі блокування політик, IFEO, Winlogon та асоціації відновлено.');
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto">
          {(
            [
              ['policies', `Політики (${policies.filter((p) => p.blocked).length})`],
              ['winlogon_ifeo', `Winlogon / IFEO (${ifeo.length + winlogon.filter((w) => w.bad).length})`],
              ['assoc', `Асоціації (${assocs.filter((a) => a.bad).length})`],
              ['repair', 'Атрибути / Кеш / Ярлики'],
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

        <button
          type="button"
          disabled={blockedCount === 0}
          onClick={unlockAll}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-45 whitespace-nowrap"
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Виправити все ({blockedCount})</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {subTab === 'policies' && (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-medium">Політика Windows</th>
                <th className="py-2 px-3 font-medium">Гілка реєстру</th>
                <th className="py-2 px-3 font-medium">Стан</th>
                <th className="py-2 pl-3 text-right font-medium">Дія</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {policies.map((p) => (
                <tr key={p.id}>
                  <td className="py-2 pr-3 font-medium text-slate-900 dark:text-slate-100">{p.label}</td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-500">{p.hive}</td>
                  <td className={`py-2 px-3 font-medium ${p.blocked ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                    {p.blocked ? 'Заблоковано' : 'Дозволено'}
                  </td>
                  <td className="py-2 pl-3 text-right">
                    {p.blocked ? (
                      <button
                        type="button"
                        onClick={() => {
                          setPolicies((prev) => prev.map((x) => (x.id === p.id ? { ...x, blocked: false } : x)));
                          onLog('WARN', 'SimpleUnlocker', `Знято політику: ${p.label}`);
                        }}
                        className="text-blue-600 dark:text-sky-400 hover:underline font-medium"
                      >
                        Розблокувати
                      </button>
                    ) : (
                      <span className="text-slate-400">Норма</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {subTab === 'winlogon_ifeo' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Winlogon та AppInit_DLLs
              </h3>
              <table className="w-full text-left border-collapse text-xs">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {winlogon.map((w) => (
                    <tr key={w.name}>
                      <td className="py-2 pr-3 font-mono font-medium">{w.name}</td>
                      <td className={`py-2 px-3 font-mono text-[11px] ${w.bad ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}`}>
                        {w.current}
                      </td>
                      <td className="py-2 pl-3 text-right">
                        {w.bad ? (
                          <button
                            type="button"
                            onClick={() => {
                              setWinlogon((prev) => prev.map((x) => (x.name === w.name ? { ...x, current: x.expected, bad: false } : x)));
                              onLog('WARN', 'SimpleUnlocker', `Відновлено Winlogon\\${w.name} → ${w.expected}`);
                            }}
                            className="text-blue-600 dark:text-sky-400 hover:underline font-medium"
                          >
                            Відновити
                          </button>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400">Норма</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                IFEO Debugger перехоплювачі
              </h3>
              {ifeo.length === 0 ? (
                <div className="text-xs text-emerald-700 dark:text-emerald-400">
                  Підозрілих IFEO-перехоплювачів не знайдено.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {ifeo.map((item) => (
                      <tr key={item.exe}>
                        <td className="py-2 pr-3 font-mono font-medium">{item.exe}</td>
                        <td className="py-2 px-3 font-mono text-[11px] text-red-600 dark:text-red-400">
                          Debugger = {item.debugger}
                        </td>
                        <td className="py-2 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setIfeo((prev) => prev.filter((x) => x.exe !== item.exe));
                              onLog('ALERT', 'SimpleUnlocker', `Видалено IFEO Debugger для ${item.exe}`);
                            }}
                            className="text-red-600 dark:text-red-400 hover:underline font-medium"
                          >
                            Видалити
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {subTab === 'assoc' && (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3 font-medium">Розширення</th>
                <th className="py-2 px-3 font-medium">Поточна команда</th>
                <th className="py-2 px-3 font-medium">Еталон</th>
                <th className="py-2 pl-3 text-right font-medium">Дія</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {assocs.map((a) => (
                <tr key={a.ext}>
                  <td className="py-2 pr-3 font-mono font-medium">{a.ext}</td>
                  <td className={`py-2 px-3 font-mono text-[11px] ${a.bad ? 'text-red-600 dark:text-red-400' : 'text-slate-600 dark:text-slate-400'}`}>
                    {a.current}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-500">{a.expected}</td>
                  <td className="py-2 pl-3 text-right">
                    {a.bad ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAssocs((prev) => prev.map((x) => (x.ext === a.ext ? { ...x, current: x.expected, bad: false } : x)));
                          onLog('WARN', 'SimpleUnlocker', `Відновлено асоціацію ${a.ext}`);
                        }}
                        className="text-blue-600 dark:text-sky-400 hover:underline font-medium"
                      >
                        Відновити
                      </button>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400">Норма</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {subTab === 'repair' && (
          <div className="space-y-4 max-w-2xl">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-2">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Показ прихованих вірусом файлів (attrib -h -s -r)
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={attribPath}
                  onChange={(e) => setAttribPath(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={() => onLog('INFO', 'SimpleUnlocker', `Виконано attrib -h -s -r "${attribPath}\\*" /s /d`)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
                >
                  Повернути видимість
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onLog('INFO', 'SimpleUnlocker', 'Очищено IconCache.db і FontCache — іконки перебудовано.')}
                className="p-3.5 text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 transition-colors"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Скинути кеш іконок і шрифтів
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Виправляє білі ярлики та зламані шрифти після вірусів.
                </div>
              </button>
              <button
                type="button"
                onClick={() => onLog('WARN', 'SimpleUnlocker', 'Перевірено 14 ярликів .lnk на робочому столі: 1 підозрілий URL-аргумент очищено.')}
                className="p-3.5 text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 transition-colors"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Очистити ярлики браузерів (.lnk)
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Прибирає рекламні та шкідливі параметри запуску.
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
