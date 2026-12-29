import { RefreshCw, RotateCcw, Save, Search, ShieldCheck } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  DnsCacheEntry,
  HostsBackupRecord,
  INITIAL_DNS_CACHE,
  parseHostsContent,
} from '../../data/diagnosticsV45Types';
import { useLocale } from '../../i18n/LocaleContext';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
  onTimelineEvent?: (category: 'file' | 'network', action: string, target: string, severity: 'info' | 'warn' | 'alert') => void;
}

type NHelperSubTab = 'hosts' | 'dns_cache' | 'repair' | 'adapters' | 'diag';

const DEFAULT_HOSTS =
  '# Windows hosts file\n127.0.0.1       localhost\n::1             localhost\n0.0.0.0         suspicious-telemetry.example\n203.0.113.44  updates.example\n0.0.0.0         reputation.example';

export const NHelperFullPanel: React.FC<TabProps> = ({
  onLog,
  onRequestConfirm,
  onTimelineEvent,
}) => {
  const { t } = useLocale();
  const [subTab, setSubTab] = useState<NHelperSubTab>('hosts');
  const [hostsText, setHostsText] = useState(DEFAULT_HOSTS);
  const [draftHosts, setDraftHosts] = useState(DEFAULT_HOSTS);
  const [backups, setBackups] = useState<HostsBackupRecord[]>([]);
  const [dnsEntries, setDnsEntries] = useState<DnsCacheEntry[]>(INITIAL_DNS_CACHE);
  const [dnsSearch, setDnsSearch] = useState('');
  const [newBlockDomain, setNewBlockDomain] = useState('');
  const [hostInput, setHostInput] = useState('1.1.1.1');
  const [diagLog, setDiagLog] = useState('Оберіть Ping, Traceroute, DNS або сканування портів.');
  const [firewallRules, setFirewallRules] = useState([
    { name: 'Block updater_helper.exe', dir: 'Out', action: 'Block', target: '203.0.113.44' },
    { name: 'Allow Local Dev Port 3000', dir: 'In', action: 'Allow', target: '127.0.0.1:3000' },
  ]);

  const parsedHosts = useMemo(
    () => parseHostsContent(hostsText).filter((e) => !e.isComment),
    [hostsText]
  );

  const suspiciousHostsCount = useMemo(
    () => parsedHosts.filter((e) => e.isSuspicious).length,
    [parsedHosts]
  );

  const filteredDns = useMemo(() => {
    const q = dnsSearch.trim().toLowerCase();
    if (!q) return dnsEntries;
    return dnsEntries.filter(
      (d) =>
        d.domain.toLowerCase().includes(q) ||
        d.resolvedIp.toLowerCase().includes(q) ||
        d.source.toLowerCase().includes(q)
    );
  }, [dnsEntries, dnsSearch]);

  const createBackup = (reason: string, content: string) => {
    const rec: HostsBackupRecord = {
      id: `bak-${Date.now()}`,
      createdAtUtc: new Date().toISOString().replace('T', ' ').slice(0, 19),
      reason,
      content,
    };
    setBackups((prev) => [rec, ...prev.slice(0, 7)]);
    onLog('INFO', 'HostsAudit', `${t.diag.hostsBackupDone}: ${reason} (${rec.createdAtUtc})`);
  };

  const applyHostsWithBackup = (nextContent: string, reason: string, confirmTitle: string, confirmMsg: string) => {
    onRequestConfirm(confirmTitle, confirmMsg, t.diag.hostsSaveBtn, () => {
      createBackup(reason, hostsText);
      setHostsText(nextContent);
      setDraftHosts(nextContent);
      onLog('WARN', 'NHelper', `hosts updated (${reason})`);
      onTimelineEvent?.('file', `hosts updated (${reason})`, 'C:\\Windows\\System32\\drivers\\etc\\hosts', 'warn');
    });
  };

  const addHostsBlock = () => {
    const clean = newBlockDomain.trim();
    if (!clean) return;
    const next = `${hostsText}\n0.0.0.0         ${clean}`;
    applyHostsWithBackup(
      next,
      `block:${clean}`,
      t.diag.hostsSaveConfirmTitle,
      `${t.diag.hostsSaveConfirmMsg}\n\n+ 0.0.0.0 ${clean}`
    );
    setNewBlockDomain('');
  };

  const handleSaveDraftHosts = () => {
    applyHostsWithBackup(
      draftHosts,
      'manual-edit',
      t.diag.hostsSaveConfirmTitle,
      t.diag.hostsSaveConfirmMsg
    );
  };

  const handleRestoreBackup = (bak: HostsBackupRecord) => {
    onRequestConfirm(
      t.diag.hostsRestoreBtn,
      `${t.diag.hostsSaveConfirmMsg}\n\n(${bak.createdAtUtc} · ${bak.reason})`,
      t.diag.hostsRestoreBtn,
      () => {
        createBackup('pre-restore', hostsText);
        setHostsText(bak.content);
        setDraftHosts(bak.content);
        onLog('INFO', 'HostsAudit', `Restored hosts backup from ${bak.createdAtUtc}`);
        onTimelineEvent?.('file', 'hosts restored from backup', bak.createdAtUtc, 'info');
      }
    );
  };

  const handleFlushDns = () => {
    onRequestConfirm(
      'Flush DNS',
      'ipconfig /flushdns — очистити локальний DNS-кеш?',
      'Flush DNS',
      () => {
        setDnsEntries(INITIAL_DNS_CACHE.filter((d) => d.source === 'hosts file' || d.status === 'ok'));
        onLog('INFO', 'NHelper', 'ipconfig /flushdns — DNS cache refreshed.');
        onTimelineEvent?.('network', 'DNS cache flushed', 'ipconfig /flushdns', 'info');
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto">
        {(
          [
            ['hosts', `${t.diag.hostsTabAudit} (${suspiciousHostsCount})`],
            ['dns_cache', `${t.diag.hostsTabDns} (${dnsEntries.length})`],
            ['repair', 'Стек TCP/IP і Проксі'],
            ['adapters', 'Адаптери, Маршрути, ARP'],
            ['diag', 'Ping / Trace / Порти / Firewall'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              subTab === id
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-4 text-xs">
        {subTab === 'hosts' && (
          <div className="space-y-4 max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2 flex-1 min-w-[240px]">
                <input
                  type="text"
                  value={newBlockDomain}
                  onChange={(e) => setNewBlockDomain(e.target.value)}
                  placeholder="Заблокувати домен (напр. ads.example.com)..."
                  className="flex-1 px-3 py-1.5 font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
                <button
                  type="button"
                  onClick={addHostsBlock}
                  className="px-3 py-1.5 font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap"
                >
                  Додати блок
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => createBackup('manual', hostsText)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t.diag.hostsBackupBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyHostsWithBackup(
                      '# Default Windows hosts\n127.0.0.1       localhost\n::1             localhost',
                      'reset-default',
                      'Скинути файл hosts',
                      'Відновити стандартний файл hosts Windows із резервною копією старого?'
                    )
                  }
                  className="text-red-600 dark:text-red-400 font-medium hover:underline whitespace-nowrap"
                >
                  Скинути hosts
                </button>
              </div>
            </div>

            {/* Parsed Hosts Audit Table highlighting non-standard / suspicious entries */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 px-3 font-medium w-12">#</th>
                    <th className="py-2 px-3 font-medium">IP</th>
                    <th className="py-2 px-3 font-medium">{t.diag.dnsColDomain}</th>
                    <th className="py-2 px-3 font-medium">{t.diag.dnsColStatus}</th>
                    <th className="py-2 px-3 font-medium">Причина / Деталі</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                  {parsedHosts.map((row) => (
                    <tr
                      key={`${row.lineNumber}-${row.domain}`}
                      className={
                        row.isSuspicious
                          ? 'bg-red-50/45 dark:bg-red-950/20'
                          : !row.isStandard
                            ? 'bg-amber-50/35 dark:bg-amber-950/15'
                            : ''
                      }
                    >
                      <td className="py-2 px-3 text-slate-400 tabular-nums">{row.lineNumber}</td>
                      <td className="py-2 px-3 whitespace-nowrap">{row.ip}</td>
                      <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">{row.domain}</td>
                      <td
                        className={`py-2 px-3 font-sans font-medium whitespace-nowrap ${
                          row.isSuspicious
                            ? 'text-red-600 dark:text-red-400'
                            : !row.isStandard
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {row.isSuspicious
                          ? t.diag.hostsSuspicious
                          : !row.isStandard
                            ? t.diag.hostsCustom
                            : t.diag.hostsStd}
                      </td>
                      <td className="py-2 px-3 font-sans text-slate-600 dark:text-slate-400">{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Editor + Save with auto-backup */}
            <div className="space-y-2">
              <textarea
                value={draftHosts}
                onChange={(e) => setDraftHosts(e.target.value)}
                rows={7}
                className="w-full p-3 font-mono text-[11.5px] rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleSaveDraftHosts}
                  disabled={draftHosts === hostsText}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-md bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 disabled:opacity-40"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{t.diag.hostsSaveBtn}</span>
                </button>
              </div>
            </div>

            {/* Backup History */}
            {backups.length > 0 && (
              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {t.diag.hostsBackupsTitle} ({backups.length})
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                  {backups.map((b) => (
                    <div key={b.id} className="px-3 py-2 flex items-center justify-between gap-2 font-mono text-[11px]">
                      <div className="truncate">
                        <span className="text-slate-500 tabular-nums">{b.createdAtUtc}</span>
                        <span className="mx-2 text-slate-300 dark:text-slate-700">·</span>
                        <span className="text-slate-800 dark:text-slate-200">{b.reason}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRestoreBackup(b)}
                        className="inline-flex items-center gap-1 font-sans font-medium text-blue-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{t.diag.hostsRestoreBtn}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {subTab === 'dns_cache' && (
          <div className="space-y-3 max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={dnsSearch}
                  onChange={(e) => setDnsSearch(e.target.value)}
                  placeholder={t.diag.dnsSearchPlaceholder}
                  className="w-60 pl-8 pr-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
              </div>
              <button
                type="button"
                onClick={handleFlushDns}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.diag.dnsFlushBtn}</span>
              </button>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 px-3 font-medium">{t.diag.dnsColDomain}</th>
                    <th className="py-2 px-3 font-medium">{t.diag.dnsColIp}</th>
                    <th className="py-2 px-3 font-medium">{t.diag.dnsColType}</th>
                    <th className="py-2 px-3 font-medium text-right">{t.diag.dnsColTtl}</th>
                    <th className="py-2 px-3 font-medium">{t.diag.dnsColSource}</th>
                    <th className="py-2 px-3 font-medium">{t.diag.dnsColStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                  {filteredDns.map((entry) => (
                    <tr
                      key={entry.id}
                      className={
                        entry.status === 'suspicious'
                          ? 'bg-red-50/40 dark:bg-red-950/20'
                          : entry.status === 'blocked'
                            ? 'bg-amber-50/30 dark:bg-amber-950/15'
                            : ''
                      }
                    >
                      <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100">{entry.domain}</td>
                      <td className="py-2 px-3 whitespace-nowrap">{entry.resolvedIp}</td>
                      <td className="py-2 px-3 text-slate-500">{entry.recordType}</td>
                      <td className="py-2 px-3 text-right tabular-nums text-slate-500">{entry.ttlSec}s</td>
                      <td className="py-2 px-3 font-sans text-slate-600 dark:text-slate-400">{entry.source}</td>
                      <td
                        className={`py-2 px-3 font-sans font-medium whitespace-nowrap ${
                          entry.status === 'suspicious'
                            ? 'text-red-600 dark:text-red-400'
                            : entry.status === 'blocked'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {entry.status === 'suspicious'
                          ? t.diag.hostsSuspicious
                          : entry.status === 'blocked'
                            ? 'hosts (Blocked)'
                            : 'OK'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {subTab === 'repair' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl">
            {[
              { title: 'Flush DNS', cmd: 'ipconfig /flushdns', desc: 'Очищає застарілий кеш DNS.' },
              { title: 'Release / Renew IP', cmd: 'ipconfig /release && ipconfig /renew', desc: 'Оновлює оренду DHCP-адреси.' },
              { title: 'Winsock Reset', cmd: 'netsh winsock reset', desc: 'Скидає мережевий каталог Winsock.' },
              { title: 'TCP/IP Stack Reset', cmd: 'netsh int ip reset', desc: 'Відновлює стек IPv4/IPv6.' },
              { title: 'WinHTTP Proxy Reset', cmd: 'netsh winhttp reset proxy', desc: 'Прибирає сторонній системний проксі.' },
              { title: 'WinINET Proxy Clear', cmd: 'HKCU\\Internet Settings ProxyEnable=0', desc: 'Вимикає нав’язаний проксі браузерів.' },
            ].map((tool) => (
              <button
                key={tool.title}
                type="button"
                onClick={() =>
                  onRequestConfirm(
                    tool.title,
                    `Виконати системну команду мережі: ${tool.cmd}?`,
                    'Виконати',
                    () => onLog('WARN', 'NHelper', `Виконано: ${tool.cmd}`)
                  )
                }
                className="text-left p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 transition-colors space-y-1"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <span>{tool.title}</span>
                  <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div className="font-mono text-[10.5px] text-blue-700 dark:text-sky-400">{tool.cmd}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{tool.desc}</div>
              </button>
            ))}
          </div>
        )}

        {subTab === 'adapters' && (
          <div className="space-y-5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Інтерфейс</th>
                  <th className="py-2 px-3 font-medium">IPv4 / Шлюз</th>
                  <th className="py-2 px-3 font-medium">DNS</th>
                  <th className="py-2 px-3 font-medium">MAC</th>
                  <th className="py-2 pl-3 font-medium text-right">Швидкість</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-[11px]">
                <tr>
                  <td className="py-2.5 pr-3 font-sans font-medium text-slate-900 dark:text-slate-100">Ethernet (Realtek PCIe)</td>
                  <td className="py-2.5 px-3">192.168.1.42 · GW 192.168.1.1</td>
                  <td className="py-2.5 px-3">1.1.1.1, 8.8.8.8</td>
                  <td className="py-2.5 px-3 text-slate-500">A8-A1-59-4E-2B-10</td>
                  <td className="py-2.5 pl-3 text-right tabular-nums text-emerald-700 dark:text-emerald-400">1 Гбіт/с</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-sans font-medium text-slate-900 dark:text-slate-100">Wi-Fi 6 (AX200)</td>
                  <td className="py-2.5 px-3 text-slate-500">Disconnected</td>
                  <td className="py-2.5 px-3 text-slate-500">Auto</td>
                  <td className="py-2.5 px-3 text-slate-500">7C-2A-31-90-44-C2</td>
                  <td className="py-2.5 pl-3 text-right text-slate-400">—</td>
                </tr>
              </tbody>
            </table>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 font-mono text-[11px] space-y-1">
                <div className="font-sans font-semibold text-slate-900 dark:text-slate-100 mb-1">ARP-таблиця</div>
                <div>192.168.1.1     c4-a8-1d-22-91-0f   dynamic</div>
                <div>192.168.1.18    b8-27-eb-40-11-9a   dynamic</div>
                <div>224.0.0.22      01-00-5e-00-00-16   static</div>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 font-mono text-[11px] space-y-1">
                <div className="font-sans font-semibold text-slate-900 dark:text-slate-100 mb-1">Маршрути (route print)</div>
                <div>0.0.0.0/0         via 192.168.1.1   metric 25</div>
                <div>192.168.1.0/24    on-link             metric 281</div>
                <div>127.0.0.0/8       loopback            metric 331</div>
              </div>
            </div>
          </div>
        )}

        {subTab === 'diag' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={hostInput}
                onChange={(e) => setHostInput(e.target.value)}
                className="w-60 px-3 py-1.5 font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="button"
                onClick={() => {
                  setDiagLog(`Ping ${hostInput}: Reply · 18 мс · TTL=57 · втрат 0%`);
                  onLog('INFO', 'NHelper', `Ping ${hostInput} → 18 мс`);
                }}
                className="px-3 py-1.5 font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Ping
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiagLog(`Traceroute ${hostInput}: 1) 192.168.1.1 (1мс) → 2) 10.44.0.1 (5мс) → 3) ${hostInput} (18мс)`);
                  onLog('INFO', 'NHelper', `Traceroute ${hostInput} завершено (3 хопи)`);
                }}
                className="px-3 py-1.5 font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Traceroute
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiagLog(`DNS lookup ${hostInput}: A=1.1.1.1 · AAAA=2606:4700:4700::1111`);
                  onLog('INFO', 'NHelper', `DNS lookup ${hostInput}`);
                }}
                className="px-3 py-1.5 font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                DNS
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiagLog(`Порт-скан ${hostInput}: 53/TCP OPEN · 80/TCP OPEN · 443/TCP OPEN · 4444/TCP CLOSED`);
                  onLog('INFO', 'NHelper', `Порт-скан ${hostInput} виконано`);
                }}
                className="px-3 py-1.5 font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Скан портів
              </button>
            </div>

            <div className="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono text-[11px]">
              {diagLog}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-slate-900 dark:text-slate-100">Швидкі правила Firewall</div>
                <button
                  type="button"
                  onClick={() => {
                    setFirewallRules((prev) => [
                      ...prev,
                      { name: `Block ${hostInput}`, dir: 'Out', action: 'Block', target: hostInput },
                    ]);
                    onLog('WARN', 'Firewall', `Додано блокування вихідного трафіку для ${hostInput}`);
                  }}
                  className="text-blue-600 dark:text-sky-400 font-medium hover:underline"
                >
                  + Заблокувати {hostInput}
                </button>
              </div>
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-[11px]">
                  {firewallRules.map((r, i) => (
                    <tr key={`${r.name}-${i}`}>
                      <td className="py-2 font-sans font-medium text-slate-900 dark:text-slate-100">{r.name}</td>
                      <td className="py-2 text-slate-500">{r.dir}</td>
                      <td className={`py-2 font-semibold ${r.action === 'Block' ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                        {r.action}
                      </td>
                      <td className="py-2">{r.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
