import { CheckCircle2, Download, Play, RotateCcw, Wrench } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { IocRule, matchScannerStepIoc } from '../../data/securityWorkbenchTypes';
import { useLocale } from '../../i18n/LocaleContext';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
  iocRules?: IocRule[];
  safeMode?: boolean;
}

export const SecurityScanner21Panel: React.FC<TabProps> = ({
  onLog,
  onRequestConfirm,
  iocRules = [],
  safeMode = false,
}) => {
  const { lang, t } = useLocale();
  const [visibleCount, setVisibleCount] = useState(t.scanner.steps.length);
  const [isRunning, setIsRunning] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const [fixedSteps, setFixedSteps] = useState<Record<number, boolean>>({});
  const [allFixedDone, setAllFixedDone] = useState(false);

  const fixableStepNumbers = useMemo(
    () => t.scanner.steps.filter((s) => Boolean(s.fixAction)).map((s) => s.step),
    [t.scanner.steps]
  );

  useEffect(() => {
    if (!isRunning) return;
    if (visibleCount >= t.scanner.steps.length) {
      setIsRunning(false);
      onLog('WARN', 'Scanner21', `${t.scanner.firstPass} (21/21): ${t.scanner.alerts} = 2.`);
      return;
    }
    const timer = window.setTimeout(() => setVisibleCount((c) => c + 1), 95);
    return () => window.clearTimeout(timer);
  }, [isRunning, visibleCount, onLog, t.scanner.steps.length, t.scanner.firstPass, t.scanner.alerts]);

  const startScan = () => {
    setFixedSteps({});
    setAllFixedDone(false);
    setVisibleCount(0);
    setIsRunning(true);
    onLog('INFO', 'Scanner21', `${t.scanner.runBtn}...`);
  };

  const runFixAll = () => {
    if (safeMode) {
      onLog('WARN', 'SafeMode', t.workbench.safeModeBlockedBanner);
      return;
    }
    onRequestConfirm(
      t.scanner.confirmTitle,
      t.scanner.confirmMessage,
      t.scanner.confirmAction,
      () => {
        setVisibleCount(t.scanner.steps.length);
        setIsFixing(true);
        setAllFixedDone(false);
        onLog('WARN', 'Scanner21', t.scanner.fixingLine);

        fixableStepNumbers.forEach((stepNum, idx) => {
          window.setTimeout(() => {
            const stepData = t.scanner.steps.find((s) => s.step === stepNum);
            setFixedSteps((prev) => ({ ...prev, [stepNum]: true }));
            if (stepData?.fixAction) {
              onLog('INFO', 'AutoFix', `[${stepNum}/21] ${stepData.fixAction}`);
            }
            if (idx === fixableStepNumbers.length - 1) {
              setIsFixing(false);
              setAllFixedDone(true);
              onLog('INFO', 'Scanner21', t.scanner.allFixedBanner);
            }
          }, (idx + 1) * 420);
        });
      }
    );
  };

  const resolvedSteps = useMemo(() => {
    return t.scanner.steps.slice(0, visibleCount).map((row) => {
      if (fixedSteps[row.step] && row.fixedStatus && row.fixedDetail) {
        return { ...row, status: row.fixedStatus, detail: row.fixedDetail, wasFixed: true };
      }
      return { ...row, wasFixed: false };
    });
  }, [t.scanner.steps, visibleCount, fixedSteps]);

  const exportTxtReport = () => {
    const lines = [
      `NetWatch v4 · Diagnostic 21/21 Report (${new Date().toISOString()}) [${lang.toUpperCase()}]`,
      '--------------------------------------------------------------------',
      ...resolvedSteps.map(
        (s) => `[${s.step}/21] ${s.title} ... ${s.status} (${s.detail})`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'netwatch-v4-diagnostic-21.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onLog('INFO', 'Scanner21', `${t.scanner.exportTxt} saved.`);
  };

  const exportJsonReport = () => {
    const payload = {
      app: 'NetWatch v4',
      language: lang,
      generatedAtUtc: new Date().toISOString(),
      totalSteps: 21,
      fixedCount: Object.keys(fixedSteps).length,
      steps: resolvedSteps.map((s) => ({
        step: s.step,
        title: s.title,
        status: s.status,
        detail: s.detail,
        repaired: s.wasFixed,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'netwatch-v4-diagnostic-21.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onLog('INFO', 'Scanner21', `${t.scanner.exportJson} saved.`);
  };

  const alertCount = resolvedSteps.filter((r) => r.status === 'ALERT').length;
  const warnCount = resolvedSteps.filter(
    (r) => r.status === 'WARN' || r.status === 'DISABLED'
  ).length;
  const fixedCount = Object.keys(fixedSteps).length;
  const hasFixableRemaining = fixableStepNumbers.some((n) => !fixedSteps[n]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900">
        <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          {t.scanner.firstPass}:{' '}
          <strong className="font-mono text-slate-900 dark:text-slate-100">
            {visibleCount}/21
          </strong>
          <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            {t.scanner.alerts}:{' '}
            <strong
              className={
                alertCount > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-emerald-700 dark:text-emerald-400'
              }
            >
              {alertCount}
            </strong>
          </span>
          <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span>
            {t.scanner.warnings}:{' '}
            <strong className="text-amber-700 dark:text-amber-400">{warnCount}</strong>
          </span>
          {fixedCount > 0 && (
            <>
              <span className="mx-2 text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span>
                {t.scanner.fixed}:{' '}
                <strong className="text-emerald-700 dark:text-emerald-400">{fixedCount}</strong>
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startScan}
            disabled={isRunning || isFixing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isRunning ? t.scanner.runningBtn : t.scanner.runBtn}</span>
          </button>

          <button
            type="button"
            onClick={runFixAll}
            disabled={safeMode || isRunning || isFixing || !hasFixableRemaining}
            title={safeMode ? t.workbench.safeModeBlockedBanner : undefined}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-45 whitespace-nowrap"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{isFixing ? t.scanner.fixingBtn : t.scanner.fixAllBtn}</span>
          </button>

          <button
            type="button"
            onClick={exportTxtReport}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.scanner.exportTxt}</span>
          </button>

          <button
            type="button"
            onClick={exportJsonReport}
            className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            {t.scanner.exportJson}
          </button>

          <button
            type="button"
            onClick={() => {
              setFixedSteps({});
              setAllFixedDone(false);
              setVisibleCount(t.scanner.steps.length);
            }}
            className="inline-flex items-center justify-center p-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
            title={t.scanner.showAllTitle}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {allFixedDone && (
        <div className="px-4 py-2 border-b border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/30 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900 dark:text-emerald-200">
          <span className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t.scanner.allFixedBanner}</span>
          </span>
          <span className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
            {t.scanner.firmwareNote}
          </span>
        </div>
      )}

      <div className="flex-1 overflow-auto bg-slate-950 text-slate-200 p-4 font-mono text-[12px] leading-6">
        <div className="text-slate-400 mb-2">{t.scanner.headerBanner}</div>
        {resolvedSteps.map((row) => {
          const iocHits = matchScannerStepIoc(`${row.title} ${row.detail}`, iocRules);
          return (
            <div key={row.step} className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-slate-500 tabular-nums shrink-0 w-14">[{row.step}/21]</span>
              <span className="text-slate-200">{row.title}...</span>
              <span
                className={`font-semibold shrink-0 ${
                  row.status === 'OK'
                    ? 'text-emerald-400'
                    : row.status === 'ALERT' || row.status === 'DISABLED'
                      ? 'text-red-400'
                      : 'text-amber-300'
                }`}
              >
                {row.wasFixed ? `FIXED → ${row.status}` : row.status}
              </span>
              <span className="text-slate-400 text-[11px]">({row.detail})</span>
              {iocHits.length > 0 && (
                <span className="text-fuchsia-300 text-[11px] font-semibold">
                  [{t.workbench.iocHitPrefix}: {iocHits[0].risk} · {iocHits[0].pattern}]
                </span>
              )}
            </div>
          );
        })}
        {isRunning && <div className="text-sky-400 mt-1">{t.scanner.checkingLine}</div>}
        {isFixing && <div className="text-emerald-400 mt-1">{t.scanner.fixingLine}</div>}
      </div>
    </div>
  );
};
