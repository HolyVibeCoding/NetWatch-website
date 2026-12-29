import { Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  initialCleanerTargets,
  initialHttpLogs,
  initialInstalledApps,
} from '../data/previewMockData';
import { MockCleanerTarget } from '../data/projectTypes';

interface SecondaryTabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

export const UninstallMonitorTabPanel: React.FC<SecondaryTabProps> = ({
  onLog,
  onRequestConfirm,
}) => {
  const [apps, setApps] = useState(initialInstalledApps);
  const [snapshotState, setSnapshotState] = useState<'idle' | 'before' | 'diff'>('idle');

  const handleUninstall = (id: string, name: string) => {
    onRequestConfirm(
      'Деінсталяція та очищення залишків',
      `Запустити видалення «${name}» і прибрати знайдені залишки в AppData та реєстрі?`,
      'Видалити програму',
      () => {
        setApps((prev) => prev.filter((a) => a.id !== id));
        onLog('WARN', 'Uninstall', `Видалено програму «${name}» і очищено залишки.`);
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-600 dark:text-slate-300">
          Режим знімку: <strong className="text-slate-900 dark:text-slate-100">
            {snapshotState === 'idle'
              ? 'Очікування'
              : snapshotState === 'before'
                ? 'Знімок ДО збережено — встановіть програму'
                : 'Показано різницю ДО / ПІСЛЯ'}
          </strong>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSnapshotState('before');
              onLog('INFO', 'Monitor', 'Створено знімок ДО (файлова система + гілки Uninstall).');
            }}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            Знімок ДО
          </button>
          <button
            type="button"
            disabled={snapshotState === 'idle'}
            onClick={() => {
              setSnapshotState('diff');
              onLog('INFO', 'Monitor', 'Знімок ПІСЛЯ: виявлено 3 нові файли та 2 ключі реєстру.');
            }}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
          >
            Знімок ПІСЛЯ (Порівняти)
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {snapshotState === 'diff' && (
          <div className="p-3 rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 text-xs space-y-1.5">
            <div className="font-semibold text-slate-900 dark:text-slate-100">
              Зміни під час тестової інсталяції
            </div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
              + C:\Program Files\DemoTool\demotool.exe
            </div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
              + C:\Users\User\AppData\Roaming\DemoTool\settings.json
            </div>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
              + HKCU\Software\Microsoft\Windows\CurrentVersion\Run\DemoTool
            </div>
          </div>
        )}

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3 font-medium">Програма</th>
              <th className="py-2 px-3 font-medium">Видавець / Версія</th>
              <th className="py-2 px-3 font-medium text-right">Розмір</th>
              <th className="py-2 px-3 font-medium">Знайдені залишки</th>
              <th className="py-2 pl-3 font-medium text-right">Дія</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {apps.map((app) => (
              <tr key={app.id}>
                <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                  {app.name}
                </td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                  {app.publisher} · {app.version}
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {app.sizeMb} МБ
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                  {app.leftoverPaths.length + app.leftoverRegKeys.length} об’єктів (
                  {app.leftoverPaths.length} файл., {app.leftoverRegKeys.length} реєстр)
                </td>
                <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleUninstall(app.id, app.name)}
                    className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                  >
                    Видалити
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const UnlockerTabPanel: React.FC<SecondaryTabProps> = ({ onLog, onRequestConfirm }) => {
  const [targetPath, setTargetPath] = useState(
    'C:\\Users\\User\\AppData\\Local\\Temp\\upd_cache\\updater_helper.exe'
  );
  const [locks, setLocks] = useState([
    { pid: 18244, name: 'updater_helper.exe', handleType: 'Виконуваний образ (Main)' },
    { pid: 6188, name: 'explorer.exe', handleType: 'Дескриптор перегляду метаданих' },
  ]);

  const handleScan = () => {
    setLocks([
      { pid: 18244, name: 'updater_helper.exe', handleType: 'Виконуваний образ (Main)' },
      { pid: 6188, name: 'explorer.exe', handleType: 'Дескриптор перегляду метаданих' },
    ]);
    onLog('INFO', 'Unlocker', `Перевірено блокування через rstrtmgr.dll: ${targetPath}`);
  };

  const handleUnlockKill = (pid: number, name: string) => {
    onRequestConfirm(
      'Завершення блокуючого процесу',
      `Примусово завершити ${name} (PID: ${pid}), щоб звільнити файл?`,
      'Завершити процес',
      () => {
        setLocks((prev) => prev.filter((l) => l.pid !== pid));
        onLog('WARN', 'Unlocker', `Завершено процес ${name} (PID ${pid}) для розблокування файлу.`);
      }
    );
  };

  const handleScheduleDelete = () => {
    onRequestConfirm(
      'Видалення при перезавантаженні',
      `Запланувати видалення «${targetPath}» через MoveFileEx(MOVEFILE_DELAY_UNTIL_REBOOT)?`,
      'Запланувати',
      () => {
        onLog('WARN', 'Unlocker', `Заплановано видалення після перезавантаження: ${targetPath}`);
      }
    );
  };

  return (
    <div className="p-4 space-y-4 h-full overflow-auto">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={targetPath}
          onChange={(e) => setTargetPath(e.target.value)}
          className="flex-1 min-w-[260px] px-3 py-2 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={handleScan}
          className="px-4 py-2 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
        >
          Знайти блокування
        </button>
        <button
          type="button"
          onClick={handleScheduleDelete}
          className="px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          Видалити після рестарту
        </button>
      </div>

      {locks.length === 0 ? (
        <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
          Активних блокувань для цього файлу не залишилось. Його можна безпечно видалити.
        </div>
      ) : (
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <th className="py-2 pr-3 font-medium">PID</th>
              <th className="py-2 px-3 font-medium">Процес</th>
              <th className="py-2 px-3 font-medium">Тип блокування</th>
              <th className="py-2 pl-3 font-medium text-right">Дія</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {locks.map((l) => (
              <tr key={l.pid}>
                <td className="py-2.5 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {l.pid}
                </td>
                <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">
                  {l.name}
                </td>
                <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">{l.handleType}</td>
                <td className="py-2.5 pl-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleUnlockKill(l.pid, l.name)}
                    className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                  >
                    Kill процес
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export const CleanerTabPanel: React.FC<SecondaryTabProps> = ({ onLog, onRequestConfirm }) => {
  const [targets, setTargets] = useState<MockCleanerTarget[]>(initialCleanerTargets);

  const selectedTotal = targets
    .filter((t) => t.selected && !t.allowlisted)
    .reduce((acc, t) => acc + t.sizeMb, 0);

  const handleClean = () => {
    onRequestConfirm(
      'Очищення тимчасових файлів',
      `Буде безповоротно видалено вибрані файли орієнтовним обсягом ${selectedTotal.toFixed(1)} МБ. Папки з Allowlist будуть пропущені.`,
      'Очистити вибране',
      () => {
        setTargets((prev) =>
          prev.map((t) =>
            t.selected && !t.allowlisted ? { ...t, sizeMb: 0, fileCount: 0, selected: false } : t
          )
        );
        onLog('WARN', 'Cleaner', `Очищено ${selectedTotal.toFixed(1)} МБ тимчасових файлів.`);
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          До очищення вибрано:{' '}
          <strong className="text-slate-900 dark:text-slate-100 font-mono">
            {selectedTotal.toFixed(1)} МБ
          </strong>
        </div>
        <button
          type="button"
          disabled={selectedTotal <= 0}
          onClick={handleClean}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-red-600 hover:bg-red-700 text-white disabled:opacity-45 whitespace-nowrap"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Очистити вибране</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
              <th className="py-2 px-3 w-10"></th>
              <th className="py-2 px-3 font-medium">Категорія</th>
              <th className="py-2 px-3 font-medium">Шлях</th>
              <th className="py-2 px-3 font-medium text-right">Файлів</th>
              <th className="py-2 px-3 font-medium text-right">Розмір</th>
              <th className="py-2 px-3 font-medium text-right">Allowlist</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {targets.map((t) => (
              <tr key={t.id}>
                <td className="py-2.5 px-3">
                  <input
                    type="checkbox"
                    disabled={t.allowlisted || t.sizeMb === 0}
                    checked={t.selected && !t.allowlisted}
                    onChange={() =>
                      setTargets((prev) =>
                        prev.map((x) => (x.id === t.id ? { ...x, selected: !x.selected } : x))
                      )
                    }
                    className="accent-blue-600"
                  />
                </td>
                <td className="py-2.5 px-3">
                  <div className="font-medium text-slate-900 dark:text-slate-100">{t.category}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.note}</div>
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  {t.path}
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {t.fileCount}
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {t.sizeMb.toFixed(1)} МБ
                </td>
                <td className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setTargets((prev) =>
                        prev.map((x) =>
                          x.id === t.id
                            ? { ...x, allowlisted: !x.allowlisted, selected: false }
                            : x
                        )
                      );
                      onLog(
                        'INFO',
                        'Cleaner',
                        `${t.category}: ${t.allowlisted ? 'прибрано з Allowlist' : 'додано в Allowlist'}`
                      );
                    }}
                    className="text-xs font-medium text-blue-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                  >
                    {t.allowlisted ? 'У списку' : 'Додати'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const HttpLogTabPanel: React.FC = () => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Усі' | '2xx' | '4xx'>('Усі');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialHttpLogs.filter((h) => {
      if (statusFilter === '2xx' && (h.statusCode < 200 || h.statusCode >= 300)) return false;
      if (statusFilter === '4xx' && h.statusCode < 400) return false;
      if (!q) return true;
      return (
        h.domain.toLowerCase().includes(q) ||
        h.processName.toLowerCase().includes(q) ||
        h.path.toLowerCase().includes(q) ||
        h.contentType.toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Фільтр за доменом, процесом або типом контенту..."
          className="w-full sm:w-80 px-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
        />
        <div className="flex items-center gap-1 p-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
          {(['Усі', '2xx', '4xx'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                statusFilter === s
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
              <th className="py-2 px-3 font-medium">Час</th>
              <th className="py-2 px-3 font-medium">Процес</th>
              <th className="py-2 px-3 font-medium">Метод</th>
              <th className="py-2 px-3 font-medium">Домен / Шлях</th>
              <th className="py-2 px-3 font-medium">Тип</th>
              <th className="py-2 px-3 font-medium text-right">Статус</th>
              <th className="py-2 px-3 font-medium text-right">мс</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((h) => (
              <tr key={h.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {h.timestamp}
                </td>
                <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {h.processName}
                </td>
                <td className="py-2.5 px-3 font-mono font-semibold text-blue-700 dark:text-sky-400">
                  {h.method}
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700 dark:text-slate-300 max-w-[320px] truncate">
                  {h.domain}
                  {h.path}
                </td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {h.contentType}
                </td>
                <td
                  className={`py-2.5 px-3 text-right font-mono tabular-nums font-medium ${
                    h.statusCode >= 400
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {h.statusCode}
                </td>
                <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {h.durationMs}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
