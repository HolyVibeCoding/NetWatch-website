import { Download, FlaskConical, Plus, Trash2, Upload } from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import { MockConnection, MockLogEntry } from '../../data/projectTypes';
import {
  IocRiskLevel,
  IocRule,
  IocRuleType,
  matchConnectionIoc,
  triggerTextDownload,
} from '../../data/securityWorkbenchTypes';
import { useLocale } from '../../i18n/LocaleContext';

interface IocRulesPanelProps {
  rules: IocRule[];
  connections?: MockConnection[];
  logs?: MockLogEntry[];
  onChangeRules: (next: IocRule[]) => void;
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

export const IocRulesPanel: React.FC<IocRulesPanelProps> = ({
  rules,
  connections = [],
  logs = [],
  onChangeRules,
  onLog,
  onRequestConfirm,
}) => {
  const { t } = useLocale();
  const [type, setType] = useState<IocRuleType>('domain');
  const [risk, setRisk] = useState<IocRiskLevel>('High');
  const [pattern, setPattern] = useState('');
  const [note, setNote] = useState('');
  const [sandboxTested, setSandboxTested] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const dryRunResults = useMemo(() => {
    const cleaned = pattern.trim();
    if (!cleaned) return { connHits: [] as MockConnection[], logHits: [] as MockLogEntry[] };
    const draftRule: IocRule = {
      id: 'sandbox-draft',
      type,
      pattern: cleaned,
      risk,
      note,
      enabled: true,
    };
    const connHits = connections.filter((c) => matchConnectionIoc(c, [draftRule]).length > 0);
    const low = cleaned.toLowerCase();
    const logHits = logs.filter(
      (l) => l.message.toLowerCase().includes(low) || l.source.toLowerCase().includes(low)
    );
    return { connHits, logHits };
  }, [pattern, type, risk, note, connections, logs]);

  const handleAdd = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = pattern.trim();
    if (!cleaned) return;
    const rule: IocRule = {
      id: `ioc-${Date.now()}`,
      type,
      pattern: cleaned,
      risk,
      note: note.trim(),
      enabled: true,
    };
    onChangeRules([rule, ...rules]);
    setPattern('');
    setNote('');
    setSandboxTested(false);
    onLog('INFO', 'IOC', `Added rule [${risk}] ${type}: ${cleaned}`);
  };

  const handleDelete = (rule: IocRule) => {
    onRequestConfirm(
      t.workbench.iocDelete,
      `Delete local IOC rule "${rule.pattern}" (${rule.type}, ${rule.risk})?`,
      t.workbench.iocDelete,
      () => {
        onChangeRules(rules.filter((r) => r.id !== rule.id));
        onLog('WARN', 'IOC', `Deleted rule: ${rule.pattern}`);
      }
    );
  };

  const handleExport = () => {
    triggerTextDownload(
      'netwatch-v4-ioc-rules.json',
      JSON.stringify(rules, null, 2),
      'application/json;charset=utf-8'
    );
    onLog('INFO', 'IOC', `Exported ${rules.length} IOC rules to JSON.`);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as IocRule[];
        if (!Array.isArray(parsed)) {
          onLog('ALERT', 'IOC', 'Invalid IOC JSON format (expected array).');
          return;
        }
        onRequestConfirm(
          t.workbench.iocImport,
          `Replace current ${rules.length} IOC rules with ${parsed.length} imported rules?`,
          t.workbench.iocImport,
          () => {
            onChangeRules(parsed);
            onLog('INFO', 'IOC', `Imported ${parsed.length} IOC rules.`);
          }
        );
      } catch {
        onLog('ALERT', 'IOC', 'Failed to parse IOC rules JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900">
        <div className="text-xs font-medium text-slate-800 dark:text-slate-100">
          {t.workbench.iocTitle}{' '}
          <span className="font-mono text-slate-400 tabular-nums">({rules.length})</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.workbench.iocExport}</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.workbench.iocImport}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {/* Add Rule Form + Dry-Run Sandbox trigger */}
      <form
        onSubmit={handleAdd}
        className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex flex-wrap items-center gap-2 text-xs"
      >
        <select
          value={type}
          onChange={(e) => setType(e.target.value as IocRuleType)}
          className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
        >
          <option value="domain">domain</option>
          <option value="ip">ip</option>
          <option value="path">path</option>
          <option value="sha256">sha256</option>
        </select>
        <select
          value={risk}
          onChange={(e) => setRisk(e.target.value as IocRiskLevel)}
          className="px-2 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
        >
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
        <input
          type="text"
          value={pattern}
          onChange={(e) => {
            setPattern(e.target.value);
            if (!e.target.value.trim()) setSandboxTested(false);
          }}
          placeholder={t.workbench.iocPatternPlaceholder}
          className="flex-1 min-w-[200px] px-2.5 py-1.5 font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t.workbench.iocNotePlaceholder}
          className="flex-1 min-w-[160px] px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={() => setSandboxTested(true)}
          disabled={!pattern.trim()}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 whitespace-nowrap"
        >
          <FlaskConical className="w-3.5 h-3.5" />
          <span>{t.v5.sandboxTestBtn}</span>
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-3 py-1.5 font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{t.workbench.iocAddBtn}</span>
        </button>
      </form>

