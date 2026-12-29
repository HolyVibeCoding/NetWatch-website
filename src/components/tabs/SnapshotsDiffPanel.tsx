import { Download, Plus, Trash2, Upload } from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { MockConnection } from '../../data/projectTypes';
import { initialAutoRunItems } from '../../data/previewMockData';
import {
  captureSnapshot,
  computeSnapshotDiff,
  SystemSnapshot,
  triggerTextDownload,
} from '../../data/securityWorkbenchTypes';
import { useLocale } from '../../i18n/LocaleContext';

interface SnapshotsDiffPanelProps {
  connections: MockConnection[];
  beforeSnapshot: SystemSnapshot | null;
  afterSnapshot: SystemSnapshot | null;
  onSetBefore: (snap: SystemSnapshot | null) => void;
  onSetAfter: (snap: SystemSnapshot | null) => void;
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

export const SnapshotsDiffPanel: React.FC<SnapshotsDiffPanelProps> = ({
  connections,
  beforeSnapshot,
  afterSnapshot,
  onSetBefore,
  onSetAfter,
  onLog,
  onRequestConfirm,
}) => {
  const { t } = useLocale();
  const [filter, setFilter] = useState<'all' | 'new' | 'changed'>('all');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSaveBefore = () => {
    const snap = captureSnapshot(t.workbench.snapBefore, connections, initialAutoRunItems);
    onSetBefore(snap);
    onLog('INFO', 'Snapshots', `Saved BEFORE snapshot (${snap.items.length} items).`);
  };

  const handleSaveAfter = () => {
    const snap = captureSnapshot(t.workbench.snapAfter, connections, initialAutoRunItems);
    onSetAfter(snap);
    onLog('INFO', 'Snapshots', `Saved AFTER snapshot (${snap.items.length} items).`);
  };

  const handleSimulateChange = () => {
    const nextAuto = [
      ...initialAutoRunItems,
      {
        id: 'sim-run',
        hive: 'HKCU' as const,
        location: 'Software\\Microsoft\\Windows\\CurrentVersion\\Run',
        name: 'SyncHelperAgent',
        command: 'C:\\Users\\User\\AppData\\Local\\Temp\\sync_agent.exe --silent',
        publisher: 'Unsigned',
        enabled: true,
        risk: 'Високий' as const,
      },
    ];
    const nextReg = [
      {
        key: 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\\Shell',
        value: 'explorer.exe, cmd.exe',
        detail: 'Winlogon shell (modified)',
      },
      {
        key: 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Windows\\LoadAppInit_DLLs',
        value: '1',
        detail: 'AppInit policy (modified)',
      },
      {
        key: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\BootExecute',
        value: 'autocheck autochk *',
        detail: 'Boot verification',
      },
    ];
    const nextConns: MockConnection[] = [
      ...connections,
      {
        id: 'sim-conn-1',
        protocol: 'TCP',
        processName: 'sync_agent.exe',
        pid: 24912,
        parentPid: 6188,
        parentName: 'explorer.exe',
        localAddress: '192.168.1.42',
        localPort: 54120,
        remoteAddress: '203.0.113.4',
        remotePort: 8443,
        state: 'ESTABLISHED',
        domain: 'cdn-sync-telemetry.example',
        country: 'Unknown',
        countryCode: 'XX',
        isLocal: false,
        isSigned: false,
        signer: 'Unsigned',
        executablePath: 'C:\\Users\\User\\AppData\\Local\\Temp\\sync_agent.exe',
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        firstSeen: new Date().toLocaleTimeString('uk-UA', { hour12: false }),
        flags: ['NEW', 'TEMP_PATH', 'UNSIGNED', 'RARE_PORT'],
        tag: 'Simulated',
      },
    ];
    const snap = captureSnapshot('AFTER (simulated delta)', nextConns, nextAuto, nextReg);
    if (!beforeSnapshot) {
      onSetBefore(captureSnapshot(t.workbench.snapBefore, connections, initialAutoRunItems));
    }
    onSetAfter(snap);
    onLog('WARN', 'Snapshots', 'Simulated AFTER state delta (+new process/run, 2 registry edits).');
  };

  const handleExport = () => {
    const target = afterSnapshot ?? beforeSnapshot;
    if (!target) return;
    const filename = `netwatch-snapshot-${target.id}.json`;
    triggerTextDownload(filename, JSON.stringify(target, null, 2), 'application/json;charset=utf-8');
    onLog('INFO', 'Snapshots', `Exported snapshot JSON: ${filename}`);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as SystemSnapshot;
        if (parsed.schema !== 'netwatch.snapshot.v1' || !Array.isArray(parsed.items)) {
          onLog('ALERT', 'Snapshots', 'Invalid snapshot JSON schema.');
          return;
        }
        if (!beforeSnapshot) onSetBefore(parsed);
        else onSetAfter(parsed);
        onLog('INFO', 'Snapshots', `Imported snapshot (${parsed.items.length} items).`);
      } catch {
        onLog('ALERT', 'Snapshots', 'Failed to parse snapshot JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleClear = () => {
    onRequestConfirm(
      t.workbench.snapDelete,
      'Clear saved BEFORE and AFTER snapshots from local browser storage?',
      t.workbench.snapDelete,
      () => {
        onSetBefore(null);
        onSetAfter(null);
        onLog('WARN', 'Snapshots', 'Cleared saved snapshots.');
      }
    );
  };

  const diffRows = useMemo(() => {
    if (!beforeSnapshot || !afterSnapshot) return [];
    const all = computeSnapshotDiff(beforeSnapshot, afterSnapshot);
    if (filter === 'new') return all.filter((r) => r.status === 'new');
    if (filter === 'changed') return all.filter((r) => r.status === 'changed');
    return all;
  }, [beforeSnapshot, afterSnapshot, filter]);

  const counts = useMemo(() => {
    if (!beforeSnapshot || !afterSnapshot) return { added: 0, changed: 0, removed: 0 };
    const all = computeSnapshotDiff(beforeSnapshot, afterSnapshot);
    return {
      added: all.filter((r) => r.status === 'new').length,
      changed: all.filter((r) => r.status === 'changed').length,
      removed: all.filter((r) => r.status === 'removed').length,
    };
  }, [beforeSnapshot, afterSnapshot]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveBefore}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            {t.workbench.snapSaveBefore}
          </button>
          <button
            type="button"
            onClick={handleSaveAfter}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            {t.workbench.snapSaveAfter}
          </button>
          <button
            type="button"
            onClick={handleSimulateChange}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.workbench.snapSimChange}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-950 p-0.5 text-xs">
            {(
              [
                { id: 'all', label: t.workbench.snapFilterAll },
                { id: 'new', label: t.workbench.snapFilterNew },
                { id: 'changed', label: t.workbench.snapFilterChanged },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                  filter === opt.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!beforeSnapshot && !afterSnapshot}
            onClick={handleExport}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.workbench.snapExport}</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.workbench.snapImport}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            disabled={!beforeSnapshot && !afterSnapshot}
            onClick={handleClear}
            className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40"
            title={t.workbench.snapDelete}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Plain unboxed metadata summary strip */}
      <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
        <span>
          {t.workbench.snapBefore}:{' '}
          <strong className="font-mono text-slate-900 dark:text-slate-100">
            {beforeSnapshot ? `${beforeSnapshot.items.length}` : '—'}
          </strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {t.workbench.snapAfter}:{' '}
          <strong className="font-mono text-slate-900 dark:text-slate-100">
            {afterSnapshot ? `${afterSnapshot.items.length}` : '—'}
          </strong>
        </span>
        <span aria-hidden="true">·</span>
        <span className="text-emerald-700 dark:text-emerald-400">+{counts.added}</span>
        <span className="text-amber-700 dark:text-amber-400">~{counts.changed}</span>
        <span className="text-red-600 dark:text-red-400">-{counts.removed}</span>
      </div>

