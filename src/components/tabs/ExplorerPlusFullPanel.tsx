import { Check, Columns2, Copy, Hash, Plus, Terminal, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { AdsStreamEntry, HashVerdict } from '../../data/diagnosticsV45Types';
import { useLocale } from '../../i18n/LocaleContext';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
  onRecordHash?: (entry: {
    sha256: string;
    path: string;
    name: string;
    verdict: HashVerdict;
    tag: string;
    sourceModule: string;
  }) => void;
  onTimelineEvent?: (category: 'file', action: string, target: string, severity: 'info' | 'warn' | 'alert') => void;
}

interface FsItem {
  id: string;
  name: string;
  size: string;
  attrs: string;
  md5: string;
  sha1: string;
  sha256: string;
  streams: AdsStreamEntry[];
}

const BOOKMARKS = [
  'C:\\Users\\User\\AppData\\Local\\Temp\\upd_cache',
  'C:\\Windows\\System32\\drivers\\etc',
  'C:\\Users\\User\\AppData\\Local\\NetWatchV4',
  'C:\\Users\\User\\Downloads',
];

const INITIAL_FILES: FsItem[] = [
  {
    id: 'f1',
    name: 'updater_helper.exe',
    size: '1.4 МБ',
    attrs: 'A · H',
    md5: 'd41d8cd98f00b204e9800998ecf8427e',
    sha1: 'da39a3ee5e6b4b0d3255bfef95601890afd80709',
    sha256: '9f8e7d6c5b4a3928172635445566778899aabbccddeeff001122334455667788',
    streams: [
      {
        name: 'Zone.Identifier',
        sizeBytes: 148,
        risk: 'warning',
        content:
          '[ZoneTransfer]\nZoneId=3\nReferrerUrl=https://cdn-sync-telemetry.example/drop\nHostUrl=https://cdn-sync-telemetry.example/bin/updater_helper.exe',
      },
      {
        name: 'cfg_payload',
        sizeBytes: 64,
        risk: 'suspicious',
        content: 'beacon=203.0.113.44:4444;jitter=15;persist=HKCU\\RunOnce',
      },
    ],
  },
  {
    id: 'f2',
    name: 'install_2026.log',
    size: '284 КБ',
    attrs: 'A',
    md5: '900150983cd24fb0d6963f7d28e17f72',
    sha1: 'a9993e364706816aba3e25717850c26c9cd0d89d',
    sha256: '3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d',
    streams: [
      {
        name: 'Zone.Identifier',
        sizeBytes: 72,
        risk: 'normal',
        content: '[ZoneTransfer]\nZoneId=3\nHostUrl=https://github.com/releases/download/log',
      },
    ],
  },
  {
    id: 'f3',
    name: 'netwatch.db',
    size: '3.8 МБ',
    attrs: 'A',
    md5: '098f6bcd4621d373cade4e832627b4f6',
    sha1: 'a94a8fe5ccb19ba61c4c0873d391e987982fbbd3',
    sha256: 'b1c2d3e4f5a60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
    streams: [],
  },
];

