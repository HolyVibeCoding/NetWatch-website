import { Download, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { TimelineCategory, TimelineEvent } from '../../data/diagnosticsV45Types';
import { triggerTextDownload } from '../../data/securityWorkbenchTypes';
import { useLocale } from '../../i18n/LocaleContext';

interface TimelinePanelProps {
  events: TimelineEvent[];
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = ({ events, onLog }) => {
  const { t } = useLocale();
  const [search, setSearch] = useState('');
  const [pidFilter, setPidFilter] = useState('');
  const [category, setCategory] = useState<TimelineCategory | 'all'>('all');

  const uniquePids = useMemo(() => {
    const map = new Map<number, string>();
    for (const ev of events) {
      if (ev.pid > 0 && !map.has(ev.pid)) map.set(ev.pid, ev.processName);
    }
    return Array.from(map.entries()).slice(0, 6);
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const pidRaw = pidFilter.trim();
    return events.filter((ev) => {
      if (category !== 'all' && ev.category !== category) return false;
      if (pidRaw && !String(ev.pid).includes(pidRaw)) return false;
      if (!q) return true;
      return (
        ev.processName.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q) ||
        ev.target.toLowerCase().includes(q) ||
        String(ev.pid).includes(q)
      );
    });
  }, [events, search, pidFilter, category]);

  const categoryLabel = (c: TimelineCategory): string => {
    if (c === 'process') return t.diag.timelineCatProcess;
    if (c === 'network') return t.diag.timelineCatNetwork;
    if (c === 'registry') return t.diag.timelineCatRegistry;
    return t.diag.timelineCatFile;
  };

  const handleExport = () => {
    triggerTextDownload(
      'netwatch-timeline.json',
      JSON.stringify({ schema: 'netwatch.timeline.v1', exportedAtUtc: new Date().toISOString(), events: filtered }, null, 2),
      'application/json;charset=utf-8'
    );
    onLog('INFO', 'Timeline', `Exported ${filtered.length} chronological events.`);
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
              placeholder={t.diag.timelineSearchPlaceholder}
              className="w-52 sm:w-60 pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={pidFilter}
            onChange={(e) => setPidFilter(e.target.value)}
            placeholder={t.diag.timelinePidPlaceholder}
            className="w-24 px-2.5 py-1.5 font-mono text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TimelineCategory | 'all')}
            className="px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
          >
            <option value="all">{t.diag.timelineCatAll}</option>
            <option value="process">{t.diag.timelineCatProcess}</option>
            <option value="network">{t.diag.timelineCatNetwork}</option>
            <option value="registry">{t.diag.timelineCatRegistry}</option>
            <option value="file">{t.diag.timelineCatFile}</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.diag.timelineExport}</span>
        </button>
      </div>

      {/* Quick PID filter strip */}
      <div className="px-4 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2 text-slate-500 dark:text-slate-400">
          <span>{t.diag.timelineTitle}</span>
          {uniquePids.length > 0 && (
            <>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <button
                type="button"
                onClick={() => setPidFilter('')}
                className={`font-mono hover:underline ${
                  !pidFilter ? 'text-slate-900 dark:text-slate-100 font-semibold' : 'text-slate-500'
                }`}
              >
                ALL
              </button>
              {uniquePids.map(([pid, name]) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => setPidFilter(pidFilter === String(pid) ? '' : String(pid))}
                  className={`font-mono hover:underline ${
                    pidFilter === String(pid)
                      ? 'text-blue-700 dark:text-sky-400 font-semibold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {name}:{pid}
                </button>
              ))}
            </>
          )}
        </div>
        <span className="font-mono tabular-nums text-slate-500">{filtered.length}/{events.length}</span>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-2 px-3 font-medium">{t.diag.timelineColTime}</th>
              <th className="py-2 px-3 font-medium text-right">{t.diag.timelineColPid}</th>
              <th className="py-2 px-3 font-medium">{t.diag.timelineColProcess}</th>
              <th className="py-2 px-3 font-medium">{t.diag.timelineColCat}</th>
              <th className="py-2 px-3 font-medium">{t.diag.timelineColAction}</th>
              <th className="py-2 px-3 font-medium">{t.diag.timelineColTarget}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                  {t.diag.timelineEmpty}
                </td>
              </tr>
            ) : (
              filtered.map((ev) => (
                <tr
                  key={ev.id}
                  onClick={() => setPidFilter(pidFilter === String(ev.pid) ? '' : String(ev.pid))}
                  className={`cursor-pointer transition-colors ${
                    ev.severity === 'alert'
                      ? 'bg-red-50/35 dark:bg-red-950/15 hover:bg-red-50/60 dark:hover:bg-red-950/25'
                      : ev.severity === 'warn'
                        ? 'bg-amber-50/30 dark:bg-amber-950/10 hover:bg-amber-50/50 dark:hover:bg-amber-950/20'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <td className="py-2 px-3 font-mono text-[11px] tabular-nums text-slate-500 whitespace-nowrap">
                    {ev.timestamp}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] tabular-nums text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {ev.pid || '—'}
                  </td>
                  <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {ev.processName}
                  </td>
                  <td
                    className={`py-2 px-3 font-mono text-[11px] whitespace-nowrap font-medium ${
                      ev.category === 'network'
                        ? 'text-blue-700 dark:text-sky-400'
                        : ev.category === 'registry'
                          ? 'text-red-600 dark:text-red-400'
                          : ev.category === 'file'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {categoryLabel(ev.category)}
                  </td>
                  <td
                    className={`py-2 px-3 font-medium whitespace-nowrap ${
                      ev.severity === 'alert'
                        ? 'text-red-600 dark:text-red-400'
                        : ev.severity === 'warn'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {ev.action}
                  </td>
                  <td className="py-2 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300 break-all">
                    {ev.target}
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
