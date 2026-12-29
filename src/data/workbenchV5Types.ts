export type ColumnId = 'protocol' | 'process' | 'pid' | 'endpoint' | 'sign' | 'activity' | 'risks';

export type TablePresetId = 'soc' | 'triage' | 'minimal';

export interface ColumnConfig {
  preset: TablePresetId;
  visible: Record<ColumnId, boolean>;
  order: ColumnId[];
}

export const TABLE_PRESETS: Record<TablePresetId, ColumnConfig> = {
  soc: {
    preset: 'soc',
    visible: {
      protocol: true,
      process: true,
      pid: true,
      endpoint: true,
      sign: true,
      activity: true,
      risks: true,
    },
    order: ['protocol', 'process', 'pid', 'endpoint', 'sign', 'activity', 'risks'],
  },
  triage: {
    preset: 'triage',
    visible: {
      protocol: false,
      process: true,
      pid: true,
      endpoint: true,
      sign: true,
      activity: false,
      risks: true,
    },
    order: ['process', 'risks', 'sign', 'endpoint', 'pid', 'protocol', 'activity'],
  },
  minimal: {
    preset: 'minimal',
    visible: {
      protocol: false,
      process: true,
      pid: false,
      endpoint: true,
      sign: false,
      activity: false,
      risks: true,
    },
    order: ['process', 'endpoint', 'risks', 'pid', 'sign', 'activity', 'protocol'],
  },
};

export type QuarantineItemType = 'file' | 'registry' | 'process';

export interface QuarantineStageItem {
  id: string;
  type: QuarantineItemType;
  target: string;
  label: string;
  reason: string;
  sha256?: string;
  checked: boolean;
  addedAtUtc: string;
}

export const INITIAL_QUARANTINE_ITEMS: QuarantineStageItem[] = [
  {
    id: 'qs-1',
    type: 'file',
    label: 'updater_helper.exe',
    target: 'C:\\Users\\User\\AppData\\Local\\Temp\\upd_cache\\updater_helper.exe',
    reason: 'Unsigned Temp executable + hidden ADS cfg_payload',
    sha256: '9f8e7d6c5b4a3928172635445566778899aabbccddeeff001122334455667788',
    checked: true,
    addedAtUtc: '2026-12-28T15:02:14Z',
  },
  {
    id: 'qs-2',
    type: 'registry',
    label: 'TempUpdaterTask',
    target: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce\\TempUpdaterTask',
    reason: 'Persistence entry pointing to Temp folder',
    checked: true,
    addedAtUtc: '2026-12-28T15:03:08Z',
  },
];

export type AuditActionType = 'filter' | 'export' | 'confirm' | 'safemode' | 'ioc' | 'quarantine' | 'ui';

export interface SessionAuditEntry {
  id: string;
  timestamp: string;
  type: AuditActionType;
  actor: string;
  action: string;
  detail: string;
}

export function redactSensitiveText(input: string, enabled: boolean): string {
  if (!enabled || !input) return input;
  return input
    // Windows user profile folders
    .replace(/(C:\\Users\\)([^\\/\s"']+)/gi, '$1<USER>')
    // IPv4 addresses (mask first 3 octets)
    .replace(/\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g, 'xxx.xxx.xxx.$4')
    // Bearer / API-like tokens
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1<TOKEN>')
    .replace(/(token=|key=|secret=)[^\s&;,]+/gi, '$1<REDACTED>');
}
