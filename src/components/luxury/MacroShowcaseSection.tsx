import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { V4Dictionary } from '../../i18n/v4Translations';
import {
  computeShowcaseCardScale,
  formatPositionCounter,
  HoverSide,
  InspectorId,
  pickRandomHoverSide,
  resolveSwipeDelta,
  wrapCarouselIndex,
} from '../../utils/luxuryMotion';
import { HoverInfoCard } from './HoverInfoCard';

interface MacroShowcaseSectionProps {
  t: V4Dictionary;
  disableKeyboard: boolean;
}

const SOCKET_ROWS = [
  { pid: '4812', proc: 'msedge.exe', remote: '192.0.2.14:443', proto: 'TCP', rate: '312 KB/s', sig: 'SIGNED' },
  { pid: '1920', proc: 'svchost.exe', remote: '198.51.100.8:443', proto: 'TCP', rate: '96 KB/s', sig: 'SIGNED' },
  { pid: '8424', proc: 'syncapp.exe', remote: '198.51.100.42:443', proto: 'UDP', rate: '64 KB/s', sig: 'SIGNED' },
  { pid: '7040', proc: 'helper.tmp', remote: '203.0.113.4:8443', proto: 'TCP', rate: 'BLOCKED', sig: 'UNSIGNED' },
];

const SCANNER_VECTORS = [
  'HKLM RUN', 'HKCU RUN', 'WOW64', 'WINLOGON', 'IFEO', 'SERVICES', 'DRIVERS',
  'TASKS', 'WMI FLT', 'WMI CONS', 'BITS', 'LSA PKG', 'APPINIT', 'SHELL EX',
  'COM OBJ', 'HOSTS', 'PROXY', 'NAMEDPIPE', 'CLR HOOK', 'BOOTEXEC', 'EFI BCD',
];

const TIMELINE_EVENTS = [
  { time: 'T-01.84s', kind: 'PROC', detail: 'cmd.exe /c powershell -enc ...', span: 'w-2/5', offset: 'ml-0' },
  { time: 'T-01.12s', kind: 'FILE', detail: 'Write C:\\Users\\Public\\stage1.dll', span: 'w-1/2', offset: 'ml-[18%]' },
  { time: 'T-00.46s', kind: 'REG', detail: 'RegSetValue HKCU\\...\\Run\\Updater', span: 'w-1/3', offset: 'ml-[42%]' },
  { time: 'T-00.00s', kind: 'NET', detail: 'SYN 203.0.113.4:8443 → BLOCKED', span: 'w-1/4', offset: 'ml-[68%]' },
];

type SocketFilter = 'ALL' | 'SIGNED' | 'UNSIGNED' | 'BLOCKED';

