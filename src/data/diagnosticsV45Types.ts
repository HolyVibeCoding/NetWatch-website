export interface AdsStreamEntry {
  name: string;
  sizeBytes: number;
  content: string;
  risk: 'normal' | 'warning' | 'suspicious';
}

export interface HostsEntry {
  lineNumber: number;
  raw: string;
  ip: string;
  domain: string;
  isComment: boolean;
  isStandard: boolean;
  isSuspicious: boolean;
  reason: string;
}

export interface HostsBackupRecord {
  id: string;
  createdAtUtc: string;
  reason: string;
  content: string;
}

export interface DnsCacheEntry {
  id: string;
  domain: string;
  resolvedIp: string;
  recordType: 'A' | 'AAAA' | 'CNAME';
  ttlSec: number;
  source: string;
  status: 'ok' | 'suspicious' | 'blocked';
}

export type HashVerdict = 'Unknown' | 'Clean' | 'Suspicious' | 'Malicious';

export interface HashHistoryEntry {
  id: string;
  sha256: string;
  path: string;
  name: string;
  verdict: HashVerdict;
  tag: string;
  checkedAtUtc: string;
  sourceModule: string;
}

export type TimelineCategory = 'process' | 'network' | 'registry' | 'file';

export interface TimelineEvent {
  id: string;
  timestamp: string;
  sortOrder: number;
  pid: number;
  processName: string;
  category: TimelineCategory;
  action: string;
  target: string;
  severity: 'info' | 'warn' | 'alert';
}

const SUSPICIOUS_HOSTS_DOMAINS = [
  'microsoft.com',
  'windowsupdate.com',
  'defender',
  'smartscreen',
  'virustotal',
  'kaspersky',
  'eset',
  'telemetry',
  'c2-',
  'bank',
  'login',
];

export function parseHostsContent(content: string): HostsEntry[] {
  const lines = content.split(/\r?\n/);
  return lines.map((raw, idx) => {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      return {
        lineNumber: idx + 1,
        raw,
        ip: '',
        domain: '',
        isComment: true,
        isStandard: true,
        isSuspicious: false,
        reason: '',
      };
    }
    const cleanLine = trimmed.split('#')[0].trim();
    const parts = cleanLine.split(/\s+/);
    const ip = parts[0] ?? '';
    const domain = parts.slice(1).join(' ');
    const lowDomain = domain.toLowerCase();

    const isStdLoopback =
      (ip === '127.0.0.1' || ip === '::1') &&
      (lowDomain === 'localhost' || lowDomain === 'localhost.localdomain');

    if (isStdLoopback) {
      return {
        lineNumber: idx + 1,
        raw,
        ip,
        domain,
        isComment: false,
        isStandard: true,
        isSuspicious: false,
        reason: 'Standard loopback',
      };
    }

    const hitsKeyword = SUSPICIOUS_HOSTS_DOMAINS.some((k) => lowDomain.includes(k));
    const isExternalRedirect = ip !== '0.0.0.0' && ip !== '127.0.0.1' && ip !== '::1';

    let reason = 'Custom mapping';
    if (hitsKeyword && (ip === '0.0.0.0' || ip === '127.0.0.1')) {
      reason = 'Blocks security / update / telemetry domain';
    } else if (isExternalRedirect) {
      reason = 'Redirects domain to external IP';
    }

    return {
      lineNumber: idx + 1,
      raw,
      ip,
      domain,
      isComment: false,
      isStandard: false,
      isSuspicious: hitsKeyword || isExternalRedirect,
      reason,
    };
  });
}

export const INITIAL_DNS_CACHE: DnsCacheEntry[] = [
  {
    id: 'dns-1',
    domain: 'cdn-sync-telemetry.example',
    resolvedIp: '203.0.113.44',
    recordType: 'A',
    ttlSec: 42,
    source: 'UDP:53 Cache',
    status: 'suspicious',
  },
  {
    id: 'dns-2',
    domain: 'suspicious-telemetry.example',
    resolvedIp: '0.0.0.0',
    recordType: 'A',
    ttlSec: 604800,
    source: 'hosts file',
    status: 'blocked',
  },
  {
    id: 'dns-3',
    domain: 'update.googleapis.com',
    resolvedIp: '142.250.186.99',
    recordType: 'A',
    ttlSec: 184,
    source: 'DoH Cache',
    status: 'ok',
  },
  {
    id: 'dns-4',
    domain: 'api.github.com',
    resolvedIp: '140.82.121.6',
    recordType: 'A',
    ttlSec: 59,
    source: 'UDP:53 Cache',
    status: 'ok',
  },
  {
    id: 'dns-5',
    domain: 'settings-win.data.microsoft.com',
    resolvedIp: '51.104.136.2',
    recordType: 'A',
    ttlSec: 210,
    source: 'UDP:53 Cache',
    status: 'ok',
  },
  {
    id: 'dns-6',
    domain: 'one.one.one.one',
    resolvedIp: '2606:4700:4700::1111',
    recordType: 'AAAA',
    ttlSec: 300,
    source: 'UDP:53 Cache',
    status: 'ok',
  },
];

