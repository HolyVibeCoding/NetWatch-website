export type V4Lang = 'uk' | 'ru' | 'en';
export type V4ThemeId = 'cyber-slate' | 'amber-triage' | 'light-studio';
export type V4DownloadVariant = 'portable' | 'installer';
export type V4TrailerSceneId = 0 | 1 | 2 | 3;

export interface V4ThemePalette {
  id: V4ThemeId;
  label: string;
  isLight: boolean;
  windowBg: string;
  sidebarBg: string;
  panelBg: string;
  rowHover: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  ok: string;
  okSoft: string;
  alert: string;
  alertSoft: string;
  chartStroke: string;
}

export interface V4ReleaseArtifact {
  variant: V4DownloadVariant;
  version: string;
  releaseDate: string;
  fileName: string;
  sizeLabel: string;
  sizeBytes: number;
  sha256: string;
  target: string;
}

export const V4_RELEASE_VERSION = 'v4.0.0';
export const V4_RELEASE_DATE = '2026-12-28';

export const V4_THEMES: Record<V4ThemeId, V4ThemePalette> = {
  'cyber-slate': {
    id: 'cyber-slate',
    label: 'Cyber Slate',
    isLight: false,
    windowBg: '#0a0e17',
    sidebarBg: '#070a11',
    panelBg: '#101724',
    rowHover: 'rgba(255,255,255,0.03)',
    border: 'rgba(148,163,184,0.16)',
    textPrimary: '#f1f5f9',
    textSecondary: '#cbd5e1',
    textMuted: '#8596ad',
    accent: '#00d8f5',
    accentSoft: 'rgba(0,216,245,0.12)',
    accentText: '#67e8f9',
    ok: '#10b981',
    okSoft: 'rgba(16,185,129,0.13)',
    alert: '#f59e0b',
    alertSoft: 'rgba(245,158,11,0.14)',
    chartStroke: '#00d8f5',
  },
  'amber-triage': {
    id: 'amber-triage',
    label: 'Amber Triage',
    isLight: false,
    windowBg: '#110d07',
    sidebarBg: '#0b0804',
    panelBg: '#1a140b',
    rowHover: 'rgba(255,190,90,0.04)',
    border: 'rgba(245,158,11,0.2)',
    textPrimary: '#fef3c7',
    textSecondary: '#e5cfa0',
    textMuted: '#a69168',
    accent: '#f59e0b',
    accentSoft: 'rgba(245,158,11,0.15)',
    accentText: '#fcd34d',
    ok: '#34d399',
    okSoft: 'rgba(52,211,153,0.14)',
    alert: '#fb7185',
    alertSoft: 'rgba(251,113,133,0.14)',
    chartStroke: '#f59e0b',
  },
  'light-studio': {
    id: 'light-studio',
    label: 'Light Studio',
    isLight: true,
    windowBg: '#ffffff',
    sidebarBg: '#f4f5f8',
    panelBg: '#f8fafc',
    rowHover: 'rgba(15,23,42,0.03)',
    border: 'rgba(15,23,42,0.10)',
    textPrimary: '#0f172a',
    textSecondary: '#334155',
    textMuted: '#64748b',
    accent: '#0071e3',
    accentSoft: 'rgba(0,113,227,0.10)',
    accentText: '#005bb5',
    ok: '#059669',
    okSoft: 'rgba(5,150,105,0.10)',
    alert: '#d97706',
    alertSoft: 'rgba(217,119,6,0.11)',
    chartStroke: '#0071e3',
  },
};