      <div className="flex-1 overflow-auto">
        {!beforeSnapshot || !afterSnapshot ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <div>
              {t.workbench.snapSaveBefore} → {t.workbench.snapSimChange} / {t.workbench.snapSaveAfter}
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              Schema: netwatch.snapshot.v1 (JSON / SQLite-compatible)
            </div>
          </div>
        ) : diffRows.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
            {t.workbench.snapEmpty}
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2 px-3 font-medium">{t.workbench.snapColStatus}</th>
                <th className="py-2 px-3 font-medium">{t.workbench.snapColCategory}</th>
                <th className="py-2 px-3 font-medium">{t.workbench.snapColName}</th>
                <th className="py-2 px-3 font-medium">{t.workbench.snapColBefore}</th>
                <th className="py-2 px-3 font-medium">{t.workbench.snapColAfter}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {diffRows.map((row) => (
                <tr
                  key={row.key}
                  className={`transition-colors ${
                    row.status === 'new'
                      ? 'nw-diff-row-new'
                      : row.status === 'changed'
                        ? 'nw-diff-row-changed'
                        : row.status === 'removed'
                          ? 'nw-diff-row-removed'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td
                    className={`py-2 px-3 font-mono text-[11px] font-semibold whitespace-nowrap ${
                      row.status === 'new'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : row.status === 'changed'
                          ? 'text-amber-700 dark:text-amber-400'
                          : row.status === 'removed'
                            ? 'text-red-600 dark:text-red-400'
                            : 'text-slate-400'
                    }`}
                  >
                    {row.status === 'new' ? '+ NEW' : row.status === 'changed' ? '~ CHANGED' : row.status === 'removed' ? '- REMOVED' : 'UNCHANGED'}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {row.category}
                  </td>
                  <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100 max-w-[260px] truncate" title={row.name}>
                    {row.name}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 max-w-[240px] truncate" title={row.beforeValue}>
                    {row.beforeValue}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-800 dark:text-slate-200 max-w-[240px] truncate" title={row.afterValue}>
                    {row.afterValue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
