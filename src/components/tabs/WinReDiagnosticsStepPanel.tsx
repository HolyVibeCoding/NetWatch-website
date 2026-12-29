import { Check, Terminal } from 'lucide-react';
import React, { useState } from 'react';

interface DiagnosticsPanelProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

interface DiagCommand {
  id: string;
  cmd: string;
  explanation: string;
  readOnly: boolean;
  output?: string;
  status: 'pending' | 'done' | 'skipped';
}

interface DiagScenario {
  id: string;
  title: string;
  subtitle: string;
  commands: DiagCommand[];
  summary: string;
}

const DIAGNOSTIC_SCENARIOS: DiagScenario[] = [
  {
    id: 'boot_repair',
    title: 'Windows не завантажується',
    subtitle: 'BSOD, цикл автовідновлення або чорний екран після логотипа (RecoveryKit / WinRE)',
    commands: [
      {
        id: 'bcd_enum',
        cmd: 'bcdedit /enum all',
        explanation: 'Перевіряє записи завантажувача Windows у середовищі відновлення (тільки читання).',
        readOnly: true,
        output: 'identifier {bootmgr} · device partition=C: · path \\EFI\\Microsoft\\Boot\\bootmgfw.efi',
        status: 'pending',
      },
      {
        id: 'winload',
        cmd: 'dir D:\\Windows\\System32\\winload.efi',
        explanation: 'Переконується, що системний файл завантажувача winload.efi існує на розділі.',
        readOnly: true,
        output: 'winload.efi — 1 842 176 байт (знайдено)',
        status: 'pending',
      },
      {
        id: 'bcdboot',
        cmd: 'bcdboot D:\\Windows /f ALL',
        explanation: 'Перезаписує файли завантаження. Особисті документи, програми та налаштування не чіпає.',
        readOnly: false,
        output: 'Boot files successfully created.',
        status: 'pending',
      },
    ],
    summary: 'Завантажувач відновлено, файли завантаження записані заново. Можна перезавантажити ПК.',
  },
  {
    id: 'integrity',
    title: 'Перевірити диск і системні файли',
    subtitle: 'CHKDSK, SFC та DISM без перевстановлення Windows',
    commands: [
      {
        id: 'dism_check',
        cmd: 'dism /Online /Cleanup-Image /CheckHealth',
        explanation: 'Оцінює цілісність сховища компонентів Windows (без внесення змін).',
        readOnly: true,
        output: 'The component store is repairable.',
        status: 'pending',
      },
      {
        id: 'dism_restore',
        cmd: 'dism /Online /Cleanup-Image /RestoreHealth',
        explanation: 'Завантажує та замінює пошкоджені компоненти образу Windows.',
        readOnly: false,
        output: 'The restore operation completed successfully.',
        status: 'pending',
      },
      {
        id: 'sfc',
        cmd: 'sfc /scannow',
        explanation: 'Перевіряє та відновлює захищені системні файли.',
        readOnly: false,
        output: 'Windows Resource Protection found corrupt files and successfully repaired them.',
        status: 'pending',
      },
    ],
    summary: 'Системні файли та сховище компонентів перевірено і відновлено.',
  },
  {
    id: 'malware_lock',
    title: 'Наслідки вірусу / блокування',
    subtitle: 'Зник Диспетчер завдань, злетіли асоціації файлів або Winlogon',
    commands: [
      {
        id: 'reg_pol',
        cmd: 'reg query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System',
        explanation: 'Перевіряє ключі блокування TaskMgr та Regedit (тільки читання).',
        readOnly: true,
        output: 'DisableTaskMgr REG_DWORD 0x1',
        status: 'pending',
      },
      {
        id: 'unlock_tm',
        cmd: 'reg delete HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System /v DisableTaskMgr /f',
        explanation: 'Знімає заборону запуску Диспетчера завдань.',
        readOnly: false,
        output: 'The operation completed successfully.',
        status: 'pending',
      },
    ],
    summary: 'Обмеження політик знято, Диспетчер завдань знову доступний.',
  },
];