export const V4_RELEASE_ARTIFACTS: Record<V4DownloadVariant, V4ReleaseArtifact> = {
  portable: {
    variant: 'portable',
    version: V4_RELEASE_VERSION,
    releaseDate: V4_RELEASE_DATE,
    fileName: 'NetWatch-v4.0.0-win-x64-portable.exe',
    sizeLabel: '19.2 MB',
    sizeBytes: 20132659,
    sha256: '7c4a8d09ca3762af61e59520943dc26494f8941b8e2f63d12c904b7399a1e542',
    target: 'Windows 10 / 11 x64 · Portable Single-File',
  },
  installer: {
    variant: 'installer',
    version: V4_RELEASE_VERSION,
    releaseDate: V4_RELEASE_DATE,
    fileName: 'NetWatch-v4.0.0-win-x64-setup.exe',
    sizeLabel: '24.6 MB',
    sizeBytes: 25794969,
    sha256: 'b13f2c8e940a7612d54be009c8a71234e56f7890a1b2c3d4e5f60718293a4b5c',
    target: 'Windows 10 / 11 x64 · Installer + WinRE Toolkit',
  },
};

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeTiltAngles(
  normX: number,
  normY: number,
  maxDeg = 6
): { rotateX: number; rotateY: number; shineX: number; shineY: number } {
  const cx = Math.max(-1, Math.min(1, normX));
  const cy = Math.max(-1, Math.min(1, normY));
  const rx = -cy * maxDeg;
  const ry = cx * maxDeg;
  return {
    rotateX: Object.is(rx, -0) ? 0 : Number(rx.toFixed(2)),
    rotateY: Object.is(ry, -0) ? 0 : Number(ry.toFixed(2)),
    shineX: Math.round((cx * 0.5 + 0.5) * 100),
    shineY: Math.round((cy * 0.5 + 0.5) * 100),
  };
}

/**
 * Computes scroll-driven 3D separation for the 4 Exploded UI Layers.
 * `progress` is in [0, 1] where 0 = compact stacked window and 1 = fully exploded layers.
 */
export function computeExplodedLayerTransform(
  layerIndex: number,
  totalLayers: number,
  progress: number
): { translateY: number; translateZ: number; rotateX: number; opacity: number } {
  const p = clamp01(progress);
  const safeTotal = Math.max(1, totalLayers);
  const centered = layerIndex - (safeTotal - 1) / 2;

  // Spread layers vertically and in Z depth so every UI sheet stays legible
  const rawY = Math.round(centered * p * 128);
  const rawZ = Math.round((safeTotal - 1 - layerIndex) * p * 44 - p * 40);
  const translateY = rawY === 0 ? 0 : rawY;
  const translateZ = rawZ === 0 ? 0 : rawZ;
  const rotateX = Number((p * 11).toFixed(2));
  const opacity = Number((0.92 + 0.08 * (1 - Math.abs(centered) / safeTotal)).toFixed(2));

  return { translateY, translateZ, rotateX, opacity };
}

export function computeDownloadProgress(elapsedMs: number, durationMs = 2200): number {
  if (elapsedMs <= 0 || durationMs <= 0) return 0;
  const t = clamp01(elapsedMs / durationMs);
  const eased = 1 - Math.pow(1 - t, 3);
  return Math.round(eased * 100);
}

export function getV4Theme(id: V4ThemeId): V4ThemePalette {
  return V4_THEMES[id];
}

export function getV4Artifact(variant: V4DownloadVariant): V4ReleaseArtifact {
  return V4_RELEASE_ARTIFACTS[variant];
}

export function buildV4Manifest(artifact: V4ReleaseArtifact): string {
  return [
    `NetWatch ${artifact.version} — Release Manifest`,
    `File: ${artifact.fileName}`,
    `Size: ${artifact.sizeLabel} (${artifact.sizeBytes} bytes)`,
    `SHA-256: ${artifact.sha256}`,
    `Target: ${artifact.target}`,
    `Release Date: ${artifact.releaseDate}`,
    '',
    'Verify integrity in PowerShell:',
    `Get-FileHash .\\${artifact.fileName} -Algorithm SHA256`,
    '',
    'Recommended: boot into Windows Safe Mode before EFI / WinRE modifications.',
  ].join('\n');
}
