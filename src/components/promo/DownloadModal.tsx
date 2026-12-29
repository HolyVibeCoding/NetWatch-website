import {
  ArrowDownToLine,
  Check,
  Copy,
  FileDown,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import {
  buildDownloadManifest,
  computeDownloadStep,
  DownloadVariant,
  getReleaseArtifact,
} from '../../utils/promoLogic';

interface DownloadModalProps {
  t: PromoDictionary;
  isOpen: boolean;
  variant: DownloadVariant;
  onChangeVariant: (variant: DownloadVariant) => void;
  onClose: () => void;
}

type DownloadPhase = 'idle' | 'downloading' | 'verifying' | 'done';

export function DownloadModal({
  t,
  isOpen,
  variant,
  onChangeVariant,
  onClose,
}: DownloadModalProps) {
  const [phase, setPhase] = useState<DownloadPhase>('idle');
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const artifact = getReleaseArtifact(variant);

  const cancelAnimation = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      cancelAnimation();
      setPhase('idle');
      setProgress(0);
      setCopied(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    // Reset progress when user switches build variant
    cancelAnimation();
    setPhase('idle');
    setProgress(0);
    setCopied(false);
  }, [variant]);

  if (!isOpen) return null;

  const startSimulatedDownload = () => {
    cancelAnimation();
    setProgress(0);
    setPhase('downloading');
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const nextPct = computeDownloadStep(0, elapsed);
      setProgress(nextPct);

      if (nextPct < 88) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else if (nextPct < 100) {
        setPhase('verifying');
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        setPhase('done');
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(artifact.sha256);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = artifact.sha256;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveManifest = () => {
    const content = buildDownloadManifest(artifact);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.fileName}.sha256.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nw-download-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="nw-modal-enter nw-glass-strong w-full max-w-xl rounded-2xl p-6 sm:p-7 shadow-[0_32px_90px_-16px_rgba(0,0,0,0.9)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] text-[#00f0ff]">
              {artifact.version} · {t.downloadModal.simulationNotice}
            </p>
            <h2
              id="nw-download-modal-title"
              className="mt-1 font-display text-2xl font-bold text-white tracking-tight"
            >
              {t.downloadModal.title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              {t.downloadModal.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.downloadModal.closeBtn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.04] text-slate-300 hover:border-[#00f0ff]/45 hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Portable / Installer Switcher */}
        <div
          role="tablist"
          aria-label="Build variant"
          className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.09] bg-white/[0.03] p-1"
        >
          {(['portable', 'installer'] as DownloadVariant[]).map((opt) => {
            const active = variant === opt;
            return (
              <button
                key={opt}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChangeVariant(opt)}
                className={`rounded-lg py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#00f0ff]/16 text-[#00f0ff] border border-[#00f0ff]/35'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {opt === 'portable' ? t.downloadModal.portableTab : t.downloadModal.installerTab}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-400">
          {variant === 'portable' ? t.downloadModal.portableDesc : t.downloadModal.installerDesc}
        </p>

        {/* Artifact Metadata */}
        <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#050911] divide-y divide-white/[0.06] font-mono text-xs">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="text-slate-400">{t.downloadModal.fileNameLabel}</span>
            <span className="text-slate-100 truncate">{artifact.fileName}</span>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="text-slate-400">{t.downloadModal.sizeLabel}</span>
            <span className="text-slate-100 tabular-nums">{artifact.sizeLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="text-slate-400">{t.downloadModal.targetLabel}</span>
            <span className="text-slate-200 truncate">{artifact.architecture}</span>
          </div>
        </div>

        {/* SHA-256 Block */}
        <div className="mt-4">
          <label className="block font-mono text-[11px] text-slate-400 mb-1.5">
            {t.downloadModal.shaLabel}
          </label>
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#050911] px-3.5 py-2.5">
            <code className="font-mono text-[11px] leading-relaxed text-slate-200 break-all flex-1">
              {artifact.sha256}
            </code>
            <button
              type="button"
              onClick={handleCopySha}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1.5 font-mono text-[11px] text-slate-100 hover:border-[#00f0ff]/45 hover:text-[#00f0ff] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#10b981]" />
                  {t.downloadModal.copiedBtn}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  {t.downloadModal.copyBtn}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Progress Bar Area */}
        {phase !== 'idle' && (
          <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="flex items-center justify-between font-mono text-xs mb-2">
              <span
                className={
                  phase === 'done'
                    ? 'text-[#10b981] font-semibold'
                    : 'text-[#00f0ff]'
                }
              >
                {phase === 'downloading' && t.downloadModal.downloading}
                {phase === 'verifying' && t.downloadModal.verifying}
                {phase === 'done' && t.downloadModal.completeTitle}
              </span>
              <span className="text-slate-200 tabular-nums">{progress}%</span>
            </div>

            <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width] duration-75 ${
                  phase === 'done'
                    ? 'bg-[#10b981]'
                    : 'bg-gradient-to-r from-[#00f0ff] to-[#10b981]'
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>

            {phase === 'done' && (
              <p className="mt-3 text-xs leading-relaxed text-slate-300">
                {t.downloadModal.completeNote}
              </p>
            )}
          </div>
        )}

        {/* Action Footer */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {phase === 'idle' && (
            <button
              type="button"
              onClick={startSimulatedDownload}
              className="nw-btn-glow flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#00f0ff] px-5 py-3 text-sm font-semibold text-[#041016] cursor-pointer"
            >
              <ArrowDownToLine className="h-4 w-4" />
              {t.downloadModal.startDownload}
            </button>
          )}

          {(phase === 'downloading' || phase === 'verifying') && (
            <button
              type="button"
              disabled
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#00f0ff]/40 px-5 py-3 text-sm font-semibold text-[#041016] cursor-wait"
            >
              {phase === 'verifying' ? t.downloadModal.verifying : t.downloadModal.downloading}
            </button>
          )}

          {phase === 'done' && (
            <>
              <button
                type="button"
                onClick={handleSaveManifest}
                className="nw-btn-glow flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#10b981] px-5 py-3 text-sm font-semibold text-[#04140d] cursor-pointer"
              >
                <FileDown className="h-4 w-4" />
                {t.downloadModal.downloadManifest}
              </button>
              <button
                type="button"
                onClick={startSimulatedDownload}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-3 text-sm font-medium text-slate-200 hover:border-white/[0.22] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {t.downloadModal.resetBtn}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-300 hover:text-white hover:border-white/[0.22] cursor-pointer"
          >
            {t.downloadModal.closeBtn}
          </button>
        </div>

        {/* Safe Mode reminder */}
        <div className="mt-5 flex items-center gap-2 font-mono text-[11px] text-[#ffb020]">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span>{t.downloadModal.safeModeTip}</span>
        </div>
      </div>
    </div>
  );
}