export const INITIAL_HASH_HISTORY: HashHistoryEntry[] = [
  {
    id: 'hh-1',
    sha256: '9f8e7d6c5b4a3928172635445566778899aabbccddeeff001122334455667788',
    path: 'C:\\Users\\User\\AppData\\Local\\Temp\\upd_cache\\updater_helper.exe',
    name: 'updater_helper.exe',
    verdict: 'Suspicious',
    tag: 'TempExec / Unsigned',
    checkedAtUtc: '2026-12-28T14:52:10Z',
    sourceModule: 'Файловий менеджер',
  },
  {
    id: 'hh-2',
    sha256: '4a7f2b91c8e3d05471928374650192837465aabbccddeeff0011223344556677',
    path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    name: 'chrome.exe',
    verdict: 'Clean',
    tag: 'Google LLC',
    checkedAtUtc: '2026-12-28T14:48:03Z',
    sourceModule: 'Network',
  },
  {
    id: 'hh-3',
    sha256: 'b1c2d3e4f5a60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
    path: 'C:\\Users\\User\\AppData\\Local\\NetWatchV4\\netwatch.db',
    name: 'netwatch.db',
    verdict: 'Clean',
    tag: 'Local SQLite',
    checkedAtUtc: '2026-12-28T14:41:27Z',
    sourceModule: 'Файловий менеджер',
  },
];

export const INITIAL_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'tl-1',
    timestamp: '14:50:02.118',
    sortOrder: 1,
    pid: 6188,
    processName: 'explorer.exe',
    category: 'process',
    action: 'Process started',
    target: 'C:\\Windows\\explorer.exe (Parent: userinit.exe)',
    severity: 'info',
  },
  {
    id: 'tl-2',
    timestamp: '14:50:19.442',
    sortOrder: 2,
    pid: 11420,
    processName: 'chrome.exe',
    category: 'process',
    action: 'Process started',
    target: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    severity: 'info',
  },
  {
    id: 'tl-3',
    timestamp: '14:50:21.005',
    sortOrder: 3,
    pid: 11420,
    processName: 'chrome.exe',
    category: 'network',
    action: 'TCP ESTABLISHED',
    target: '142.250.186.99:443 (update.googleapis.com)',
    severity: 'info',
  },
  {
    id: 'tl-4',
    timestamp: '14:51:04.731',
    sortOrder: 4,
    pid: 15912,
    processName: 'powershell.exe',
    category: 'process',
    action: 'Suspicious parent chain',
    target: 'chrome.exe (11420) → powershell.exe -WindowStyle Hidden',
    severity: 'alert',
  },
  {
    id: 'tl-5',
    timestamp: '14:51:06.210',
    sortOrder: 5,
    pid: 15912,
    processName: 'powershell.exe',
    category: 'file',
    action: 'File created (+ADS)',
    target: 'C:\\Users\\User\\AppData\\Local\\Temp\\upd_cache\\updater_helper.exe:Zone.Identifier',
    severity: 'warn',
  },
  {
    id: 'tl-6',
    timestamp: '14:51:08.504',
    sortOrder: 6,
    pid: 18244,
    processName: 'updater_helper.exe',
    category: 'process',
    action: 'Unsigned Temp launch',
    target: 'AppData\\Local\\Temp\\upd_cache\\updater_helper.exe /silent',
    severity: 'alert',
  },
  {
    id: 'tl-7',
    timestamp: '14:51:09.119',
    sortOrder: 7,
    pid: 18244,
    processName: 'updater_helper.exe',
    category: 'network',
    action: 'Outbound TCP beacon',
    target: '203.0.113.44:4444 (cdn-sync-telemetry.example)',
    severity: 'alert',
  },
  {
    id: 'tl-8',
    timestamp: '14:51:10.032',
    sortOrder: 8,
    pid: 18244,
    processName: 'updater_helper.exe',
    category: 'registry',
    action: 'Persistence write',
    target: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce\\TempUpdaterTask',
    severity: 'alert',
  },
  {
    id: 'tl-9',
    timestamp: '14:51:14.660',
    sortOrder: 9,
    pid: 18244,
    processName: 'updater_helper.exe',
    category: 'registry',
    action: 'IFEO hijack detected',
    target: 'HKLM\\...\\IFEO\\taskmgr.exe → Debugger',
    severity: 'alert',
  },
  {
    id: 'tl-10',
    timestamp: '14:51:18.902',
    sortOrder: 10,
    pid: 0,
    processName: 'System',
    category: 'file',
    action: 'hosts modified',
    target: 'C:\\Windows\\System32\\drivers\\etc\\hosts (non-standard entry)',
    severity: 'warn',
  },
];

export function isSuspiciousCommandPath(cmd: string): boolean {
  const low = cmd.toLowerCase();
  return (
    low.includes('\\temp\\') ||
    low.includes('/temp/') ||
    low.includes('\\appdata\\local\\temp') ||
    low.includes('\\appdata\\roaming\\') ||
    low.includes('appdata\\')
  );
}
