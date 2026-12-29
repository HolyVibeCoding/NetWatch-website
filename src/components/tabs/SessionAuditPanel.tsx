import { Check, Copy, Download, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { triggerTextDownload } from '../../data/securityWorkbenchTypes';
import {
  AuditActionType,
  redactSensitiveText,
  SessionAuditEntry,
} from '../../data/workbenchV5Types';
import { useLocale } from '../../i18n/LocaleContext';

interface SessionAuditPanelProps {
  entries: SessionAuditEntry[];
  privacyMask: boolean;
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
}

const TYPE_OPTIONS: Array<AuditActionType | 'all'> = [
  'all',
  'filter',
  'export',
  'confirm',
  'safemode',
  'ioc',
  'quarantine',
  'ui',
];

export const SessionAuditPanel: React.FC<SessionAuditPanelProps> = ({
  entries,
  privacyMask,
  onLog,
}) => {
  const { t } = useLocale();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<AuditActionType | 'all'>('all');
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (typeFilter !== 'all' && e.type !== typeFilter) return false;
      if (!q) return true;
      return (
        e.action.toLowerCase().includes(q) ||
        e.detail.toLowerCase().includes(q) ||
        e.type.toLowerCase().includes(q)
      );
    });
  }, [entries, search, typeFilter]);

  const handleCopyForCase = () => {
    const text = filtered
      .map(
        (e) =>
          `[${e.timestamp}] [${e.type.toUpperCase()}] ${e.action} — ${redactSensitiveText(e.detail, privacyMask)}`
      )
      .join('\n');
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
    onLog('INFO', 'AuditLog', `Copied ${filtered.length} operator actions for incident case.`);
  };

  const handleExport = () => {
    const payload = filtered.map((e) => ({
      ...e,
      detail: redactSensitiveText(e.detail, privacyMask),
    }));
    triggerTextDownload(
      'netwatch-session-audit.json',
      JSON.stringify({ schema: 'netwatch.audit.v1', privacyMasked: privacyMask, entries: payload }, null, 2),
      'application/json;charset=utf-8'
    );
    onLog('INFO', 'AuditLog', `Exported ${payload.length} audit entries.`);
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
              placeholder={t.v5.auditSearchPlaceholder}
              className="w-52 sm:w-60 pl-8 pr-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as AuditActionType | 'all')}
            className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'all' ? t.v5.auditAllTypes : opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyForCase}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? t.v5.auditCopied : t.v5.auditCopyCase}</span>
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.v5.auditExport}</span>
          </button>
        </div>
      </div>

      <div className="px-4 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex items-center justify-between text-[11px] text-slate-500">
        <span>{t.v5.auditTitle}</span>
        <span className="font-mono tabular-nums">{filtered.length}/{entries.length}</span>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-2 px-3 font-medium">Time</th>
              <th className="py-2 px-3 font-medium">Type</th>
              <th className="py-2 px-3 font-medium">Action</th>
              <th className="py-2 px-3 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono text-[11px]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-12 px-4 text-center font-sans text-slate-500">
                  {t.v5.auditEmpty}
                </td>
              </tr>
            ) : (
              filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 px-3 tabular-nums text-slate-500 whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td
                    className={`py-2 px-3 uppercase font-semibold whitespace-nowrap ${
                      entry.type === 'safemode' || entry.type === 'confirm'
                        ? 'text-amber-700 dark:text-amber-400'
                        : entry.type === 'quarantine'
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {entry.type}
                  </td>
                  <td className="py-2 px-3 font-sans font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {entry.action}
                  </td>
                  <td className="py-2 px-3 text-slate-600 dark:text-slate-300 break-all">
                    {redactSensitiveText(entry.detail, privacyMask)}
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
