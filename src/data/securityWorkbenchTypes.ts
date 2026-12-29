import { AppLanguage } from '../i18n/LocaleContext';
import { MockAutoRunItem, MockConnection } from './projectTypes';

export type SnapshotCategory = 'process' | 'autorun' | 'network' | 'registry';

export interface SnapshotItem {
  key: string;
  category: SnapshotCategory;
  name: string;
  value: string;
  detail: string;
}

export interface SystemSnapshot {
  schema: 'netwatch.snapshot.v1';
  id: string;
  label: string;
  createdAtUtc: string;
  host: string;
  items: SnapshotItem[];
}

export type DiffStatus = 'new' | 'changed' | 'removed' | 'unchanged';

export interface SnapshotDiffRow {
  key: string;
  category: SnapshotCategory;
  name: string;
  status: DiffStatus;
  beforeValue: string;
  afterValue: string;
  detail: string;
}

export type IocRuleType = 'domain' | 'ip' | 'path' | 'sha256';
export type IocRiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface IocRule {
  id: string;
  type: IocRuleType;
  pattern: string;
  risk: IocRiskLevel;
  note: string;
  enabled: boolean;
}

export interface IocMatch {
  ruleId: string;
  type: IocRuleType;
  pattern: string;
  risk: IocRiskLevel;
  note: string;
}

export interface WorkbenchProfile {
  schema: 'netwatch.profile.v1';
  exportedAtUtc: string;
  language: AppLanguage;
  safeMode: boolean;
  hideLocal: boolean;
  includeUdp: boolean;
  onlySuspicious: boolean;
  allowlistProcessKeys: string[];
  iocRules: IocRule[];
}

export const DEFAULT_IOC_RULES: IocRule[] = [
  {
    id: 'ioc-1',
    type: 'path',
    pattern: '\\AppData\\Local\\Temp\\',
    risk: 'High',
    note: 'Execution from user Temp folder',
    enabled: true,
  },
  {
    id: 'ioc-2',
    type: 'domain',
    pattern: 'cdn-sync-telemetry',
    risk: 'Critical',
    note: 'Suspicious C2 / telemetry beacon pattern',
    enabled: true,
  },
  {
    id: 'ioc-3',
    type: 'ip',
    pattern: '185.199.',
    risk: 'Low',
    note: 'Review outbound CDN endpoints',
    enabled: false,
  },
  {
    id: 'ioc-4',
    type: 'path',
    pattern: 'taskmgr.exe',
    risk: 'Critical',
    note: 'Watch IFEO / Debugger hijacks targeting Task Manager',
    enabled: true,
  },
  {
    id: 'ioc-5',
    type: 'path',
    pattern: 'bootmgfw.efi',
    risk: 'High',
    note: 'EFI bootloader modification check',
    enabled: true,
  },
];

export const RISK_ORDER: Record<IocRiskLevel, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export function matchConnectionIoc(conn: MockConnection, rules: IocRule[]): IocMatch[] {
  const matches: IocMatch[] = [];
  for (const r of rules) {
    if (!r.enabled || !r.pattern.trim()) continue;
    const p = r.pattern.trim().toLowerCase();
    let hit = false;
    if (r.type === 'domain') hit = conn.domain.toLowerCase().includes(p);
    else if (r.type === 'ip') hit = conn.remoteAddress.toLowerCase().includes(p);
    else if (r.type === 'path') hit = conn.executablePath.toLowerCase().includes(p);
    else if (r.type === 'sha256') hit = conn.sha256.toLowerCase().includes(p);

    if (hit) {
      matches.push({ ruleId: r.id, type: r.type, pattern: r.pattern, risk: r.risk, note: r.note });
    }
  }
  return matches.sort((a, b) => RISK_ORDER[b.risk] - RISK_ORDER[a.risk]);
}

export function matchScannerStepIoc(text: string, rules: IocRule[]): IocMatch[] {
  const low = text.toLowerCase();
  const matches: IocMatch[] = [];
  for (const r of rules) {
    if (!r.enabled || !r.pattern.trim()) continue;
    if (low.includes(r.pattern.trim().toLowerCase())) {
      matches.push({ ruleId: r.id, type: r.type, pattern: r.pattern, risk: r.risk, note: r.note });
    }
  }
  return matches.sort((a, b) => RISK_ORDER[b.risk] - RISK_ORDER[a.risk]);
}

export function captureSnapshot(
  label: string,
  connections: MockConnection[],
  autorun: MockAutoRunItem[],
  extraRegistry: Array<{ key: string; value: string; detail: string }> = []
): SystemSnapshot {
  const items: SnapshotItem[] = [];

  for (const c of connections) {
    items.push({
      key: `proc:${c.processName}:${c.pid}`,
      category: 'process',
      name: `${c.processName} (PID ${c.pid})`,
      value: c.executablePath,
      detail: `Parent: ${c.parentName} (${c.parentPid})`,
    });
    items.push({
      key: `net:${c.protocol}:${c.processName}:${c.remoteAddress}:${c.remotePort}`,
      category: 'network',
      name: `${c.processName} → ${c.remoteAddress}:${c.remotePort}`,
      value: `${c.protocol} ${c.state}`,
      detail: `${c.domain} · ${c.countryCode}`,
    });
  }

  for (const a of autorun) {
    items.push({
      key: `auto:${a.hive}:${a.location}:${a.name}`,
      category: 'autorun',
      name: a.name,
      value: `${a.enabled ? 'ON' : 'OFF'} · ${a.command}`,
      detail: `${a.hive}\\${a.location}`,
    });
  }

  const baseReg =
    extraRegistry.length > 0
      ? extraRegistry
      : [
          {
            key: 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\\Shell',
            value: 'explorer.exe',
            detail: 'Winlogon shell',
          },
          {
            key: 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Windows\\LoadAppInit_DLLs',
            value: '0',
            detail: 'AppInit policy',
          },
          {
            key: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\BootExecute',
            value: 'autocheck autochk *',
            detail: 'Boot verification',
          },
        ];

  for (const r of baseReg) {
    items.push({
      key: `reg:${r.key}`,
      category: 'registry',
      name: r.key,
      value: r.value,
      detail: r.detail,
    });
  }

  return {
    schema: 'netwatch.snapshot.v1',
    id: `snap-${Date.now()}`,
    label,
    createdAtUtc: new Date().toISOString(),
    host: 'WORKSTATION-WIN11',
    items,
  };
}

