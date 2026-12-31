import { Check, Copy, Download, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { V4Dictionary } from '../../i18n/v4Translations';
import {
  SHA_COPY_FEEDBACK_MS,
  V4_ARTIFACTS,
  V4Variant,
} from '../../utils/luxuryMotion';

interface LuxuryDownloadModalProps {
  t: V4Dictionary;
  isOpen: boolean;
  onClose: () => void;
}

const VARIANTS: V4Variant[] = ['compact', 'setup', 'winre'];

export function LuxuryDownloadModal({
  t,
  isOpen,
  onClose,
}: LuxuryDownloadModalProps) {
  const [variant, setVariant] = useState<V4Variant>('compact');
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const copyCmdTimerRef = useRef<number | null>(null);

  const artifact = V4_ARTIFACTS[variant];
  const verifyCommand = `Get-FileHash .\\${artifact.fileName} -Algorithm SHA256`;

  useEffect(() => {
    if (!isOpen) {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      if (copyCmdTimerRef.current !== null) {
        window.clearTimeout(copyCmdTimerRef.current);
        copyCmdTimerRef.current = null;
      }
      setDownloadStarted(false);
      setCopied(false);
      setCopiedCmd(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    setDownloadStarted(false);
    setCopied(false);
    setCopiedCmd(false);
  }, [variant]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(artifact.sha256);
    } catch {
      return;
    }
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopied(true);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, SHA_COPY_FEEDBACK_MS);
  };

  const handleCopyCmd = async () => {
    try {
      await navigator.clipboard.writeText(verifyCommand);
    } catch {
      return;
    }
    if (copyCmdTimerRef.current !== null) {
      window.clearTimeout(copyCmdTimerRef.current);
    }
    setCopiedCmd(true);
    copyCmdTimerRef.current = window.setTimeout(() => {
      setCopiedCmd(false);
      copyCmdTimerRef.current = null;
    }, SHA_COPY_FEEDBACK_MS);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="v4-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#000000]/85 p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="nw-modal-pop w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain border border-[#FFFFFF] bg-[#000000] text-[#FFFFFF] p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#A3A3A3]">
              {t.modal.releaseTag}
            </p>
            <h2
              id="v4-modal-title"
              className="mt-1.5 font-display text-xl sm:text-2xl font-extrabold tracking-[-0.02em]"
            >
              {t.modal.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal.close}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#262626] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Real GitHub Release v4.0.3 build selector */}
        <div role="tablist" className="mt-5 grid grid-cols-3 border border-[#262626]">
          {VARIANTS.map((v) => {
            const active = variant === v;
            const label =
              v === 'compact' ? t.modal.compact : v === 'setup' ? t.modal.setup : t.modal.winre;
            return (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setVariant(v)}
                className={`min-h-[44px] py-2.5 px-2 font-mono text-[10px] sm:text-[11px] tracking-[0.14em] cursor-pointer transition-colors border-r last:border-r-0 border-[#262626] ${
                  active
                    ? 'bg-[#FFFFFF] text-[#000000] font-semibold'
                    : 'bg-[#000000] text-[#A3A3A3] hover:text-[#FFFFFF]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Real file name & size */}
        <div className="mt-5 border-y border-[#1A1A1A] py-3.5 font-mono text-xs flex items-center justify-between gap-3">
          <span className="text-[#FFFFFF] truncate">{artifact.fileName}</span>
          <span className="text-[#A3A3A3] tabular-nums shrink-0">{artifact.sizeLabel}</span>
        </div>

        {/* Exact SHA-256 checksum */}
        <div className="mt-5">
          <div className="font-mono text-[10px] tracking-[0.2em] text-[#A3A3A3] mb-2">
            SHA-256
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 border border-[#262626] bg-[#0A0A0A] px-3 py-2.5">
            <code className="font-mono text-[10px] leading-relaxed text-[#E5E5E5] break-all flex-1">
              {artifact.sha256}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? t.modal.copied : t.modal.copy}
              className={`inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                copied
                  ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-semibold'
                  : 'border-[#404040] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
              }`}
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? t.modal.copied : t.modal.copy}</span>
            </button>
          </div>
        </div>

        {/* 1-click PowerShell SHA-256 verification command */}
        <div className="mt-4">
          <div className="font-mono text-[10px] tracking-[0.2em] text-[#A3A3A3] mb-2">
            {t.modal.verifyCmdLabel}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 border border-[#262626] bg-[#0A0A0A] px-3 py-2.5">
            <code className="font-mono text-[10px] leading-relaxed text-[#D4D4D4] break-all flex-1">
              {verifyCommand}
            </code>
            <button
              type="button"
              onClick={handleCopyCmd}
              aria-label={copiedCmd ? t.modal.copiedCmd : t.modal.copyCmd}
              className={`inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                copiedCmd
                  ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-semibold'
                  : 'border-[#404040] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000]'
              }`}
            >
              {copiedCmd ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copiedCmd ? t.modal.copiedCmd : t.modal.copyCmd}</span>
            </button>
          </div>
        </div>

        {/* Direct feedback when download starts */}
        {downloadStarted && (
          <div className="mt-5 border border-[#262626] bg-[#0A0A0A] px-3 py-2.5 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.14em]">
            <span className="text-[#FFFFFF]">{t.modal.started}</span>
            <Check className="h-3.5 w-3.5 text-[#FFFFFF] shrink-0" />
          </div>
        )}

        {/* Antivirus / SmartScreen false-positive notice */}
        <p className="mt-5 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#A3A3A3]">
          {t.modal.avNote}
        </p>

        {/* Primary direct .exe download button */}
        <div className="mt-4">
          <a
            href={artifact.downloadUrl}
            download={artifact.fileName}
            rel="noopener noreferrer"
            onClick={() => setDownloadStarted(true)}
            className="nw-btn-mono-invert w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] py-3.5 px-4 font-mono text-xs font-semibold tracking-[0.18em] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t.modal.downloadCta} · {artifact.sizeLabel}
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
