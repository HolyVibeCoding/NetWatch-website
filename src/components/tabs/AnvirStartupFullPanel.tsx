import React, { useMemo, useState } from 'react';
import { isSuspiciousCommandPath } from '../../data/diagnosticsV45Types';
import { useLocale } from '../../i18n/LocaleContext';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
  onTimelineEvent?: (category: 'registry', action: string, target: string, severity: 'info' | 'warn' | 'alert') => void;
}

type AnvirSubTab = 'startup' | 'watchdog';

interface StartupItem {
  id: string;
  cat: string;
  name: string;
  cmd: string;
  risk: number;
  delaySec: number;
  enabled: boolean;
  signed: boolean;
  signer: string;
}

export const AnvirStartupFullPanel: React.FC<TabProps> = ({
  onLog,
  onRequestConfirm,
  onTimelineEvent,
}) => {
  const { t } = useLocale();
  const [subTab, setSubTab] = useState<AnvirSubTab>('startup');
  const [category, setCategory] = useState<string>('Усі');
  const [onlySuspicious, setOnlySuspicious] = useState(false);
  const [guardEnabled, setGuardEnabled] = useState(true);
  const [items, setItems] = useState<StartupItem[]>([
    { id: '1', cat: 'HKCU Run', name: 'SyncApp', cmd: 'Discord\\Update.exe --processStart Discord.exe', risk: 10, delaySec: 0, enabled: true, signed: true, signer: 'SyncApp Corp.' },
    { id: '2', cat: 'HKCU RunOnce', name: 'TempUpdaterTask', cmd: 'C:\\Users\\User\\AppData\\Local\\Temp\\upd_cache\\updater_helper.exe /silent', risk: 92, delaySec: 0, enabled: true, signed: false, signer: 'Unsigned' },
    { id: '3', cat: 'Task Scheduler', name: 'OneDrive Reporting Task', cmd: 'OneDriveStandaloneUpdater.exe /reporting', risk: 15, delaySec: 30, enabled: true, signed: true, signer: 'Microsoft Corporation' },
    { id: '12', cat: 'Task Scheduler', name: 'TelemetrySyncHealth', cmd: 'C:\\Users\\User\\AppData\\Roaming\\SyncCache\\worker.exe --quiet', risk: 86, delaySec: 0, enabled: true, signed: false, signer: 'Unsigned' },
    { id: '4', cat: 'Services', name: 'Microsoft Defender (WinDefend)', cmd: 'C:\\ProgramData\\Microsoft\\Windows Defender\\MsMpEng.exe', risk: 0, delaySec: 0, enabled: true, signed: true, signer: 'Microsoft Windows' },
    { id: '13', cat: 'Services', name: 'WinDiagHostSvc', cmd: 'C:\\Users\\User\\AppData\\Local\\Temp\\diaghost_svc.exe', risk: 94, delaySec: 0, enabled: true, signed: false, signer: 'Unsigned' },
    { id: '5', cat: 'Drivers', name: 'ndis.sys (Kernel Network)', cmd: 'System32\\drivers\\ndis.sys', risk: 0, delaySec: 0, enabled: true, signed: true, signer: 'Microsoft Windows' },
    { id: '6', cat: 'Browser BHO', name: 'PDF Helper Extension', cmd: 'pdf_bho.dll', risk: 42, delaySec: 0, enabled: false, signed: false, signer: 'Unsigned' },
    { id: '7', cat: 'Shell Ext', name: '7-Zip Context Menu', cmd: '7-zip.dll', risk: 5, delaySec: 0, enabled: true, signed: true, signer: 'Igor Pavlov' },
    { id: '8', cat: 'Winlogon', name: 'Userinit', cmd: 'C:\\Windows\\system32\\userinit.exe,', risk: 10, delaySec: 0, enabled: true, signed: true, signer: 'Microsoft Windows' },
    { id: '9', cat: 'BootExecute', name: 'BootExecute', cmd: 'autocheck autochk *', risk: 10, delaySec: 0, enabled: true, signed: true, signer: 'Microsoft Windows' },
    { id: '10', cat: 'AppInit_DLLs', name: 'AppInit_DLLs', cmd: '(порожньо)', risk: 0, delaySec: 0, enabled: false, signed: true, signer: 'System' },
    { id: '11', cat: 'Startup Folder', name: 'Send to OneNote.lnk', cmd: 'ONENOTEM.EXE /tsr', risk: 12, delaySec: 15, enabled: true, signed: true, signer: 'Microsoft Corporation' },
  ]);

  const categories = ['Усі', 'Services', 'Task Scheduler', 'HKCU Run', 'HKCU RunOnce', 'Drivers', 'Browser BHO', 'Shell Ext', 'Winlogon', 'BootExecute', 'Startup Folder'];

  const isItemSuspicious = (i: StartupItem) =>
    !i.signed || isSuspiciousCommandPath(i.cmd);

  const suspiciousCount = useMemo(
    () => items.filter((i) => isItemSuspicious(i)).length,
    [items]
  );

  const filtered = useMemo(
    () =>
      items.filter((i) => {
        if (category !== 'Усі' && i.cat !== category) return false;
        if (onlySuspicious && !isItemSuspicious(i)) return false;
        return true;
      }),
    [items, category, onlySuspicious]
  );

  const handleDelay = (id: string, name: string, nextDelay: number) => {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, delaySec: nextDelay } : x)));
    onLog('INFO', 'Автозапуск', `Відкладений запуск для «${name}»: ${nextDelay} с`);
  };

  const handleQuarantine = (id: string, name: string, enabled: boolean) => {
    onRequestConfirm(
      enabled ? 'Перемістити в карантин' : 'Відновити з карантину',
      `${enabled ? 'Вимкнути й зберегти резервну копію' : 'Повернути в автозапуск'} «${name}»?`,
      enabled ? 'У карантин' : 'Відновити',
      () => {
        setItems((prev) => prev.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)));
        onLog('WARN', 'Автозапуск', `«${name}»: ${enabled ? 'переміщено в карантин' : 'відновлено'}`);
        onTimelineEvent?.('registry', enabled ? 'Autorun quarantined' : 'Autorun restored', name, 'warn');
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSubTab('startup')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              subTab === 'startup'
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Автозапуск і ризик ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('watchdog')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              subTab === 'watchdog'
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Вартовий та Оптимізатор RAM
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlySuspicious((v) => !v)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              onlySuspicious
                ? 'border-red-500 bg-red-50/80 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {t.diag.suspiciousOnly} ({suspiciousCount})
          </button>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {subTab === 'startup' ? (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 text-slate-500">
                <th className="py-2 px-3 font-medium">Категорія</th>
                <th className="py-2 px-3 font-medium">Назва / Команда</th>
                <th className="py-2 px-3 font-medium">Підпис / Прапор</th>
                <th className="py-2 px-3 font-medium text-right">Ризик</th>
                <th className="py-2 px-3 font-medium">Затримка</th>
                <th className="py-2 px-3 font-medium text-right">Дія</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((item) => {
                const tempApp = isSuspiciousCommandPath(item.cmd);
                const suspicious = !item.signed || tempApp;
                return (
                  <tr
                    key={item.id}
                    className={`${item.enabled ? '' : 'opacity-60'} ${
                      suspicious ? 'bg-red-50/35 dark:bg-red-950/15' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {item.cat}
                    </td>
                    <td className="py-2.5 px-3 min-w-[240px]">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{item.name}</div>
                      <div className="font-mono text-[10.5px] text-slate-500 truncate max-w-[340px]" title={item.cmd}>
                        {item.cmd}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-[11px]">
                      {suspicious ? (
                        <span className="font-medium text-red-600 dark:text-red-400">
                          {[tempApp ? t.diag.tempAppDataTag : null, !item.signed ? t.diag.unsignedTag : null]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      ) : (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          {t.diag.signedTag} · {item.signer}
                        </span>
                      )}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                        item.risk >= 60
                          ? 'text-red-600 dark:text-red-400'
                          : item.risk >= 25
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {item.risk}/100
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <select
                        value={item.delaySec}
                        onChange={(e) => handleDelay(item.id, item.name, Number(e.target.value))}
                        className="px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                      >
                        <option value={0}>0 с</option>
                        <option value={15}>+15 с</option>
                        <option value={30}>+30 с</option>
                        <option value={60}>+60 с</option>
                        <option value={120}>+120 с</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleQuarantine(item.id, item.name, item.enabled)}
                        className="text-xs font-medium text-blue-600 dark:text-sky-400 hover:underline"
                      >
                        {item.enabled ? 'Карантин' : 'Відновити'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl text-xs">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  Вартовий автозавантаження
                </span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guardEnabled}
                    onChange={(e) => {
                      setGuardEnabled(e.target.checked);
                      onLog('INFO', 'Автозапуск', `Вартовий автозавантаження: ${e.target.checked ? 'увімкнено' : 'вимкнено'}`);
                    }}
                    className="accent-blue-600"
                  />
                  <span>{guardEnabled ? 'Активний' : 'Вимкнено'}</span>
                </label>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Стежить за спробами програм додати себе в <span className="font-mono">Run</span>, <span className="font-mono">RunOnce</span>, Планувальник завдань або Служби Windows і показує запит на блокування.
              </p>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Оптимізатор пам’яті (EmptyWorkingSet)
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Безпечно звільняє кешований робочий набір неактивних процесів (&gt; 120 МБ), зменшуючи навантаження на RAM.
              </p>
              <button
                type="button"
                onClick={() => onLog('INFO', 'Автозапуск', 'EmptyWorkingSet: оптимізовано 7 фонових процесів (звільнено ~418 МБ RAM).')}
                className="px-3 py-1.5 font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Оптимізувати RAM
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
