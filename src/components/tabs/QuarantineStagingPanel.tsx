import { Download, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { triggerTextDownload } from '../../data/securityWorkbenchTypes';
import {
  QuarantineItemType,
  QuarantineStageItem,
  redactSensitiveText,
} from '../../data/workbenchV5Types';
import { useLocale } from '../../i18n/LocaleContext';

interface QuarantineStagingPanelProps {
  items: QuarantineStageItem[];
  privacyMask: boolean;
  onChangeItems: (next: QuarantineStageItem[]) => void;
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

export const QuarantineStagingPanel: React.FC<QuarantineStagingPanelProps> = ({
  items,
  privacyMask,
  onChangeItems,
  onLog,
  onRequestConfirm,
}) => {
  const { t } = useLocale();
  const [type, setType] = useState<QuarantineItemType>('file');
  const [label, setLabel] = useState('');
  const [target, setTarget] = useState('');
  const [reason, setReason] = useState('');

  const checkedCount = items.filter((i) => i.checked).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target.trim()) return;
    const item: QuarantineStageItem = {
      id: `qs-${Date.now()}`,
      type,
      label: label.trim() || target.trim().split('\\').pop() || target.trim(),
      target: target.trim(),
      reason: reason.trim() || 'Manual review',
      checked: true,
      addedAtUtc: new Date().toISOString(),
    };
    onChangeItems([item, ...items]);
    setLabel('');
    setTarget('');
    setReason('');
    onLog('INFO', 'Quarantine', `Staged ${item.type}: ${item.label}`);
  };

  const handleExportJson = () => {
    const selected = items.filter((i) => i.checked);
    const payload = selected.map((i) => ({
      ...i,
      target: redactSensitiveText(i.target, privacyMask),
    }));
    triggerTextDownload(
      'netwatch-quarantine-staging.json',
      JSON.stringify({ schema: 'netwatch.quarantine.v1', privacyMasked: privacyMask, items: payload }, null, 2),
      'application/json;charset=utf-8'
    );
    onLog('INFO', 'Quarantine', `Exported ${payload.length} staged items (JSON).`);
  };

  const handleExportMd = () => {
    const selected = items.filter((i) => i.checked);
    const lines = [
      '# NetWatch v4 — Quarantine Staging Checklist',
      '',
      ...selected.map(
        (i) =>
          `- [ ] **${i.type.toUpperCase()}** \`${i.label}\` — \`${redactSensitiveText(i.target, privacyMask)}\` (${i.reason})`
      ),
      '',
    ];
    triggerTextDownload('netwatch-quarantine-staging.md', lines.join('\n'), 'text/markdown;charset=utf-8');
    onLog('INFO', 'Quarantine', `Exported ${selected.length} staged items (Markdown).`);
  };

  const handleRemove = (item: QuarantineStageItem) => {
    onRequestConfirm(
      t.v5.quarantineRemoveBtn,
      `${t.v5.quarantineTitle}\n\n${item.label} — ${item.target}`,
      t.v5.quarantineRemoveBtn,
      () => {
        onChangeItems(items.filter((i) => i.id !== item.id));
        onLog('WARN', 'Quarantine', `Removed from staging: ${item.label}`);
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0 text-xs">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <div className="font-medium text-slate-900 dark:text-slate-100">
          {t.v5.quarantineTitle}{' '}
          <span className="font-mono text-slate-400 tabular-nums">({checkedCount}/{items.length})</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={checkedCount === 0}
            onClick={handleExportJson}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.v5.quarantineExportJson}</span>
          </button>
          <button
            type="button"
            disabled={checkedCount === 0}
            onClick={handleExportMd}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.v5.quarantineExportMd}</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex flex-wrap items-center gap-2"
      >
        <select
          value={type}
          onChange={(e) => setType(e.target.value as QuarantineItemType)}
          className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="file">file</option>
          <option value="registry">registry</option>
          <option value="process">process</option>
        </select>
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t.v5.quarantineLabelPlaceholder}
          className="w-40 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        />
        <input
          type="text"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder={t.v5.quarantineTargetPlaceholder}
          className="flex-1 min-w-[200px] px-2.5 py-1.5 font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        />
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t.v5.quarantineReasonPlaceholder}
          className="w-44 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-3 py-1.5 font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.v5.quarantineAddBtn}</span>
        </button>
      </form>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
            <tr>
              <th className="py-2 px-3 w-10" />
              <th className="py-2 px-3 font-medium">Type</th>
              <th className="py-2 px-3 font-medium">Item</th>
              <th className="py-2 px-3 font-medium">Target</th>
              <th className="py-2 px-3 font-medium">Reason</th>
              <th className="py-2 px-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                  {t.v5.quarantineEmpty}
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() =>
                        onChangeItems(
                          items.map((x) => (x.id === item.id ? { ...x, checked: !x.checked } : x))
                        )
                      }
                      className="accent-blue-600"
                    />
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] uppercase text-slate-500 whitespace-nowrap">
                    {item.type}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {item.label}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 break-all">
                    {redactSensitiveText(item.target, privacyMask)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                    {item.reason}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{t.v5.quarantineRemoveBtn}</span>
                    </button>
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