export const WinReDiagnosticsTabPanel: React.FC<DiagnosticsPanelProps> = ({ onLog }) => {
  const [scenarioId, setScenarioId] = useState<string>('boot_repair');
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [customIssue, setCustomIssue] = useState('');
  const [commands, setCommands] = useState<DiagCommand[]>(DIAGNOSTIC_SCENARIOS[0].commands);

  const activeScenario =
    DIAGNOSTIC_SCENARIOS.find((s) => s.id === scenarioId) ?? DIAGNOSTIC_SCENARIOS[0];

  const startScenario = (sc: DiagScenario) => {
    setScenarioId(sc.id);
    setCommands(
      sc.commands.map((c) => ({
        ...c,
        status: c.readOnly ? 'done' : 'pending',
      }))
    );
    setStep(3);
    onLog('INFO', 'WinRE', `Виконано read-only діагностику: ${sc.title}`);
  };

  const handleCommandDecision = (cmdId: string, approve: boolean) => {
    const next = commands.map((c) =>
      c.id === cmdId ? { ...c, status: approve ? ('done' as const) : ('skipped' as const) } : c
    );
    setCommands(next);
    const target = commands.find((c) => c.id === cmdId);
    if (target) {
      onLog(
        approve ? 'WARN' : 'INFO',
        'WinRE',
        approve ? `Виконано команду: ${target.cmd}` : `Пропущено команду: ${target.cmd}`
      );
    }
    const remaining = next.some((c) => c.status === 'pending');
    if (!remaining) setStep(4);
  };

  const resetFlow = () => {
    setStep(1);
    setCommands(activeScenario.commands.map((c) => ({ ...c, status: 'pending' })));
  };

  return (
    <div className="flex flex-col h-full min-h-0 overflow-auto p-5 space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
        {[
          { n: 1, label: '01. Опишіть проблему' },
          { n: 2, label: '02. Діагностика (read-only)' },
          { n: 3, label: '03. Підтвердження команд' },
          { n: 4, label: '04. Готово' },
        ].map((s) => (
          <div
            key={s.n}
            className={`px-3 py-2 rounded-md border font-medium ${
              step === s.n
                ? 'border-blue-600 dark:border-sky-400 bg-blue-50/70 dark:bg-blue-950/40 text-slate-900 dark:text-slate-100'
                : step > s.n
                  ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {DIAGNOSTIC_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => startScenario(sc)}
                className="text-left p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 hover:border-blue-500 transition-colors space-y-1.5"
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {sc.title}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {sc.subtitle}
                </p>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={customIssue}
              onChange={(e) => setCustomIssue(e.target.value)}
              placeholder="Або опишіть проблему своїми словами (напр.: не запускається explorer.exe)..."
              className="flex-1 min-w-[260px] px-3 py-2 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => startScenario(DIAGNOSTIC_SCENARIOS[1])}
              className="px-4 py-2 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
            >
              Запустити перевірку
            </button>
          </div>
        </div>
      )}

      {(step === 3 || step === 4) && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Сценарій: {activeScenario.title}
            </div>
            <button
              type="button"
              onClick={resetFlow}
              className="text-xs font-medium text-blue-600 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              Новий сеанс
            </button>
          </div>

          <div className="space-y-2.5">
            {commands.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs text-slate-900 dark:text-slate-100">
                    <Terminal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{c.cmd}</span>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {c.readOnly
                      ? 'Тільки читання · виконано'
                      : c.status === 'done'
                        ? 'Виконано'
                        : c.status === 'skipped'
                          ? 'Пропущено'
                          : 'Очікує підтвердження'}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300">{c.explanation}</p>

                {c.status === 'done' && c.output && (
                  <div className="px-2.5 py-1.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                    {c.output}
                  </div>
                )}

                {c.status === 'pending' && !c.readOnly && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCommandDecision(c.id, true)}
                      className="px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
                    >
                      Виконати
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCommandDecision(c.id, false)}
                      className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
                    >
                      Пропустити
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {step === 4 && (
            <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 flex items-center gap-2 text-xs text-emerald-900 dark:text-emerald-200">
              <Check className="w-4 h-4 shrink-0" />
              <span>{activeScenario.summary}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