function CarouselSlideScreen({
  slideIndex,
  t,
  onHover,
  socketFilter,
  onChangeFilter,
  scanCount,
  isScanning,
  onRunScan,
}: {
  slideIndex: number;
  t: V4Dictionary;
  onHover: (id: InspectorId) => void;
  socketFilter: SocketFilter;
  onChangeFilter: (f: SocketFilter) => void;
  scanCount: number | null;
  isScanning: boolean;
  onRunScan: () => void;
}) {
  if (slideIndex === 0) {
    const filteredRows = SOCKET_ROWS.filter((row) => {
      if (socketFilter === 'ALL') return true;
      if (socketFilter === 'BLOCKED') return row.rate === 'BLOCKED';
      return row.sig === socketFilter;
    });

    const filters: Array<{ id: SocketFilter; label: string }> = [
      { id: 'ALL', label: t.showcase.filterAll },
      { id: 'SIGNED', label: t.showcase.filterSigned },
      { id: 'UNSIGNED', label: t.showcase.filterUnsigned },
      { id: 'BLOCKED', label: t.showcase.filterBlocked },
    ];

    return (
      <div className="border border-[#262626] bg-[#000000] font-mono text-xs overflow-hidden">
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A1A1A] bg-[#050505] px-4 py-2.5"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div role="group" aria-label="Socket filter" className="flex flex-wrap items-center gap-1.5">
            {filters.map((f) => {
              const active = socketFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeFilter(f.id)}
                  className={`min-h-[34px] px-2.5 py-1 text-[10px] tracking-[0.14em] border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-bold'
                      : 'border-[#262626] bg-[#000000] text-[#A3A3A3] hover:border-[#FFFFFF] hover:text-[#FFFFFF]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <span className="text-[10px] tracking-[0.14em] text-[#A3A3A3] tabular-nums">
            {filteredRows.length} / {SOCKET_ROWS.length}
          </span>
        </div>

        <div className="grid grid-cols-12 border-b border-[#1A1A1A] bg-[#050505] px-4 py-2.5 text-[10px] tracking-[0.14em] text-[#A3A3A3]">
          <span className="col-span-2 hidden sm:inline">PID</span>
          <span className="col-span-4 sm:col-span-3">PROCESS</span>
          <span className="col-span-5 sm:col-span-4">ENDPOINT</span>
          <span className="col-span-3 sm:col-span-3 text-right">STATE</span>
        </div>
        <div className="divide-y divide-[#1A1A1A]">
          {filteredRows.map((row) => (
            <div
              key={row.pid}
              onMouseEnter={() => onHover('tcp-udp')}
              className="w-full text-left grid grid-cols-12 items-center px-4 py-3.5 hover:bg-[#141414] transition-colors"
            >
              <span className="col-span-2 hidden sm:inline text-[#A3A3A3] tabular-nums">{row.pid}</span>
              <span className="col-span-4 sm:col-span-3 text-[#FFFFFF] truncate">{row.proc}</span>
              <span className="col-span-5 sm:col-span-4 text-[#A3A3A3] tabular-nums truncate">
                {row.remote}
              </span>
              <span className="col-span-3 sm:col-span-3 text-right">
                <span
                  className={`inline-block px-2 py-0.5 text-[10px] font-bold ${
                    row.sig === 'UNSIGNED'
                      ? 'bg-[#FFFFFF] text-[#000000]'
                      : 'border border-[#404040] text-[#FFFFFF]'
                  }`}
                >
                  {row.rate}
                </span>
              </span>
            </div>
          ))}
        </div>
        <div className="overflow-hidden border-t border-[#1A1A1A] bg-[#050505] py-2.5 px-4 text-[10px] text-[#A3A3A3] flex items-center gap-3">
          <span className="nw-pulse-dot h-2 w-2 bg-[#FFFFFF] shrink-0" aria-hidden="true" />
          <div className="overflow-hidden flex-1">
            <div className="nw-mono-marquee gap-10">
              <span>IP_HELPER_API :: POLLING 500MS</span>
              <span>TLS_1.3_HANDSHAKE :: VERIFIED</span>
              <span>OUTBOUND_ANOMALY :: QUARANTINED</span>
              <span>IP_HELPER_API :: POLLING 500MS</span>
              <span>TLS_1.3_HANDSHAKE :: VERIFIED</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slideIndex === 1) {
    const activeCount = scanCount === null ? SCANNER_VECTORS.length : scanCount;
    const isComplete = scanCount === SCANNER_VECTORS.length;
    const barScale = activeCount / SCANNER_VECTORS.length;

    return (
      <div
        onMouseEnter={() => onHover('scanner-21')}
        className="border border-[#262626] bg-[#000000] p-3.5 sm:p-6 font-mono text-xs space-y-5"
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1A1A1A] pb-3.5"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="text-[10px] tracking-[0.16em] text-[#A3A3A3] tabular-nums">
            {isScanning
              ? t.showcase.scanRunning
              : isComplete
                ? t.showcase.scanDone
                : `21 VECTORS · OFFLINE ENGINE`}
          </span>
          <button
            type="button"
            disabled={isScanning}
            onClick={onRunScan}
            className={`min-h-[38px] border px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
              isScanning
                ? 'border-[#FFFFFF] bg-[#000000] text-[#FFFFFF]'
                : 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5]'
            }`}
          >
            {isScanning ? t.showcase.scanRunning : isComplete ? t.showcase.scanRerun : t.showcase.scanRun}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {SCANNER_VECTORS.map((label, idx) => {
            const checked = scanCount === null ? idx !== 14 : idx < scanCount;
            const current = isScanning && scanCount === idx;
            return (
              <div
                key={label}
                className={`min-h-[44px] p-2.5 text-left border transition-colors duration-100 ${
                  current
                    ? 'border-[#FFFFFF] bg-[#262626] text-[#FFFFFF]'
                    : checked
                      ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000]'
                      : 'border-[#262626] bg-[#000000] text-[#A3A3A3]'
                }`}
              >
                <div className="text-[9px] opacity-65 tabular-nums">{String(idx + 1).padStart(2, '0')}</div>
                <div className="mt-0.5 text-[10px] font-bold truncate">{label}</div>
              </div>
            );
          })}
        </div>
        <div className="space-y-2">
          <div className="h-2 w-full bg-[#1A1A1A] overflow-hidden">
            {scanCount === null ? (
              <div className="nw-progress-loop h-full w-full bg-[#FFFFFF]" />
            ) : (
              <div
                className="h-full w-full origin-left bg-[#FFFFFF] transition-transform duration-100"
                style={{ transform: `scaleX(${barScale.toFixed(3)})` }}
              />
            )}
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#A3A3A3] tabular-nums">
            <span>{String(activeCount).padStart(2, '0')} / {SCANNER_VECTORS.length}</span>
            <span className="text-[#FFFFFF]">
              {isScanning ? t.showcase.scanRunning : '340 MS · CLEAN'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (slideIndex === 2) {
    const diffRows = [
      { mark: '+', path: 'HKCU\\...\\Run\\SyncAgent', before: 'ABSENT', after: 'C:\\Temp\\sync.exe' },
      { mark: '~', path: 'System32\\drivers\\etc\\hosts', before: 'a94f...12e0', after: 'd81c...90aa' },
      { mark: '−', path: 'Firewall::Allow_4444', before: 'ENABLED', after: 'REMOVED' },
    ];
    return (
      <div
        onMouseEnter={() => onHover('snapshots-diff')}
        className="border border-[#262626] bg-[#000000] font-mono text-xs overflow-hidden"
      >
        <div className="grid grid-cols-12 border-b border-[#1A1A1A] bg-[#050505] px-4 py-2.5 text-[10px] tracking-[0.14em] text-[#A3A3A3]">
          <span className="col-span-6">OBJECT</span>
          <span className="col-span-3 hidden sm:inline">BEFORE (T0)</span>
          <span className="col-span-6 sm:col-span-3 text-right">AFTER (T1)</span>
        </div>
        <div className="divide-y divide-[#1A1A1A]">
          {diffRows.map((row) => (
            <div
              key={row.path}
              className="w-full text-left grid grid-cols-12 items-center gap-3 px-4 py-4 hover:bg-[#141414] transition-colors"
            >
              <div className="col-span-6 flex items-center gap-3 min-w-0">
                <span className="inline-flex h-6 w-6 items-center justify-center bg-[#FFFFFF] text-[#000000] font-bold shrink-0">
                  {row.mark}
                </span>
                <span className="text-[#FFFFFF] truncate">{row.path}</span>
              </div>
              <span className="col-span-3 hidden sm:inline text-[#A3A3A3] truncate">{row.before}</span>
              <span className="col-span-6 sm:col-span-3 text-right text-[#E5E5E5] truncate">
                {row.after}
              </span>
            </div>
          ))}
        </div>
        <div className="relative h-1 w-full bg-[#1A1A1A] overflow-hidden">
          <div className="nw-scan-sweep absolute inset-0 bg-[#FFFFFF]" />
        </div>
      </div>
    );
  }

  if (slideIndex === 3) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          <div
            onMouseEnter={() => onHover('ads')}
            className="border border-[#262626] hover:border-[#FFFFFF] bg-[#000000] p-5 text-left transition-colors space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2.5">
              <span className="text-[#FFFFFF] font-bold">NTFS ADS STREAMS</span>
              <span className="bg-[#FFFFFF] text-[#000000] px-1.5 py-0.5 text-[10px] font-bold">2 FOUND</span>
            </div>
            <div className="space-y-2 text-[11px]">
              <div className="flex justify-between gap-2 text-[#D4D4D4]">
                <span className="truncate">invoice.pdf:Zone.Identifier</span>
                <span className="text-[#A3A3A3] shrink-0">34 B</span>
              </div>
              <div className="flex justify-between gap-2 text-[#FFFFFF]">
                <span className="truncate">readme.txt:payload.bin</span>
                <span className="font-bold shrink-0">48.4 KB</span>
              </div>
            </div>
          </div>

          <div
            onMouseEnter={() => onHover('hosts')}
            className="border border-[#262626] hover:border-[#FFFFFF] bg-[#000000] p-5 text-left transition-colors space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2.5">
              <span className="text-[#FFFFFF] font-bold">ETC/HOSTS INTEGRITY</span>
              <span className="border border-[#404040] text-[#FFFFFF] px-1.5 py-0.5 text-[10px]">LOCKED</span>
            </div>
            <div className="space-y-2 text-[11px]">
              <div className="flex justify-between gap-2 text-[#A3A3A3]">
                <span>BASELINE SHA-256</span>
                <span className="tabular-nums text-[#FFFFFF]">a94f...12e0</span>
              </div>
              <div className="flex justify-between gap-2 text-[#A3A3A3]">
                <span>HIJACK ENTRIES</span>
                <span className="tabular-nums text-[#FFFFFF]">00 ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
        <div className="relative h-1 w-full bg-[#1A1A1A] overflow-hidden">
          <div className="nw-scan-sweep absolute inset-0 bg-[#FFFFFF]" />
        </div>
      </div>
    );
  }

  if (slideIndex === 4) {
    return (
      <div
        onMouseEnter={() => onHover('timeline')}
        className="border border-[#262626] bg-[#000000] p-4 sm:p-6 font-mono text-xs space-y-3.5"
      >
        {TIMELINE_EVENTS.map((ev) => (
          <div
            key={ev.time}
            className="w-full text-left border border-[#1A1A1A] hover:border-[#FFFFFF] bg-[#050505] p-3 transition-colors block"
          >
            <div className="flex items-center justify-between gap-3 text-[11px] mb-2">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-[#FFFFFF] font-bold tabular-nums shrink-0">{ev.time}</span>
                <span className="border border-[#404040] px-1.5 py-0.5 text-[9px] text-[#A3A3A3] shrink-0">
                  {ev.kind}
                </span>
                <span className="text-[#E5E5E5] truncate">{ev.detail}</span>
              </div>
            </div>
            <div className="h-1.5 w-full bg-[#141414] overflow-hidden">
              <div className={`nw-progress-loop h-full bg-[#FFFFFF] ${ev.span} ${ev.offset}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
        <div
          onMouseEnter={() => onHover('safe-mode')}
          className="border border-[#262626] hover:border-[#FFFFFF] bg-[#000000] p-5 text-left transition-colors space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2.5">
            <span className="text-[#FFFFFF] font-bold">SAFE MODE QUEUE</span>
            <span className="inline-flex items-center gap-1.5 bg-[#FFFFFF] text-[#000000] px-1.5 py-0.5 text-[10px] font-bold">
              <span className="nw-pulse-dot h-1.5 w-1.5 bg-[#000000]" aria-hidden="true" />
              <span>ARMED</span>
            </span>
          </div>
          <div className="space-y-1.5 text-[11px] text-[#A3A3A3]">
            <div className="flex justify-between">
              <span>BCD BOOTSEQUENCE</span>
              <span className="text-[#FFFFFF]">MINIMAL</span>
            </div>
            <div className="flex justify-between">
              <span>RUNONCE REMEDIATION</span>
              <span className="text-[#FFFFFF]">SIGNED</span>
            </div>
          </div>
        </div>

        <div
          onMouseEnter={() => onHover('winre-efi')}
          className="border border-[#262626] hover:border-[#FFFFFF] bg-[#000000] p-5 text-left transition-colors space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-2.5">
            <span className="text-[#FFFFFF] font-bold">WINRE / EFI PARTITION</span>
            <span className="border border-[#404040] text-[#FFFFFF] px-1.5 py-0.5 text-[10px]">READ-ONLY</span>
          </div>
          <div className="space-y-1.5 text-[11px] text-[#A3A3A3]">
            <div className="flex justify-between">
              <span>EFI\bootmgfw.efi</span>
              <span className="text-[#FFFFFF]">PCA 2011 OK</span>
            </div>
            <div className="flex justify-between">
              <span>Recovery\Winre.wim</span>
              <span className="text-[#FFFFFF]">VALID</span>
            </div>
          </div>
        </div>
      </div>
      <div className="relative h-1 w-full bg-[#1A1A1A] overflow-hidden">
        <div className="nw-scan-sweep absolute inset-0 bg-[#FFFFFF]" />
      </div>
    </div>
  );
}

export function MacroShowcaseSection({
  t,
  disableKeyboard,
}: MacroShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerStartX = useRef<number | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [slideTick, setSlideTick] = useState(0);
  const [socketFilter, setSocketFilter] = useState<SocketFilter>('ALL');
  const [scanCount, setScanCount] = useState<number | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const scanTimerRef = useRef<number | null>(null);
  const [hoveredId, setHoveredId] = useState<InspectorId | null>(null);
  const [hoverSide, setHoverSide] = useState<HoverSide>('right');
  const [stageStyle, setStageStyle] = useState({
    scale: 1,
    translateY: 0,
    textParallaxY: 0,
    opacity: 1,
  });

  const stopScan = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const runScanDemo = useCallback(() => {
    stopScan();
    setScanCount(0);
    setIsScanning(true);
    let step = 0;
    scanTimerRef.current = window.setInterval(() => {
      step += 1;
      setScanCount(step);
      if (step >= SCANNER_VECTORS.length) {
        stopScan();
      }
    }, 55);
  }, [stopScan]);

  useEffect(() => () => stopScan(), [stopScan]);

  const slides = t.showcase.slides;
  const total = slides.length;
  const activeSlide = slides[activeIdx] ?? slides[0];

  const triggerHover = (id: InspectorId) => {
    if (hoveredId !== id) {
      setHoverSide(pickRandomHoverSide());
    }
    setHoveredId(id);
  };

  const stepSlide = useCallback(
    (delta: number) => {
      stopScan();
      setSlideDir(delta >= 0 ? 1 : -1);
      setSlideTick((n) => n + 1);
      setHoveredId(null);
      setActiveIdx((prev) => wrapCarouselIndex(prev, delta, total));
    },
    [stopScan, total]
  );

  const jumpToSlide = useCallback(
    (targetIdx: number) => {
      stopScan();
      setSlideDir(targetIdx >= activeIdx ? 1 : -1);
      setSlideTick((n) => n + 1);
      setHoveredId(null);
      setActiveIdx(targetIdx);
    },
    [activeIdx, stopScan]
  );

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      setStageStyle(computeShowcaseCardScale(centerY, window.innerHeight));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (disableKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > window.innerHeight * 0.15;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepSlide(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepSlide(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disableKeyboard, stepSlide]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = resolveSwipeDelta(pointerStartX.current, e.clientX, 42);
    pointerStartX.current = null;
    if (delta !== 0) {
      stepSlide(delta);
    }
  };

  const slideAnimClass =
    slideTick === 0 ? '' : slideDir > 0 ? 'nw-slide-next' : 'nw-slide-prev';

  return (
    <section
      id="showcase"
      ref={sectionRef}
      className="relative bg-[#000000] text-[#FFFFFF] py-24 sm:py-32 overflow-hidden"
    >
      <div aria-hidden="true" className="nw-grid-dark pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto max-w-[1280px] px-3.5 sm:px-8">
        {/* Top Row with Parallax Heading + Large Minimalist Arrows + Position Indicator */}
        <div className="mb-8 sm:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 border-b border-[#1A1A1A] pb-6">
          <div
            className="will-change-transform"
            style={{ transform: `translate3d(0, ${stageStyle.textParallaxY}px, 0)` }}
          >
            <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#A3A3A3]">
              {t.showcase.kicker}
            </p>
            <h2
              className="mt-2 font-display font-extrabold tracking-[-0.03em] text-[#FFFFFF] leading-none"
              style={{ fontSize: 'clamp(1.75rem, 4.4vw, 3.8rem)' }}
            >
              {t.showcase.title}
            </h2>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 self-start md:self-auto">
            <span
              data-testid="carousel-position"
              className="font-mono text-sm sm:text-base font-bold tracking-[0.18em] text-[#FFFFFF] tabular-nums mr-1"
            >
              {formatPositionCounter(activeIdx, total)}
            </span>

            <button
              type="button"
              onClick={() => stepSlide(-1)}
              aria-label={t.showcase.prevLabel}
              className="group inline-flex min-h-[48px] min-w-[48px] sm:h-14 items-center justify-center gap-2.5 border border-[#404040] hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] px-4 sm:px-5 font-mono text-xs tracking-[0.16em] text-[#FFFFFF] cursor-pointer transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="hidden sm:inline">{t.showcase.prevLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => stepSlide(1)}
              aria-label={t.showcase.nextLabel}
              className="group inline-flex min-h-[48px] min-w-[48px] sm:h-14 items-center justify-center gap-2.5 border border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] hover:bg-[#E5E5E5] px-4 sm:px-5 font-mono text-xs font-semibold tracking-[0.16em] cursor-pointer transition-colors"
            >
              <span className="hidden sm:inline">{t.showcase.nextLabel}</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Single Active UI Screen Carousel Stage with Randomized Hover Info Popup */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onMouseLeave={() => setHoveredId(null)}
          data-testid="carousel-stage"
          className="relative border border-[#262626] bg-[#0A0A0A] p-4 sm:p-10 will-change-transform touch-pan-y select-none overflow-hidden"
          style={{
            transform: `translate3d(0, ${stageStyle.translateY}px, 0) scale(${stageStyle.scale})`,
            opacity: stageStyle.opacity,
          }}
        >
          <div key={`${activeSlide.index}-${slideTick}`} className={slideAnimClass}>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                <span className="font-mono text-xs text-[#A3A3A3] tabular-nums">
                  {activeSlide.index}
                </span>
                <h3 className="font-display text-xl sm:text-4xl font-bold tracking-[-0.02em] text-[#FFFFFF]">
                  {activeSlide.title}
                </h3>
              </div>

              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-[#FFFFFF] font-semibold tabular-nums">
                  {activeSlide.metric}
                </span>
              </div>
            </div>

            <CarouselSlideScreen
              slideIndex={activeIdx}
              t={t}
              onHover={triggerHover}
              socketFilter={socketFilter}
              onChangeFilter={setSocketFilter}
              scanCount={scanCount}
              isScanning={isScanning}
              onRunScan={runScanDemo}
            />
          </div>

          <HoverInfoCard t={t} activeId={hoveredId} side={hoverSide} surface="dark" />
        </div>

        {/* Bottom 01..06 Direct Slide Index Rail */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 font-mono text-[10px]">
          {slides.map((slide, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={slide.index}
                type="button"
                onClick={() => jumpToSlide(idx)}
                aria-pressed={active}
                className={`min-h-[44px] flex items-center justify-between gap-2 border px-3 py-2 text-left cursor-pointer transition-colors ${
                  active
                    ? 'border-[#FFFFFF] bg-[#FFFFFF] text-[#000000] font-bold'
                    : 'border-[#1A1A1A] bg-[#050505] text-[#A3A3A3] hover:border-[#404040] hover:text-[#FFFFFF]'
                }`}
              >
                <span className="tabular-nums">{slide.index}</span>
                <span className="truncate">{slide.title.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
