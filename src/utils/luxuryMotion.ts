export type V4Lang = 'uk' | 'ru' | 'en';
export type V4Variant = 'compact' | 'setup' | 'winre';
export type HoverSide = 'left' | 'right';

export const V4_RELEASE_TAG = 'v4.0.8';
export const V4_REPO_URL = 'https://github.com/HolyVibeCoding/NetWatch';
export const V4_RELEASE_URL = 'https://github.com/HolyVibeCoding/NetWatch/releases/tag/v4.0.8';
export const V4_SHA256SUMS_URL =
  'https://github.com/HolyVibeCoding/NetWatch/releases/download/v4.0.8/SHA256SUMS.txt';

export interface V4Artifact {
  variant: V4Variant;
  fileName: string;
  sizeLabel: string;
  sha256: string;
  version: string;
  date: string;
  downloadUrl: string;
}

export const V4_ARTIFACTS: Record<V4Variant, V4Artifact> = {
  compact: {
    variant: 'compact',
    fileName: 'NetWatch-v4-win-x64-Compact.exe',
    sizeLabel: '3.2 MB',
    sha256: 'b15ba13d5a152ab57b05b496e2d997604a6db41f7c1bea90c9ef96516ca29c1a',
    version: V4_RELEASE_TAG,
    date: '2026-12-31',
    downloadUrl:
      'https://github.com/HolyVibeCoding/NetWatch/releases/download/v4.0.8/NetWatch-v4-win-x64-Compact.exe',
  },
  setup: {
    variant: 'setup',
    fileName: 'NetWatch-v4-Setup-x64.exe',
    sizeLabel: '48.8 MB',
    sha256: '83f253b682a976b1a4b30e5b5b99fa51af58e7fd4fcc8d5f3392d1d0f5c4c47f',
    version: V4_RELEASE_TAG,
    date: '2026-12-31',
    downloadUrl:
      'https://github.com/HolyVibeCoding/NetWatch/releases/download/v4.0.8/NetWatch-v4-Setup-x64.exe',
  },
  winre: {
    variant: 'winre',
    fileName: 'NetWatch-v4-win-x64-WinRE.exe',
    sizeLabel: '69.7 MB',
    sha256: '9014e6581d70ff4290bec371c7e7365c91333d5c9e7cfc7bae72e471ffbbb757',
    version: V4_RELEASE_TAG,
    date: '2026-12-31',
    downloadUrl:
      'https://github.com/HolyVibeCoding/NetWatch/releases/download/v4.0.8/NetWatch-v4-win-x64-WinRE.exe',
  },
};

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * clamp01(t);
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function computeSectionProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number
): number {
  const totalTravel = Math.max(1, rectHeight - viewportHeight);
  return clamp01(-rectTop / totalTravel);
}

export const SHA_COPY_FEEDBACK_MS = 1500;

export function computeHero3D(
  pointerX: number,
  pointerY: number,
  scrollProgress: number,
  isMobile = false
): { rotateX: number; rotateY: number; translateY: number; textY: number; scale: number } {
  const px = Math.max(-1, Math.min(1, pointerX));
  const py = Math.max(-1, Math.min(1, pointerY));
  const s = clamp01(scrollProgress);
  const rotScale = isMobile ? 0.65 : 1;
  return {
    rotateX: Number(((9 - py * 12 + s * 18) * rotScale).toFixed(2)),
    rotateY: Number(((-7 + px * 16 - s * 12) * rotScale).toFixed(2)),
    translateY: Number((s * -48).toFixed(1)),
    textY: Number((s * -24).toFixed(1)),
    scale: Number((1 - s * 0.08).toFixed(3)),
  };
}

export interface ExplodedLayerTransform {
  index: number;
  translateZ: number;
  translateY: number;
  translateX: number;
  opacity: number;
}

export function computeExplodedRigAngle(progress: number): {
  rotateX: number;
  rotateZ: number;
} {
  const p = easeOutCubic(progress);
  return {
    rotateX: Number(lerp(24, 48, p).toFixed(2)),
    rotateZ: Number(lerp(-6, -14, p).toFixed(2)),
  };
}

export function pickRandomHoverSide(rng: () => number = Math.random): HoverSide {
  return rng() < 0.5 ? 'left' : 'right';
}

