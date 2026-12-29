import { Check, Copy, Download, Search, Trash2, Upload } from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { HashHistoryEntry, HashVerdict } from '../../data/diagnosticsV45Types';
import { triggerTextDownload } from '../../data/securityWorkbenchTypes';
import { useLocale } from '../../i18n/LocaleContext';

interface HashHistoryPanelProps {
  entries: HashHistoryEntry[];
  onChangeEntries: (next: HashHistoryEntry[]) => void;
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

const VERDICT_OPTIONS: HashVerdict[] = ['Unknown', 'Clean', 'Suspicious', 'Malicious'];

export const HashHistoryPanel: React.FC<HashHistoryPanelProps> = ({
  entries,
  onChangeEntries,
  onLog,
  onRequestConfirm,
}) => {
  const { t } = useLocale();
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<HashVerdict | 'All'>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((item) => {
      if (verdictFilter !== 'All' && item.verdict !== verdictFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.path.toLowerCase().includes(q) ||
        item.sha256.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.sourceModule.toLowerCase().includes(q)
      );
    });
  }, [entries, search, verdictFilter]);

  const handleCopy = (item: HashHistoryEntry) => {
    navigator.clipboard?.writeText(item.sha256).catch(() => {});
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1500);
    onLog('INFO', 'HashHistory', `${t.diag.copied}: ${item.name} (${item.sha256.slice(0, 16)}…)`);
  };

  const handleUpdateVerdict = (id: string, verdict: HashVerdict) => {
    onChangeEntries(entries.map((e) => (e.id === id ? { ...e, verdict } : e)));
    onLog('INFO', 'HashHistory', `Verdict updated → ${verdict}`);
  };

  const handleUpdateTag = (id: string, tag: string) => {
    onChangeEntries(entries.map((e) => (e.id === id ? { ...e, tag } : e)));
  };

  const handleExportJson = () => {
    triggerTextDownload(
      'netwatch-hash-history.json',
      JSON.stringify({ schema: 'netwatch.hashhistory.v1', exportedAtUtc: new Date().toISOString(), entries }, null, 2),
      'application/json;charset=utf-8'
    );
    onLog('INFO', 'HashHistory', `Exported ${entries.length} cached SHA-256 entries.`);
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list: HashHistoryEntry[] = Array.isArray(parsed)
          ? parsed
          : Array.isArray(parsed?.entries)
            ? parsed.entries
            : [];
        if (list.length === 0) throw new Error('Empty or invalid hash history JSON');
        onRequestConfirm(
          t.diag.hashImport,
          `${t.diag.hashTitle}: ${list.length}`,
          t.diag.hashImport,
          () => {
            onChangeEntries(list);
            onLog('INFO', 'HashHistory', `Imported ${list.length} hash history entries.`);
          }
        );
      } catch (err) {
        onLog('ALERT', 'HashHistory', `Import failed: ${String(err)}`);
      }
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    onRequestConfirm(
      t.diag.hashClearConfirmTitle,
      t.diag.hashClearConfirmMsg,
      t.diag.hashClear,
      () => {
        onChangeEntries([]);
        onLog('WARN', 'HashHistory', 'Cleared local SHA-256 history.');
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0 text-xs">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.diag.hashSearchPlaceholder}
              className="w-56 sm:w-64 pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <select
            value={verdictFilter}
            onChange={(e) => setVerdictFilter(e.target.value as HashVerdict | 'All')}
            className="px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          >
            <option value="All">{t.diag.hashAllVerdicts}</option>
            {VERDICT_OPTIONS.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.diag.hashExport}</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.diag.hashImport}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleImportJson(f);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={handleClear}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-40 whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.diag.hashClear}</span>
          </button>
        </div>
      </div>

      <div className="px-4 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span>{t.diag.hashTitle}</span>
        <span className="font-mono tabular-nums">{filtered.length}/{entries.length}</span>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-2 px-3 font-medium">{t.diag.hashColFile}</th>
              <th className="py-2 px-3 font-medium">{t.diag.hashColSha}</th>
              <th className="py-2 px-3 font-medium">{t.diag.hashColVerdict}</th>
              <th className="py-2 px-3 font-medium">{t.diag.hashColTag}</th>
              <th className="py-2 px-3 font-medium">{t.diag.hashColSource}</th>
              <th className="py-2 px-3 font-medium text-right">{t.diag.hashColDate}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                  {t.diag.hashEmpty}
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 min-w-[200px]">
                    <div className="font-medium text-slate-900 dark:text-slate-100">{item.name}</div>
                    <div className="font-mono text-[10.5px] text-slate-500 truncate max-w-[260px]" title={item.path}>
                      {item.path}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="text-slate-700 dark:text-slate-300" title={item.sha256}>
                        {item.sha256.slice(0, 14)}…{item.sha256.slice(-6)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        title={t.diag.copySha}
                        className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <select
                      value={item.verdict}
                      onChange={(e) => handleUpdateVerdict(item.id, e.target.value as HashVerdict)}
                      className={`px-2 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 ${
                        item.verdict === 'Malicious'
                          ? 'text-red-600 dark:text-red-400'
                          : item.verdict === 'Suspicious'
                            ? 'text-amber-700 dark:text-amber-400'
                            : item.verdict === 'Clean'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {VERDICT_OPTIONS.map((v) => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      value={item.tag}
                      onChange={(e) => handleUpdateTag(item.id, e.target.value)}
                      className="w-32 px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {item.sourceModule}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] tabular-nums text-right text-slate-500 whitespace-nowrap">
                    {item.checkedAtUtc.replace('T', ' ').slice(0, 19)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
