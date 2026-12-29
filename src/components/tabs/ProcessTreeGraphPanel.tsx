import { FileWarning, GitBranch, Globe, ShieldAlert, ShieldOff } from 'lucide-react';
import React, { useMemo } from 'react';
import { MockConnection } from '../../data/projectTypes';
import { redactSensitiveText } from '../../data/workbenchV5Types';
import { useLocale } from '../../i18n/LocaleContext';

interface ProcessTreeGraphPanelProps {
  connections: MockConnection[];
  privacyMask: boolean;
  onStageConnection: (conn: MockConnection) => void;
  onSelectConnection: (conn: MockConnection) => void;
}

interface TreeGroup {
  parentName: string;
  parentPid: number;
  children: MockConnection[];
}

export const ProcessTreeGraphPanel: React.FC<ProcessTreeGraphPanelProps> = ({
  connections,
  privacyMask,
  onStageConnection,
  onSelectConnection,
}) => {
  const { t } = useLocale();

  const groups = useMemo<TreeGroup[]>(() => {
    const map = new Map<string, TreeGroup>();
    for (const c of connections) {
      const key = `${c.parentName}:${c.parentPid}`;
      const existing = map.get(key);
      if (existing) existing.children.push(c);
      else map.set(key, { parentName: c.parentName, parentPid: c.parentPid, children: [c] });
    }
    return Array.from(map.values()).sort((a, b) => b.children.length - a.children.length);
  }, [connections]);

  return (
    <div className="flex flex-col h-full min-h-0 text-xs">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
          <GitBranch className="w-3.5 h-3.5 opacity-75" />
          <span>{t.v5.graphTitle}</span>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{t.v5.graphHint}</span>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {groups.map((grp) => (
          <div
            key={`${grp.parentName}-${grp.parentPid}`}
            className="nw-surface-card border rounded-lg overflow-hidden"
          >
            <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-between gap-2">
              <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {grp.parentName}{' '}
                <span className="text-slate-400 font-normal">PID {grp.parentPid}</span>
              </div>
              <span className="text-[11px] text-slate-500 tabular-nums">
                {grp.children.length} child
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {grp.children.map((conn) => {
                const isTemp =
                  conn.flags.includes('TEMP_PATH') ||
                  conn.flags.includes('APPDATA_PATH') ||
                  conn.executablePath.toLowerCase().includes('\\temp\\');
                const isAlert =
                  conn.flags.includes('PARENT_ALERT') || !conn.isSigned || isTemp;

                return (
                  <div
                    key={conn.id}
                    onClick={() => onSelectConnection(conn)}
                    className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isAlert
                        ? 'bg-red-50/35 dark:bg-red-950/15 hover:bg-red-50/60 dark:hover:bg-red-950/25'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <span className="font-mono text-slate-300 dark:text-slate-700 select-none">
                        └─
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {conn.processName}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            PID {conn.pid}
                          </span>
                          {isTemp && (
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
                              <FileWarning className="w-3 h-3" />
                              Temp
                            </span>
                          )}
                          {!conn.isSigned && (
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-red-600 dark:text-red-400">
                              <ShieldOff className="w-3 h-3" />
                              Unsigned
                            </span>
                          )}
                          {conn.flags.includes('PARENT_ALERT') && (
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-red-600 dark:text-red-400">
                              <ShieldAlert className="w-3 h-3" />
                              Parent Alert
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-slate-500">
                            <Globe className="w-3 h-3" />
                            {redactSensitiveText(`${conn.remoteAddress}:${conn.remotePort}`, privacyMask)}
                          </span>
                        </div>
                        <div className="font-mono text-[10.5px] text-slate-500 truncate max-w-[540px]">
                          {redactSensitiveText(conn.executablePath, privacyMask)}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStageConnection(conn);
                      }}
                      className="px-2.5 py-1 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                    >
                      {t.v5.graphStageBtn}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
