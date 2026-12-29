import { ShieldCheck, ShieldOff } from 'lucide-react';
import React from 'react';
import { ConnectionFlag } from '../../data/projectTypes';
import { IocMatch } from '../../data/securityWorkbenchTypes';

export type RiskTier = 'ALLOW' | 'LOW' | 'MED' | 'HIGH';

export function computeRiskTier(flags: ConnectionFlag[], iocHits: IocMatch[]): RiskTier {
  if (flags.includes('ALLOWLIST')) return 'ALLOW';
  if (
    iocHits.some((h) => h.risk === 'Critical' || h.risk === 'High') ||
    flags.includes('TEMP_PATH') ||
    flags.includes('PARENT_ALERT')
  ) {
    return 'HIGH';
  }
  if (
    iocHits.length > 0 ||
    flags.includes('APPDATA_PATH') ||
    flags.includes('UNSIGNED') ||
    flags.includes('RARE_PORT') ||
    flags.includes('NEW')
  ) {
    return 'MED';
  }
  return 'LOW';
}

export const RiskBadge: React.FC<{ tier: RiskTier }> = ({ tier }) => {
  const styles: Record<RiskTier, string> = {
    HIGH: 'bg-red-500/12 text-red-700 dark:text-red-300 border-red-500/35',
    MED: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/35',
    LOW: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-400/30',
    ALLOW: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  };

  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded border font-mono text-[10px] font-semibold tracking-wide leading-none ${styles[tier]}`}
    >
      {tier}
    </span>
  );
};

export const SignatureIndicator: React.FC<{
  signed: boolean;
  labelSigned: string;
  labelUnsigned: string;
}> = ({ signed, labelSigned, labelUnsigned }) => (
  <span
    className={`inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap ${
      signed ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
    }`}
  >
    {signed ? (
      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
    ) : (
      <ShieldOff className="w-3.5 h-3.5 shrink-0" />
    )}
    <span>{signed ? labelSigned : labelUnsigned}</span>
  </span>
);

export function buildSparklineSeries(seedText: string, tier: RiskTier): number[] {
  let seed = 0;
  for (let i = 0; i < seedText.length; i++) {
    seed = (seed * 31 + seedText.charCodeAt(i)) % 997;
  }
  const points: number[] = [];
  const count = 10;
  for (let i = 0; i < count; i++) {
    seed = (seed * 73 + 17) % 101;
    let val = seed;
    if (tier === 'HIGH') val = 45 + (seed % 55);
    else if (tier === 'MED') val = 25 + (seed % 55);
    else if (tier === 'ALLOW') val = 10 + (seed % 28);
    else val = 12 + (seed % 40);
    points.push(val);
  }
  return points;
}

export const MiniSparkline: React.FC<{
  seed: string;
  tier: RiskTier;
  width?: number;
  height?: number;
}> = ({ seed, tier, width = 56, height = 18 }) => {
  const data = buildSparklineSeries(seed, tier);
  const max = 100;
  const stepX = width / (data.length - 1);
  const pts = data
    .map((v, i) => {
      const x = (i * stepX).toFixed(1);
      const y = (height - 2 - (v / max) * (height - 4)).toFixed(1);
      return `${x},${y}`;
    })
    .join(' ');

  const strokeClass =
    tier === 'HIGH'
      ? 'stroke-red-500 dark:stroke-red-400'
      : tier === 'MED'
        ? 'stroke-amber-500 dark:stroke-amber-400'
        : tier === 'ALLOW'
          ? 'stroke-emerald-500 dark:stroke-emerald-400'
          : 'nw-accent-stroke';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
        className={strokeClass}
      />
    </svg>
  );
};
