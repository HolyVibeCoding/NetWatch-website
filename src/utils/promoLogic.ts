export type PromoLang = 'uk' | 'ru' | 'en';
export type PreviewThemeId = 'cyber-slate' | 'amber-triage' | 'ice-telemetry';
export type DownloadVariant = 'portable' | 'installer';
export type ModuleId = 'monitoring' | 'system' | 'recovery' | 'tools';
export type TrailerSceneIndex = 0 | 1 | 2 | 3;

export interface ReleaseArtifact {
  variant: DownloadVariant;
  fileName: string;
  version: string;
  sizeLabel: string;
  sizeBytes: number;
  sha256: string;
  architecture: string;
  releaseDate: string;
  signedBy: string;
}

export interface ThemePalette {
  id: PreviewThemeId;
  label: string;
  bgBase: string;
  bgSurface: string;
  bgElevated: string;
  border: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  textPrimary: string;
  textMuted: string;
  ok: string;
  warn: string;
  danger: string;
  chartStroke: string;
  chartFill: string;
}

export const RELEASE_VERSION = 'v3.0.0';
export const RELEASE_DATE = '2026-12-20';
export const TRAILER_SCENE_COUNT = 4;
export const TRAILER_SCENE_DURATION_MS = 5200;

export const RELEASE_ARTIFACTS: Record<DownloadVariant, ReleaseArtifact> = {
  portable: {
    variant: 'portable',
    fileName: 'NetWatch-v3.0.0-win-x64-portable.exe',
    version: RELEASE_VERSION,
    sizeLabel: '18.4 MB',
    sizeBytes: 19293798,
    sha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    architecture: 'Windows 10/11 x64 · Portable Single-File',
    releaseDate: RELEASE_DATE,
    signedBy: 'NetWatch Local Build Key (Self-Verified)',
  },
  installer: {
    variant: 'installer',
    fileName: 'NetWatch-v3.0.0-win-x64-setup.exe',
    version: RELEASE_VERSION,
    sizeLabel: '22.9 MB',
    sizeBytes: 24012390,
    sha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    architecture: 'Windows 10/11 x64 · Signed Setup + WinRE Hook',
    releaseDate: RELEASE_DATE,
    signedBy: 'NetWatch Local Build Key (Self-Verified)',
  },
};

export const PREVIEW_THEMES: Record<PreviewThemeId, ThemePalette> = {
  'cyber-slate': {
    id: 'cyber-slate',
    label: 'Cyber Slate',
    bgBase: '#05080f',
    bgSurface: '#0b111d',
    bgElevated: '#101828',
    border: 'rgba(148, 163, 184, 0.16)',
    accent: '#00f0ff',
    accentSoft: 'rgba(0, 240, 255, 0.11)',
    accentBorder: 'rgba(0, 240, 255, 0.42)',
    textPrimary: '#f1f5f9',
    textMuted: '#94a3b8',
    ok: '#10b981',
    warn: '#ffb020',
    danger: '#f43f5e',
    chartStroke: '#00f0ff',
    chartFill: 'rgba(0, 240, 255, 0.16)',
  },
  'amber-triage': {
    id: 'amber-triage',
    label: 'Amber Triage',
    bgBase: '#0c0905',
    bgSurface: '#16110a',
    bgElevated: '#1f180e',
    border: 'rgba(251, 191, 36, 0.16)',
    accent: '#ffb020',
    accentSoft: 'rgba(255, 176, 32, 0.12)',
    accentBorder: 'rgba(255, 176, 32, 0.46)',
    textPrimary: '#fef3c7',
    textMuted: '#b9a686',
    ok: '#34d399',
    warn: '#fb923c',
    danger: '#f87171',
    chartStroke: '#ffb020',
    chartFill: 'rgba(255, 176, 32, 0.16)',
  },
  'ice-telemetry': {
    id: 'ice-telemetry',
    label: 'Ice Telemetry',
    bgBase: '#060c12',
    bgSurface: '#0b1520',
    bgElevated: '#112030',
    border: 'rgba(125, 211, 252, 0.18)',
    accent: '#7dd3fc',
    accentSoft: 'rgba(125, 211, 252, 0.12)',
    accentBorder: 'rgba(125, 211, 252, 0.45)',
    textPrimary: '#e0f2fe',
    textMuted: '#90abc1',
    ok: '#2dd4bf',
    warn: '#facc15',
    danger: '#fb7185',
    chartStroke: '#7dd3fc',
    chartFill: 'rgba(125, 211, 252, 0.18)',
  },
};

export function getNextSceneIndex(current: number, total = TRAILER_SCENE_COUNT): TrailerSceneIndex {
  const safeTotal = Math.max(1, total);
  return (((current + 1) % safeTotal) as TrailerSceneIndex);
}

export function getPrevSceneIndex(current: number, total = TRAILER_SCENE_COUNT): TrailerSceneIndex {
  const safeTotal = Math.max(1, total);
  return (((current - 1 + safeTotal) % safeTotal) as TrailerSceneIndex);
}

export function computeOverallTrailerProgress(
  sceneIndex: number,
  sceneProgressPct: number,
  total = TRAILER_SCENE_COUNT
): number {
  const clampedScene = Math.max(0, Math.min(total - 1, sceneIndex));
  const clampedPct = Math.max(0, Math.min(100, sceneProgressPct));
  return Math.round(((clampedScene * 100 + clampedPct) / total) * 10) / 10;
}

export function computeTiltAngles(
  normalizedX: number,
  normalizedY: number,
  maxDeg = 7
): { rotateX: number; rotateY: number; glareX: number; glareY: number } {
  const cx = Math.max(-1, Math.min(1, normalizedX));
  const cy = Math.max(-1, Math.min(1, normalizedY));
  return {
    rotateX: Number((-cy * maxDeg).toFixed(2)),
    rotateY: Number((cx * maxDeg).toFixed(2)),
    glareX: Math.round((cx * 0.5 + 0.5) * 100),
    glareY: Math.round((cy * 0.5 + 0.5) * 100),
  };
}

export function computeDownloadStep(currentPct: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  // Smooth ease-out curve simulating chunked download verification reaching 100% around 2.4s
  const t = Math.min(1, elapsedMs / 2400);
  const eased = 1 - Math.pow(1 - t, 3);
  const next = Math.round(eased * 100);
  return Math.max(currentPct, Math.min(100, next));
}

export function formatShortSha(hash: string, prefix = 12, suffix = 10): string {
  if (hash.length <= prefix + suffix + 3) return hash;
  return `${hash.slice(0, prefix)}…${hash.slice(-suffix)}`;
}

export function getReleaseArtifact(variant: DownloadVariant): ReleaseArtifact {
  return RELEASE_ARTIFACTS[variant];
}

export function getThemePalette(id: PreviewThemeId): ThemePalette {
  return PREVIEW_THEMES[id];
}

export function buildDownloadManifest(artifact: ReleaseArtifact): string {
  return [
    `NetWatch ${artifact.version} Release Manifest`,
    `File: ${artifact.fileName}`,
    `Size: ${artifact.sizeLabel} (${artifact.sizeBytes} bytes)`,
    `SHA-256: ${artifact.sha256}`,
    `Target: ${artifact.architecture}`,
    `Released: ${artifact.releaseDate}`,
    `Signer: ${artifact.signedBy}`,
    '',
    'Verification command (PowerShell):',
    `Get-FileHash .\\${artifact.fileName} -Algorithm SHA256`,
    '',
    'Note: Safe Mode is recommended when executing EFI/WinRE repair operations.',
  ].join('\n');
}