export function computeSnapshotDiff(
  before: SystemSnapshot,
  after: SystemSnapshot
): SnapshotDiffRow[] {
  const beforeMap = new Map(before.items.map((i) => [i.key, i]));
  const afterMap = new Map(after.items.map((i) => [i.key, i]));
  const rows: SnapshotDiffRow[] = [];

  for (const [key, item] of afterMap) {
    const prev = beforeMap.get(key);
    if (!prev) {
      rows.push({
        key,
        category: item.category,
        name: item.name,
        status: 'new',
        beforeValue: '—',
        afterValue: item.value,
        detail: item.detail,
      });
    } else if (prev.value !== item.value) {
      rows.push({
        key,
        category: item.category,
        name: item.name,
        status: 'changed',
        beforeValue: prev.value,
        afterValue: item.value,
        detail: item.detail,
      });
    } else {
      rows.push({
        key,
        category: item.category,
        name: item.name,
        status: 'unchanged',
        beforeValue: prev.value,
        afterValue: item.value,
        detail: item.detail,
      });
    }
  }

  for (const [key, prev] of beforeMap) {
    if (!afterMap.has(key)) {
      rows.push({
        key,
        category: prev.category,
        name: prev.name,
        status: 'removed',
        beforeValue: prev.value,
        afterValue: '—',
        detail: prev.detail,
      });
    }
  }

  const order: Record<DiffStatus, number> = { new: 0, changed: 1, removed: 2, unchanged: 3 };
  return rows.sort((a, b) => order[a.status] - order[b.status]);
}

export function buildIncidentCaseExports(
  conn: MockConnection,
  iocMatches: IocMatch[],
  tags: string[],
  notes: string,
  lang: AppLanguage
): { json: string; markdown: string; fileStem: string } {
  const generatedAtUtc = new Date().toISOString();
  const payload = {
    schema: 'netwatch.incident.v1',
    app: 'NetWatch v4',
    language: lang,
    generatedAtUtc,
    tags,
    notes,
    metadata: {
      processName: conn.processName,
      pid: conn.pid,
      parentName: conn.parentName,
      parentPid: conn.parentPid,
      executablePath: conn.executablePath,
      sha256: conn.sha256,
      signed: conn.isSigned,
      signer: conn.signer,
      protocol: conn.protocol,
      remoteEndpoint: `${conn.remoteAddress}:${conn.remotePort}`,
      state: conn.state,
      domain: conn.domain,
      country: conn.country,
      countryCode: conn.countryCode,
      firstSeen: conn.firstSeen,
      flags: conn.flags,
    },
    iocMatches,
  };

  const mdLines = [
    `# Incident Case: ${conn.processName} (PID ${conn.pid})`,
    '',
    `- **Generated (UTC):** \`${generatedAtUtc}\``,
    `- **App:** NetWatch v4`,
    `- **Tags:** ${tags.length > 0 ? tags.map((tg) => `\`${tg}\``).join(', ') : '—'}`,
    `- **Flags:** ${conn.flags.length > 0 ? conn.flags.join(', ') : 'None'}`,
    '',
    '## Process & Network Metadata',
    '',
    `| Field | Value |`,
    `| :--- | :--- |`,
    `| Process | \`${conn.processName}\` (PID \`${conn.pid}\`) |`,
    `| Parent | \`${conn.parentName}\` (PID \`${conn.parentPid}\`) |`,
    `| Executable | \`${conn.executablePath}\` |`,
    `| SHA-256 | \`${conn.sha256}\` |`,
    `| Signature | ${conn.signer} (${conn.isSigned ? 'Signed' : 'Unsigned'}) |`,
    `| Endpoint | \`${conn.protocol} ${conn.remoteAddress}:${conn.remotePort}\` (${conn.state}) |`,
    `| Domain / Geo | ${conn.domain} (${conn.country}) |`,
    '',
    '## IOC Matches',
    '',
    ...(iocMatches.length === 0
      ? ['No local IOC rule matches.']
      : iocMatches.map(
          (m) => `- **[${m.risk}]** \`${m.type}\`: \`${m.pattern}\` — ${m.note || 'Rule match'}`
        )),
    '',
    '## Analyst Notes',
    '',
    notes.trim() || '_No notes provided._',
    '',
  ];

  const safeName = conn.processName.replace(/[^a-zA-Z0-9._-]/g, '_');
  return {
    json: JSON.stringify(payload, null, 2),
    markdown: mdLines.join('\n'),
    fileStem: `netwatch-case-${safeName}-${conn.pid}`,
  };
}

export function triggerTextDownload(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