export const ExplorerPlusFullPanel: React.FC<TabProps> = ({
  onLog,
  onRequestConfirm,
  onRecordHash,
  onTimelineEvent,
}) => {
  const { t } = useLocale();
  const [tabs, setTabs] = useState([BOOKMARKS[0], BOOKMARKS[1]]);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [dualPane, setDualPane] = useState(true);
  const [files, setFiles] = useState<FsItem[]>(INITIAL_FILES);
  const [selectedId, setSelectedId] = useState(INITIAL_FILES[0].id);
  const [selectedStreamName, setSelectedStreamName] = useState<string>('Zone.Identifier');
  const [copiedSha, setCopiedSha] = useState(false);
  const [renameFrom, setRenameFrom] = useState('_2026');
  const [renameTo, setRenameTo] = useState('_backup');

  const selected = files.find((f) => f.id === selectedId) ?? files[0] ?? null;
  const activeDir = tabs[activeTabIdx] ?? BOOKMARKS[0];
  const activeStream =
    selected?.streams.find((s) => s.name === selectedStreamName) ?? selected?.streams[0] ?? null;

  const handleSelectFile = (file: FsItem) => {
    setSelectedId(file.id);
    setSelectedStreamName(file.streams[0]?.name ?? '');
    setCopiedSha(false);
  };

  const handleCopySha = (file: FsItem) => {
    navigator.clipboard?.writeText(file.sha256).catch(() => {});
    setCopiedSha(true);
    window.setTimeout(() => setCopiedSha(false), 1600);
    onRecordHash?.({
      sha256: file.sha256,
      path: `${activeDir}\\${file.name}`,
      name: file.name,
      verdict: file.streams.some((s) => s.risk === 'suspicious') ? 'Suspicious' : 'Unknown',
      tag: file.streams.length > 0 ? 'ADS detected' : 'Explorer',
      sourceModule: 'Файловий менеджер',
    });
    onLog('INFO', 'Файловий менеджер', `${t.diag.copied} SHA-256: ${file.name}`);
  };

  const handleDeleteStream = (file: FsItem, stream: AdsStreamEntry) => {
    onRequestConfirm(
      t.diag.adsConfirmTitle,
      `${t.diag.adsConfirmMsg}\n\n${file.name}:${stream.name} (${stream.sizeBytes} B)`,
      t.diag.adsDeleteBtn,
      () => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === file.id
              ? { ...f, streams: f.streams.filter((s) => s.name !== stream.name) }
              : f
          )
        );
        onLog('WARN', 'ADS', `Deleted NTFS stream ${file.name}:${stream.name}`);
        onTimelineEvent?.('file', `ADS stream deleted (${stream.name})`, `${activeDir}\\${file.name}:${stream.name}`, 'warn');
      }
    );
  };

  const handleShred = (file: FsItem) => {
    onRequestConfirm(
      'Безповоротне знищення (Shredder)',
      `Перезаписати «${file.name}» у 3 проходи випадковими байтами та видалити без можливості відновлення?`,
      'Знищити назавжди',
      () => {
        setFiles((prev) => prev.filter((f) => f.id !== file.id));
        onLog('ALERT', 'Файловий менеджер', `Shredder (3 проходи): знищено ${file.name}`);
        onTimelineEvent?.('file', 'File shredded (3 passes)', `${activeDir}\\${file.name}`, 'alert');
      }
    );
  };

  const handleBatchRename = () => {
    if (!renameFrom) return;
    let count = 0;
    setFiles((prev) =>
      prev.map((f) => {
        if (f.name.includes(renameFrom)) {
          count++;
          return { ...f, name: f.name.replace(renameFrom, renameTo) };
        }
        return f;
      })
    );
    onLog('INFO', 'Файловий менеджер', `Пакетне перейменування: змінено ${count} файлів.`);
  };

  return (
    <div className="flex flex-col h-full min-h-0 text-xs">
      {/* Tabs + Bookmarks + Shell Toolbar */}
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((dir, i) => (
            <button
              key={`${dir}-${i}`}
              type="button"
              onClick={() => setActiveTabIdx(i)}
              className={`px-2.5 py-1 rounded font-mono text-[11px] max-w-[200px] truncate transition-colors ${
                i === activeTabIdx
                  ? 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {dir.split('\\').pop() || dir}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTabs((prev) => [...prev, BOOKMARKS[prev.length % BOOKMARKS.length]])}
            className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500"
            title="Нова вкладка каталогу"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setDualPane((d) => !d)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[11px] font-medium whitespace-nowrap ${
              dualPane
                ? 'border-blue-600 text-blue-700 dark:text-sky-400 bg-blue-50/60 dark:bg-blue-950/40'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
            }`}
          >
            <Columns2 className="w-3 h-3" />
            <span>2 панелі</span>
          </button>
          <button
            type="button"
            onClick={() => onLog('INFO', 'Файловий менеджер', `cmd.exe /K cd /d "${activeDir}"`)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Terminal className="w-3 h-3" />
            <span>CMD</span>
          </button>
          <button
            type="button"
            onClick={() => onLog('WARN', 'Файловий менеджер', `PowerShell (Admin): Set-Location '${activeDir}'`)}
            className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            PS Admin
          </button>
        </div>
      </div>

      {/* Main Body */}
      <div className={`flex-1 min-h-0 grid grid-cols-1 ${dualPane ? 'lg:grid-cols-12' : ''}`}>
        <div className={`${dualPane ? 'lg:col-span-6 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800' : ''} overflow-auto flex flex-col`}>
          <div className="px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 text-[11px]">
            <span className="text-slate-500">Закладки:</span>
            {BOOKMARKS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() =>
                  setTabs((prev) => prev.map((tab, idx) => (idx === activeTabIdx ? b : tab)))
                }
                className="font-mono text-blue-600 dark:text-sky-400 hover:underline truncate max-w-[160px]"
              >
                {b.split('\\').pop()}
              </button>
            ))}
          </div>

          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-500">
                <th className="py-2 px-3 font-medium">Файл</th>
                <th className="py-2 px-2 font-medium text-right">Розмір</th>
                <th className="py-2 px-2 font-medium">Атрибути</th>
                <th className="py-2 px-3 font-medium">NTFS ADS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {files.map((f) => {
                const hasSuspicious = f.streams.some((s) => s.risk === 'suspicious');
                return (
                  <tr
                    key={f.id}
                    onClick={() => handleSelectFile(f)}
                    className={`cursor-pointer ${
                      selected?.id === f.id
                        ? 'bg-blue-50 dark:bg-blue-950/50'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono font-medium text-slate-900 dark:text-slate-100">{f.name}</td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">{f.size}</td>
                    <td className="py-2 px-2 font-mono text-[11px] text-slate-500">{f.attrs}</td>
                    <td
                      className={`py-2 px-3 font-mono text-[11px] whitespace-nowrap ${
                        hasSuspicious
                          ? 'text-red-600 dark:text-red-400 font-medium'
                          : f.streams.length > 0
                            ? 'text-amber-700 dark:text-amber-400 font-medium'
                            : 'text-slate-400'
                      }`}
                    >
                      {f.streams.length > 0
                        ? f.streams.map((s) => s.name).join(', ')
                        : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Batch Rename Footer */}
          <div className="mt-auto px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-500">Пакетна заміна:</span>
            <input
              type="text"
              value={renameFrom}
              onChange={(e) => setRenameFrom(e.target.value)}
              className="w-24 px-2 py-1 font-mono text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <span>→</span>
            <input
              type="text"
              value={renameTo}
              onChange={(e) => setRenameTo(e.target.value)}
              className="w-24 px-2 py-1 font-mono text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              type="button"
              onClick={handleBatchRename}
              className="px-2.5 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Перейменувати
            </button>
          </div>
        </div>

        {/* Right Pane: Checksums + Copy SHA-256 + NTFS ADS Inspector + Shredder */}
        {dualPane && (
          <aside className="lg:col-span-6 p-4 overflow-y-auto bg-slate-50/60 dark:bg-slate-950/60 space-y-4">
            {!selected ? (
              <div className="text-slate-500">Немає вибраного файлу.</div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold font-mono text-slate-900 dark:text-slate-100">
                      {selected.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {activeDir} · {selected.size}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopySha(selected)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium whitespace-nowrap"
                    >
                      {copiedSha ? (
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedSha ? t.diag.copied : t.diag.copySha}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShred(selected)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white font-medium whitespace-nowrap"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Shredder (3x)</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 font-mono text-[10.5px]">
                  <div className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 break-all">
                    <span className="text-slate-400">MD5: </span>{selected.md5}
                  </div>
                  <div className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 break-all">
                    <span className="text-slate-400">SHA-1: </span>{selected.sha1}
                  </div>
                  <div className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 break-all">
                    <span className="text-slate-400">SHA-256: </span>{selected.sha256}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onRecordHash?.({
                      sha256: selected.sha256,
                      path: `${activeDir}\\${selected.name}`,
                      name: selected.name,
                      verdict: selected.streams.some((s) => s.risk === 'suspicious') ? 'Suspicious' : 'Unknown',
                      tag: selected.streams.length > 0 ? 'ADS detected' : 'Explorer',
                      sourceModule: 'Файловий менеджер',
                    });
                    onLog('INFO', 'Файловий менеджер', `Перевірено MD5/SHA-1/SHA-256 для ${selected.name}`);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  <Hash className="w-3 h-3" />
                  <span>Записати хеш у історію</span>
                </button>

                {/* NTFS ADS Checker */}
                <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {t.diag.adsTitle} ({selected.streams.length})
                    </span>
                  </div>

                  {selected.streams.length === 0 ? (
                    <div className="text-[11px] text-slate-500">{t.diag.adsEmpty}</div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5">
                        {selected.streams.map((stream) => {
                          const isSelected = activeStream?.name === stream.name;
                          return (
                            <button
                              key={stream.name}
                              type="button"
                              onClick={() => setSelectedStreamName(stream.name)}
                              className={`px-2.5 py-1 rounded border font-mono text-[11px] transition-colors ${
                                isSelected
                                  ? 'border-slate-900 dark:border-blue-500 bg-slate-900 dark:bg-blue-600 text-white'
                                  : stream.risk === 'suspicious'
                                    ? 'border-red-300 dark:border-red-900 bg-red-50/70 dark:bg-red-950/30 text-red-700 dark:text-red-300'
                                    : 'border-amber-300 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300'
                              }`}
                            >
                              :{stream.name} ({stream.sizeBytes} B)
                            </button>
                          );
                        })}
                      </div>

                      {activeStream ? (
                        <div className="space-y-2">
                          <pre className="p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-[11px] whitespace-pre-wrap break-all text-slate-800 dark:text-slate-200">
                            {activeStream.content}
                          </pre>
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleDeleteStream(selected, activeStream)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-red-300 dark:border-red-900/70 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 font-medium"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>{t.diag.adsDeleteBtn} (:{activeStream.name})</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-500">{t.diag.adsInspectHint}</div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};
