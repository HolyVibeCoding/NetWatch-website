import React, { useState } from 'react';
import { WinReDiagnosticsTabPanel } from './WinReDiagnosticsStepPanel';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

export const WinReRecoveryFullPanel: React.FC<TabProps> = ({ onLog, onRequestConfirm }) => {
  const [subTab, setSubTab] = useState<'assistant' | 'recoverykit'>('assistant');
  const [restoreDesc, setRestoreDesc] = useState('NetWatch_Before_Fix');
  const [safeMode, setSafeMode] = useState<'off' | 'minimal' | 'network'>('off');

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setSubTab('assistant')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
            subTab === 'assistant'
              ? 'bg-slate-900 dark:bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Помічник WinRE (4 кроки)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('recoverykit')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
            subTab === 'recoverykit'
              ? 'bg-slate-900 dark:bg-blue-600 text-white'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Інструменти RecoveryKit
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-auto">
        {subTab === 'assistant' ? (
          <WinReDiagnosticsTabPanel onLog={onLog} onRequestConfirm={onRequestConfirm} />
        ) : (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs max-w-5xl">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Точка відновлення Windows
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={restoreDesc}
                  onChange={(e) => setRestoreDesc(e.target.value)}
                  className="flex-1 px-2.5 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={() => onLog('INFO', 'RecoveryKit', `Створено точку відновлення: ${restoreDesc}`)}
                  className="px-3 py-1.5 font-medium rounded bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
                >
                  Створити
                </button>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Резервна копія гілок реєстру (Hive Backup)
              </div>
              <p className="text-slate-500">
                Зберігає SYSTEM, SOFTWARE, SAM, SECURITY у папку NetWatchV4\Backups.
              </p>
              <button
                type="button"
                onClick={() => onLog('INFO', 'RecoveryKit', 'reg save: збережено 4 файли .hiv (SYSTEM, SOFTWARE, SAM, SECURITY).')}
                className="px-3 py-1.5 font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Зберегти гілки реєстру
              </button>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Режим безпечного завантаження (Safe Mode)
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['off', 'minimal', 'network'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setSafeMode(m);
                      onLog(
                        'WARN',
                        'RecoveryKit',
                        m === 'off'
                          ? 'bcdedit /deletevalue {current} safeboot'
                          : `bcdedit /set {current} safeboot ${m}`
                      );
                    }}
                    className={`px-3 py-1.5 rounded border font-medium ${
                      safeMode === m
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-sky-300'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                    }`}
                  >
                    {m === 'off' ? 'Звичайний' : m === 'minimal' ? 'Safe Mode' : 'Safe + Мережа'}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                Офлайн-ремонт завантажувача та диска
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onRequestConfirm(
                      'Ремонт завантажувача',
                      'Виконати bcdboot C:\\Windows /f ALL та перевірку bootrec?',
                      'Відновити завантажувач',
                      () => onLog('WARN', 'RecoveryKit', 'bcdboot C:\\Windows /f ALL — файли завантаження оновлено.')
                    )
                  }
                  className="px-3 py-1.5 font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  bcdboot / bootrec
                </button>
                <button
                  type="button"
                  onClick={() => onLog('INFO', 'RecoveryKit', 'Заплановано chkdsk C: /scan + DISM CheckHealth + SFC /verifyonly.')}
                  className="px-3 py-1.5 font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  CHKDSK / DISM / SFC
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
