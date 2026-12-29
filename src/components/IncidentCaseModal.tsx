import { Download, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { MockConnection } from '../data/projectTypes';
import {
  buildIncidentCaseExports,
  IocMatch,
  triggerTextDownload,
} from '../data/securityWorkbenchTypes';
import { useLocale } from '../i18n/LocaleContext';

interface IncidentCaseModalProps {
  open: boolean;
  connection: MockConnection | null;
  iocMatches: IocMatch[];
  initialTags?: string;
  initialNotes?: string;
  onClose: () => void;
  onExported: (format: 'json' | 'md', filename: string) => void;
}

export const IncidentCaseModal: React.FC<IncidentCaseModalProps> = ({
  open,
  connection,
  iocMatches,
  initialTags,
  initialNotes,
  onClose,
  onExported,
}) => {
  const { lang, t } = useLocale();
  const [tagsText, setTagsText] = useState('triage, review');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setTagsText(initialTags && initialTags.trim() ? initialTags : 'triage, review');
      setNotes(initialNotes ?? '');
    }
  }, [open, connection?.id, initialTags, initialNotes]);

  const parsedTags = useMemo(
    () =>
      tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [tagsText]
  );

  if (!open || !connection) return null;

  const exportsData = buildIncidentCaseExports(connection, iocMatches, parsedTags, notes, lang);

  const downloadJson = () => {
    const filename = `${exportsData.fileStem}.json`;
    triggerTextDownload(filename, exportsData.json, 'application/json;charset=utf-8');
    onExported('json', filename);
  };

  const downloadMd = () => {
    const filename = `${exportsData.fileStem}.md`;
    triggerTextDownload(filename, exportsData.markdown, 'text/markdown;charset=utf-8');
    onExported('md', filename);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.workbench.caseModalTitle}
            </h3>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {connection.processName} (PID {connection.pid}) · {connection.remoteAddress}:
              {connection.remotePort}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-[11px]">
            <div>
              <span className="text-slate-500">SHA-256: </span>
              <span className="text-slate-800 dark:text-slate-200 break-all">
                {connection.sha256.slice(0, 28)}…
              </span>
            </div>
            <div>
              <span className="text-slate-500">IOC: </span>
              <span
                className={
                  iocMatches.length > 0
                    ? 'text-red-600 dark:text-red-400 font-semibold'
                    : 'text-emerald-700 dark:text-emerald-400'
                }
              >
                {iocMatches.length > 0
                  ? iocMatches.map((m) => `${m.risk}: ${m.pattern}`).join(' · ')
                  : '0'}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-slate-700 dark:text-slate-300">
              {t.workbench.caseTagsLabel}
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-medium text-slate-700 dark:text-slate-300">
              {t.workbench.caseNotesLabel}
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.workbench.caseNotesPlaceholder}
              className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 resize-none"
            />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {t.workbench.cancel}
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={downloadMd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Markdown</span>
          </button>
        </div>
      </div>
    </div>
  );
};