export function computeExplodedPointerTilt(
  pointerX: number,
  pointerY: number
): { tiltX: number; tiltY: number } {
  const px = Math.max(-1, Math.min(1, pointerX));
  const py = Math.max(-1, Math.min(1, pointerY));
  return {
    tiltX: Number((-py * 7).toFixed(2)),
    tiltY: Number((px * 9).toFixed(2)),
  };
}

export function computeExplodedLayers(
  progress: number,
  layerCount = 4
): ExplodedLayerTransform[] {
  const spread = easeOutCubic(progress);

  if (layerCount >= 8) {
    const half = Math.ceil(layerCount / 2);
    const wingCenter = (half - 1) / 2;
    const zSteps = [240, 100, -40, -180, 180, 40, -100, -240];

    return Array.from({ length: layerCount }, (_, index) => {
      const isLeftWing = index < half;
      const slot = isLeftWing ? index : index - half;
      const wingOffset = wingCenter - slot;
      const xMag = isLeftWing
        ? 255 + (half - 1 - slot) * 44
        : 255 + slot * 44;
      const translateX = Number(((isLeftWing ? -xMag : xMag) * spread).toFixed(1));
      const translateY = Number((wingOffset * -90 * spread).toFixed(1));
      const rawZ =
        zSteps[index] !== undefined
          ? zSteps[index]
          : (wingOffset * 130 + (isLeftWing ? 30 : -30));
      const translateZ = Number((rawZ * spread).toFixed(1));

      return {
        index,
        translateZ,
        translateY,
        translateX,
        opacity: Number((0.94 + (1 - Math.abs(wingOffset) / half) * 0.06).toFixed(2)),
      };
    });
  }

  const center = (layerCount - 1) / 2;
  return Array.from({ length: layerCount }, (_, index) => {
    const offset = center - index;
    return {
      index,
      translateZ: Number((offset * 102 * spread).toFixed(1)),
      translateY: Number((offset * -44 * spread).toFixed(1)),
      translateX: Number((offset * 20 * spread).toFixed(1)),
      opacity: Number((0.92 + (1 - Math.abs(offset) / Math.max(1, layerCount)) * 0.08).toFixed(2)),
    };
  });
}

export function computeShowcaseCardScale(
  cardCenterY: number,
  viewportHeight: number
): { scale: number; translateY: number; textParallaxY: number; opacity: number } {
  if (viewportHeight <= 0) {
    return { scale: 1, translateY: 0, textParallaxY: 0, opacity: 1 };
  }
  const vhCenter = viewportHeight * 0.5;
  const signedDelta = (cardCenterY - vhCenter) / (viewportHeight * 0.85);
  const clampedSigned = Math.max(-1, Math.min(1, signedDelta));
  const focus = 1 - Math.abs(clampedSigned);
  return {
    scale: Number(lerp(0.9, 1, easeOutCubic(focus)).toFixed(3)),
    translateY: Number(lerp(36, 0, easeOutCubic(focus)).toFixed(1)),
    textParallaxY: Number((clampedSigned * -26).toFixed(1)),
    opacity: Number(lerp(0.55, 1, focus).toFixed(2)),
  };
}

export function computeV4DownloadProgress(elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  const t = Math.min(1, elapsedMs / 2000);
  return Math.round(easeOutCubic(t) * 100);
}

export function buildV4Manifest(artifact: V4Artifact): string {
  return [
    `NETWATCH ${artifact.version}`,
    `FILE: ${artifact.fileName}`,
    `SIZE: ${artifact.sizeLabel}`,
    `DATE: ${artifact.date}`,
    `SHA-256: ${artifact.sha256}`,
    '',
    `Get-FileHash .\\${artifact.fileName} -Algorithm SHA256`,
  ].join('\n');
}

export const INSPECTOR_IDS = [
  'tcp-udp',
  'scanner-21',
  'snapshots-diff',
  'ads',
  'hosts',
  'timeline',
  'safe-mode',
  'winre-efi',
] as const;

export type InspectorId = (typeof INSPECTOR_IDS)[number];

export function wrapCarouselIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (((current + delta) % total) + total) % total;
}

export function formatPositionCounter(index: number, total: number): string {
  const safeTotal = Math.max(1, total);
  const safeIndex = wrapCarouselIndex(index, 0, safeTotal) + 1;
  return `${String(safeIndex).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}

export function resolveSwipeDelta(
  startX: number,
  endX: number,
  threshold = 42
): -1 | 0 | 1 {
  const diff = endX - startX;
  if (Math.abs(diff) < threshold) return 0;
  return diff < 0 ? 1 : -1;
}
