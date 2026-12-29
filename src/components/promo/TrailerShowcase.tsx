import {
  ChevronLeft,
  ChevronRight,
  FileText,
  GitCompare,
  Maximize2,
  Pause,
  Play,
  ShieldAlert,
  Wifi,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import {
  computeOverallTrailerProgress,
  getNextSceneIndex,
  getPrevSceneIndex,
  TRAILER_SCENE_DURATION_MS,
  TrailerSceneIndex,
} from '../../utils/promoLogic';
import { useScrollReveal } from './useScrollReveal';

interface TrailerShowcaseProps {
  t: PromoDictionary;
  autoFocusTrigger: number;
}

const SCENE_ICONS = [Wifi, ShieldAlert, GitCompare, FileText];

function SceneVisual({ sceneIndex }: { sceneIndex: TrailerSceneIndex }) {
  if (sceneIndex === 0) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full">
        <div className="md:col-span-7 rounded-xl border border-white/[0.08] bg-[#060b14] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between font-mono text-xs text-slate-400">
            <span>TCP / UDP Live Graph</span>
            <span className="text-[#00f0ff] tabular-nums">42 active · 482 KB/s</span>
          </div>
          <svg viewBox="0 0 400 150" className="w-full h-36 mt-2" aria-hidden="true">
            <defs>
              <linearGradient id="trTcpGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[30, 65, 100, 135].map((y) => (
              <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="rgba(255,255,255,0.06)" />
            ))}
            <path
              d="M0,120 L40,104 L85,112 L130,68 L175,84 L220,38 L265,64 L310,30 L355,54 L400,42 L400,148 L0,148 Z"
              fill="url(#trTcpGrad)"
            />
            <path
              d="M0,120 L40,104 L85,112 L130,68 L175,84 L220,38 L265,64 L310,30 L355,54 L400,42"
              fill="none"
              stroke="#00f0ff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="310" cy="30" r="5" fill="#00f0ff" />
          </svg>
          <div className="font-mono text-[11px] text-slate-400">
            C:\Windows\System32\svchost.exe → 198.51.100.8:443 (TLS 1.3)
          </div>
        </div>
        <div className="md:col-span-5 rounded-xl border border-white/[0.08] bg-[#060b14] p-4 font-mono text-xs flex flex-col justify-between gap-2.5">
          {[
            { pid: '4812', proc: 'msedge.exe', status: 'Signed', color: 'text-[#10b981]' },
            { pid: '1920', proc: 'svchost.exe', status: 'Signed', color: 'text-[#10b981]' },
            { pid: '6108', proc: 'updater.exe', status: 'Review', color: 'text-[#ffb020]' },
            { pid: '8424', proc: 'syncapp.exe', status: 'Signed', color: 'text-[#10b981]' },
          ].map((row) => (
            <div
              key={row.pid}
              className="flex items-center justify-between border-b border-white/[0.06] pb-2.5 last:border-b-0 last:pb-0"
            >
              <div>
                <div className="text-slate-100">{row.proc}</div>
                <div className="text-[11px] text-slate-500 tabular-nums">PID {row.pid}</div>
              </div>
              <span className={`font-semibold ${row.color}`}>{row.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sceneIndex === 1) {
    const vectors = [
      { label: 'Registry Run / RunOnce', ok: true },
      { label: 'WMI Event Consumers', ok: true },
      { label: 'IFEO Debugger Hooks', ok: true },
      { label: 'Winlogon Userinit / Shell', ok: true },
      { label: 'Hosts File Integrity', ok: false },
      { label: 'Scheduled Tasks Audit', ok: true },
      { label: 'Kernel Driver Signatures', ok: true },
      { label: 'AppInit_DLLs & LSP', ok: true },
    ];
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#060b14] p-4 sm:p-5 h-full flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-slate-200">Persistence Engine · 21/21 checks</span>
          <span className="text-[#10b981] tabular-nums">20 OK · 1 Alert</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
          {vectors.map((v) => (
            <div
              key={v.label}
              className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5"
            >
              <span className="text-slate-200 truncate">{v.label}</span>
              <span className={v.ok ? 'text-[#10b981] font-semibold' : 'text-[#ffb020] font-semibold'}>
                {v.ok ? 'OK' : 'WARN'}
              </span>
            </div>
          ))}
        </div>
        <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#00f0ff] to-[#10b981]" />
        </div>
      </div>
    );
  }

  if (sceneIndex === 2) {
    const diffs = [
      { kind: 'NEW', path: 'C:\\ProgramData\\Helper\\sync.dll', note: 'Unsigned · 142 KB', cls: 'text-[#ffb020] bg-[#ffb020]/10 border-[#ffb020]/30' },
      { kind: 'MOD', path: 'HKCU\\Software\\Microsoft\\Windows\\Run', note: '+1 autostart key', cls: 'text-[#00f0ff] bg-[#00f0ff]/10 border-[#00f0ff]/30' },
      { kind: 'DEL', path: 'Firewall Rule: Legacy Allow 4444', note: 'Removed cleanly', cls: 'text-[#10b981] bg-[#10b981]/10 border-[#10b981]/30' },
    ];
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#060b14] p-4 sm:p-5 h-full flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <span>baseline-clean.nw  →  post-install.nw</span>
          <span className="text-[#00f0ff] tabular-nums">3 deltas</span>
        </div>
        <div className="space-y-2.5 font-mono text-xs">
          {diffs.map((d) => (
            <div key={d.path} className={`rounded-lg border px-3.5 py-3 ${d.cls}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{d.kind}</span>
                <span className="text-slate-300 text-[11px]">{d.note}</span>
              </div>
              <div className="mt-1 text-slate-100 truncate">{d.path}</div>
            </div>
          ))}
        </div>
        <div className="font-mono text-[11px] text-slate-400">
          Rollback snapshot retained locally · 0 cloud uploads
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#060b14] p-4 sm:p-5 h-full flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="text-slate-100">Incident-Triage-2026-12-28.html</span>
        <span className="text-[#10b981]">Export Ready</span>
      </div>
      <div className="grid grid-cols-3 gap-3 font-mono">
        <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
          <div className="text-lg font-bold text-white tabular-nums">21/21</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Vectors</div>
        </div>
        <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
          <div className="text-lg font-bold text-[#ffb020] tabular-nums">1</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Quarantined</div>
        </div>
        <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
          <div className="text-lg font-bold text-[#10b981] tabular-nums">100%</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Offline</div>
        </div>
      </div>
      <div className="rounded-lg border border-white/[0.06] bg-black/40 p-3 font-mono text-[11px] text-slate-300 space-y-1">
        <div>[15:40:12] SHA-256 baseline verified across 42 binaries</div>
        <div>[15:40:18] Quarantined unsigned sync.dll with rollback key</div>
        <div>[15:40:21] Exported self-contained HTML + JSON triage bundle</div>
      </div>
    </div>
  );
}

export function TrailerShowcase({ t, autoFocusTrigger }: TrailerShowcaseProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [sceneIndex, setSceneIndex] = useState<TrailerSceneIndex>(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (autoFocusTrigger > 0) {
      setIsPlaying(true);
      setSceneIndex(0);
      setSceneProgress(0);
    }
  }, [autoFocusTrigger]);

  useEffect(() => {
    if (!isPlaying) return;
    const stepMs = 100;
    const timer = window.setInterval(() => {
      setSceneProgress((prev) => {
        const next = prev + (stepMs / TRAILER_SCENE_DURATION_MS) * 100;
        if (next >= 100) {
          setSceneIndex((idx) => getNextSceneIndex(idx, t.trailer.scenes.length));
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, t.trailer.scenes.length]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const currentScene = t.trailer.scenes[sceneIndex];
  const overallProgress = computeOverallTrailerProgress(
    sceneIndex,
    sceneProgress,
    t.trailer.scenes.length
  );

  const selectScene = (idx: TrailerSceneIndex) => {
    setSceneIndex(idx);
    setSceneProgress(0);
  };

  const renderPlayerBody = (inModal: boolean) => (
    <div className="nw-glass-strong rounded-2xl overflow-hidden shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85)]">
      {/* Top scene bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0a101b] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 font-mono text-xs min-w-0">
          <span className="text-[#00f0ff] tabular-nums">
            {t.trailer.sceneLabel} {currentScene.step} / 0{t.trailer.scenes.length}
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-200 truncate">{currentScene.shortTitle}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline font-mono text-xs text-[#10b981] mr-2">
            {currentScene.badge}
          </span>
          {!inModal ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              aria-label={t.trailer.openModal}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.03] text-slate-300 hover:border-[#00f0ff]/40 hover:text-[#00f0ff] transition-colors cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label={t.trailer.closeModal}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.05] text-slate-200 hover:border-[#00f0ff]/40 hover:text-[#00f0ff] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main animated stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-7 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div>
            <p className="font-mono text-xs text-[#00f0ff] mb-2.5">{currentScene.step} · {currentScene.shortTitle}</p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
              {currentScene.title}
            </h3>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300/90">
              {currentScene.caption}
            </p>
          </div>

          {/* Playback controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="nw-btn-glow inline-flex items-center gap-2 rounded-lg bg-[#00f0ff] px-4 py-2 text-xs font-semibold text-[#041016] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? t.trailer.pause : t.trailer.play}
            </button>

            <button
              type="button"
              onClick={() => selectScene(getPrevSceneIndex(sceneIndex, t.trailer.scenes.length))}
              aria-label={t.trailer.prev}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-slate-200 hover:border-[#00f0ff]/40 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => selectScene(getNextSceneIndex(sceneIndex, t.trailer.scenes.length))}
              aria-label={t.trailer.next}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-white/[0.03] text-slate-200 hover:border-[#00f0ff]/40 hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <span className="ml-auto font-mono text-xs text-slate-400 tabular-nums">
              {Math.round(overallProgress)}%
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 min-h-[260px]">
          <SceneVisual sceneIndex={sceneIndex} />
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="h-1 w-full bg-white/[0.06] overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#00f0ff] via-[#38bdf8] to-[#10b981] transition-[width] duration-100 ease-linear"
          style={{ width: `${overallProgress}%` }}
        />
      </div>

      {/* Clickable Scene Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/[0.07] bg-[#070b13]">
        {t.trailer.scenes.map((scene, idx) => {
          const Icon = SCENE_ICONS[idx] || Wifi;
          const active = idx === sceneIndex;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => selectScene(idx as TrailerSceneIndex)}
              aria-pressed={active}
              className={`relative flex items-center gap-2.5 px-4 py-3.5 text-left transition-colors cursor-pointer border-r border-b lg:border-b-0 border-white/[0.06] last:border-r-0 ${
                active
                  ? 'bg-[#00f0ff]/[0.08] text-white'
                  : 'text-slate-400 hover:bg-white/[0.03] hover:text-slate-200'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#00f0ff]' : 'text-slate-500'}`} />
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-slate-500 tabular-nums">{scene.step}</div>
                <div className="text-xs font-medium truncate">{scene.shortTitle}</div>
              </div>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-[#00f0ff]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id="trailer"
      ref={ref}
      className={`nw-reveal py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="font-mono text-xs text-[#00f0ff] mb-3">{t.trailer.kicker}</p>
          <h2
            className="font-display font-bold tracking-tight text-white leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', textWrap: 'balance' }}
          >
            {t.trailer.heading}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300/90">
            {t.trailer.subheading}
          </p>
        </div>

        {renderPlayerBody(false)}
      </div>

      {/* Fullscreen Modal Player */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.trailer.modalTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 backdrop-blur-md p-4 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="nw-modal-enter w-full max-w-5xl">
            {renderPlayerBody(true)}
          </div>
        </div>
      )}
    </section>
  );
}