      {/* Rule Sandbox Dry-Run Results */}
      {sandboxTested && pattern.trim() && (
        <div className="px-4 py-2.5 border-b border-amber-300/60 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20 text-xs space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-medium text-amber-900 dark:text-amber-200">
              {t.v5.sandboxTitle} — <span className="font-mono">{type}:{pattern.trim()}</span>
            </div>
            <button
              type="button"
              onClick={() => handleAdd()}
              className="text-[11px] font-semibold text-blue-700 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              {t.v5.sandboxApplyBtn}
            </button>
          </div>
          {dryRunResults.connHits.length === 0 && dryRunResults.logHits.length === 0 ? (
            <div className="text-[11px] text-slate-500">{t.v5.sandboxNoMatches}</div>
          ) : (
            <div className="space-y-1 font-mono text-[11px] text-slate-800 dark:text-slate-200">
              <div className="font-sans text-[11px] text-slate-600 dark:text-slate-400">
                {t.v5.sandboxMatchedLabel} {dryRunResults.connHits.length} conn · {dryRunResults.logHits.length} logs
              </div>
              {dryRunResults.connHits.slice(0, 4).map((c) => (
                <div key={c.id} className="truncate">
                  • [NET] {c.processName} (PID {c.pid}) → {c.remoteAddress}:{c.remotePort} ({c.domain})
                </div>
              ))}
              {dryRunResults.logHits.slice(0, 3).map((l) => (
                <div key={l.id} className="truncate text-slate-600 dark:text-slate-400">
                  • [LOG] {l.source}: {l.message}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-2 px-3 w-10"></th>
              <th className="py-2 px-3 font-medium">Type</th>
              <th className="py-2 px-3 font-medium">Pattern</th>
              <th className="py-2 px-3 font-medium">Risk</th>
              <th className="py-2 px-3 font-medium">Note</th>
              <th className="py-2 px-3 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {rules.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="py-2 px-3">
                  <input
                    type="checkbox"
                    checked={r.enabled}
                    onChange={() =>
                      onChangeRules(
                        rules.map((x) => (x.id === r.id ? { ...x, enabled: !x.enabled } : x))
                      )
                    }
                    className="accent-blue-600"
                  />
                </td>
                <td className="py-2 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {r.type}
                </td>
                <td className="py-2 px-3 font-mono text-[11.5px] text-slate-900 dark:text-slate-100 max-w-[260px] truncate" title={r.pattern}>
                  {r.pattern}
                </td>
                <td
                  className={`py-2 px-3 font-semibold whitespace-nowrap ${
                    r.risk === 'Critical'
                      ? 'text-red-600 dark:text-red-400'
                      : r.risk === 'High'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {r.risk}
                </td>
                <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{r.note || '—'}</td>
                <td className="py-2 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(r)}
                    className="inline-flex items-center gap-1 text-xs text-red-600 dark:text-red-400 hover:underline whitespace-nowrap"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{t.workbench.iocDelete}</span>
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
