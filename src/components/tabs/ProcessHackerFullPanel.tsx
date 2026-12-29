import { Check, Copy, Pause, Play, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { HashVerdict } from '../../data/diagnosticsV45Types';
import { useLocale } from '../../i18n/LocaleContext';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
  onRecordHash?: (entry: {
    sha256: string;
    path: string;
    name: string;
    verdict: HashVerdict;
    tag: string;
    sourceModule: string;
  }) => void;
}

type InspectorSubTab = 'general' | 'threads' | 'modules' | 'handles' | 'tokens' | 'memory' | 'env';

interface ProcNode {
  pid: number;
  name: string;
  parent: string;
  user: string;
  integrity: 'System' | 'High' | 'Medium' | 'Low';
  cpu: string;
  ramMb: number;
  ioKbps: number;
  priority: 'Idle' | 'Normal' | 'AboveNormal' | 'High';
  signature: string;
  path: string;
  cmdline: string;
  mitigations: string;
  suspended: boolean;
  depth: number;
  threads: Array<{ tid: number; start: string; state: string; cycles: string }>;
  modules: Array<{ name: string; base: string; sizeKb: number; signed: boolean }>;
  handles: Array<{ type: string; name: string; handle: string }>;
  privileges: Array<{ name: string; enabled: boolean }>;
  memory: Array<{ addr: string; sizeKb: number; protect: string; type: string }>;
  env: Array<[string, string]>;
}

const INITIAL_PROCS: ProcNode[] = [
  {
    pid: 6188,
    name: 'explorer.exe',
    parent: 'userinit.exe',
    user: 'DESKTOP\\User',
    integrity: 'Medium',
    cpu: '1.2%',
    ramMb: 112,
    ioKbps: 24,
    priority: 'Normal',
    signature: 'Microsoft Windows',
    path: 'C:\\Windows\\explorer.exe',
    cmdline: 'C:\\Windows\\Explorer.EXE',
    mitigations: 'DEP · ASLR · CFG',
    suspended: false,
    depth: 0,
    threads: [
      { tid: 6192, start: 'explorer.exe!WinMain', state: 'Wait:WrUserRequest', cycles: '14.2M' },
      { tid: 6208, start: 'shcore.dll!WorkItem', state: 'Wait:Executive', cycles: '2.1M' },
    ],
    modules: [
      { name: 'ntdll.dll', base: '0x7FF9A1000000', sizeKb: 2048, signed: true },
      { name: 'kernel32.dll', base: '0x7FF99F400000', sizeKb: 780, signed: true },
      { name: 'shell32.dll', base: '0x7FF99E100000', sizeKb: 8420, signed: true },
    ],
    handles: [
      { type: 'Key', name: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run', handle: '0x2A4' },
      { type: 'File', name: 'C:\\Users\\User\\Desktop', handle: '0x318' },
    ],
    privileges: [
      { name: 'SeShutdownPrivilege', enabled: true },
      { name: 'SeChangeNotifyPrivilege', enabled: true },
    ],
    memory: [
      { addr: '0x00007FF7A0000000', sizeKb: 512, protect: 'RX', type: 'Image' },
      { addr: '0x000001A400200000', sizeKb: 1024, protect: 'RW', type: 'Private' },
    ],
    env: [
      ['COMPUTERNAME', 'DESKTOP-NETWATCH'],
      ['USERNAME', 'User'],
      ['PATH', 'C:\\Windows\\System32;C:\\Windows'],
    ],
  },
  {
    pid: 11420,
    name: 'chrome.exe',
    parent: 'explorer.exe',
    user: 'DESKTOP\\User',
    integrity: 'Medium',
    cpu: '8.4%',
    ramMb: 648,
    ioKbps: 310,
    priority: 'Normal',
    signature: 'Google LLC',
    path: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    cmdline: '"chrome.exe" --profile-directory=Default',
    mitigations: 'DEP · ASLR · CFG · Sandbox',
    suspended: false,
    depth: 1,
    threads: [
      { tid: 11424, start: 'chrome.dll!ChromeMain', state: 'Running', cycles: '88.6M' },
      { tid: 11450, start: 'chrome.dll!IOThread', state: 'Wait:EventPair', cycles: '21.0M' },
    ],
    modules: [
      { name: 'chrome.dll', base: '0x7FF954000000', sizeKb: 184200, signed: true },
      { name: 'winhttp.dll', base: '0x7FF993000000', sizeKb: 1120, signed: true },
    ],
    handles: [
      { type: 'File', name: 'C:\\Users\\User\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\History', handle: '0x6B0' },
      { type: 'Mutant', name: 'Local\\GoogleChromeLock', handle: '0x114' },
    ],
    privileges: [{ name: 'SeChangeNotifyPrivilege', enabled: true }],
    memory: [
      { addr: '0x00007FF954000000', sizeKb: 4096, protect: 'RX', type: 'Image' },
      { addr: '0x000002B800100000', sizeKb: 2048, protect: 'RW', type: 'Private' },
    ],
    env: [
      ['CHROME_CRASHPAD_PIPE_NAME', '\\\\.\\pipe\\crashpad_11420'],
      ['TEMP', 'C:\\Users\\User\\AppData\\Local\\Temp'],
    ],
  },
  {
    pid: 15912,
    name: 'powershell.exe',
    parent: 'chrome.exe',
    user: 'DESKTOP\\User',
    integrity: 'High',
    cpu: '3.1%',
    ramMb: 94,
    ioKbps: 18,
    priority: 'AboveNormal',
    signature: 'Microsoft Windows',
    path: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',
    cmdline: 'powershell.exe -NoProfile -WindowStyle Hidden -Command IEX(...)',
    mitigations: 'DEP · ASLR',
    suspended: false,
    depth: 2,
    threads: [
      { tid: 15920, start: 'clr.dll!EEPolicy', state: 'Running', cycles: '12.4M' },
      { tid: 15944, start: 'ws2_32.dll!WSARecv', state: 'Wait:Network', cycles: '1.9M' },
    ],
    modules: [
      { name: 'System.Management.Automation.dll', base: '0x7FF921000000', sizeKb: 14200, signed: true },
      { name: 'clr.dll', base: '0x7FF91E000000', sizeKb: 10840, signed: true },
      { name: 'ws2_32.dll', base: '0x7FF99F000000', sizeKb: 460, signed: true },
    ],
    handles: [
      { type: 'Key', name: 'HKCU\\Software\\Microsoft\\PowerShell', handle: '0x4F2' },
      { type: 'File', name: '\\Device\\Afd (TCP Socket 8447)', handle: '0x7C8' },
    ],
    privileges: [
      { name: 'SeDebugPrivilege', enabled: true },
      { name: 'SeImpersonatePrivilege', enabled: true },
    ],
    memory: [
      { addr: '0x0000023100800000', sizeKb: 256, protect: 'RWX (Підозріло)', type: 'Private' },
      { addr: '0x00007FF921000000', sizeKb: 1024, protect: 'RX', type: 'Image' },
    ],
    env: [
      ['PSModulePath', 'C:\\Program Files\\WindowsPowerShell\\Modules'],
      ['USERNAME', 'User'],
    ],
  },
  {
    pid: 18244,
    name: 'updater_helper.exe',
    parent: 'winword.exe',
    user: 'DESKTOP\\User',
    integrity: 'Medium',
    cpu: '0.7%',
    ramMb: 28,
    ioKbps: 12,
    priority: 'Normal',
    signature: 'Не підписано',
    path: 'C:\\Users\\User\\AppData\\Local\\Temp\\upd_cache\\updater_helper.exe',
    cmdline: 'updater_helper.exe /silent --beacon=4444',
    mitigations: 'Немає CFG',
    suspended: false,
    depth: 1,
    threads: [{ tid: 18250, start: '0x004014A0 (unbacked)', state: 'Wait:DelayExecution', cycles: '0.4M' }],
    modules: [
      { name: 'wininet.dll', base: '0x7FF988000000', sizeKb: 4920, signed: true },
      { name: 'unsigned_hook.dll', base: '0x000000006B200000', sizeKb: 184, signed: false },
    ],
    handles: [
      { type: 'Mutant', name: 'Global\\UpdHelperMutex91', handle: '0x1C0' },
      { type: 'Key', name: 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\RunOnce', handle: '0x2D8' },
    ],
    privileges: [{ name: 'SeChangeNotifyPrivilege', enabled: true }],
    memory: [{ addr: '0x0000000000840000', sizeKb: 128, protect: 'RWX (Підозріло)', type: 'Private' }],
    env: [['APPDATA', 'C:\\Users\\User\\AppData\\Roaming']],
  },
];

export const ProcessHackerFullPanel: React.FC<TabProps> = ({
  onLog,
  onRequestConfirm,
  onRecordHash,
}) => {
  const { t } = useLocale();
  const [procs, setProcs] = useState<ProcNode[]>(INITIAL_PROCS);
  const [selectedPid, setSelectedPid] = useState(15912);
  const [subTab, setSubTab] = useState<InspectorSubTab>('general');
  const [copiedPid, setCopiedPid] = useState<number | null>(null);

  const selected = procs.find((p) => p.pid === selectedPid) ?? procs[0] ?? null;

  const getProcHash = (p: ProcNode) => {
    const seed = `${p.pid}-${p.name}-${p.path}`;
    let h = '';
    for (let i = 0; i < 64; i++) {
      h += ((seed.charCodeAt(i % seed.length) * (i + 7) + p.pid) % 16).toString(16);
    }
    return h;
  };

  const handleCopyProcSha = (p: ProcNode) => {
    const sha256 = getProcHash(p);
    navigator.clipboard?.writeText(sha256).catch(() => {});
    setCopiedPid(p.pid);
    window.setTimeout(() => setCopiedPid((cur) => (cur === p.pid ? null : cur)), 1500);
    onRecordHash?.({
      sha256,
      path: p.path,
      name: p.name,
      verdict: p.signature === 'Не підписано' ? 'Suspicious' : 'Clean',
      tag: p.signature,
      sourceModule: 'Інспектор процесів',
    });
    onLog('INFO', 'ProcessHacker', `${t.diag.copied} SHA-256: ${p.name}`);
  };

  const setPriority = (priority: ProcNode['priority']) => {
    if (!selected) return;
    setProcs((prev) => prev.map((p) => (p.pid === selected.pid ? { ...p, priority } : p)));
    onLog('INFO', 'ProcessHacker', `Пріоритет ${selected.name} → ${priority}`);
  };

  const toggleSuspend = () => {
    if (!selected) return;
    setProcs((prev) =>
      prev.map((p) => (p.pid === selected.pid ? { ...p, suspended: !p.suspended } : p))
    );
    onLog(
      'WARN',
      'ProcessHacker',
      `${selected.name} (PID ${selected.pid}): ${selected.suspended ? 'NtResumeProcess' : 'NtSuspendProcess'}`
    );
  };

  const killTree = () => {
    if (!selected) return;
    const target = selected;
    onRequestConfirm(
      'Завершення дерева процесів',
      `Примусово завершити ${target.name} (PID ${target.pid}) та всі дочірні процеси?`,
      'Kill дерево',
      () => {
        setProcs((prev) => prev.filter((p) => p.pid !== target.pid));
        onLog('ALERT', 'ProcessHacker', `Завершено дерево процесів ${target.name} (PID ${target.pid})`);
      }
    );
  };

  const closeHandle = (handle: string, name: string) => {
    if (!selected) return;
    onRequestConfirm(
      'Закриття дескриптора (Handle)',
      `Примусово закрити Handle ${handle} (${name}) у процесі ${selected.name}? Це може призвести до нестабільності програми.`,
      'Закрити Handle',
      () => {
        setProcs((prev) =>
          prev.map((p) =>
            p.pid === selected.pid
              ? { ...p, handles: p.handles.filter((h) => h.handle !== handle) }
              : p
          )
        );
        onLog('WARN', 'ProcessHacker', `Закрито Handle ${handle} у ${selected.name}`);
      }
    );
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 h-full">
      {/* Left Process Tree */}
      <div className="xl:col-span-6 overflow-auto border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-slate-800">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-2 px-3 font-medium">Процес (дерево)</th>
              <th className="py-2 px-2 font-medium text-right">PID</th>
              <th className="py-2 px-2 font-medium text-right">CPU</th>
              <th className="py-2 px-2 font-medium text-right">RAM</th>
              <th className="py-2 px-2 font-medium">Integrity</th>
              <th className="py-2 px-3 font-medium">Стан</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {procs.map((p) => (
              <tr
                key={p.pid}
                onClick={() => setSelectedPid(p.pid)}
                className={`cursor-pointer ${
                  selected?.pid === p.pid
                    ? 'bg-blue-50 dark:bg-blue-950/50'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <td className="py-2 px-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  <span style={{ paddingLeft: `${p.depth * 16}px` }}>
                    {p.depth > 0 ? '└ ' : ''}
                    {p.name}
                  </span>
                </td>
                <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {p.pid}
                </td>
                <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {p.cpu}
                </td>
                <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {p.ramMb} МБ
                </td>
                <td className="py-2 px-2 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                  {p.integrity}
                </td>
                <td
                  className={`py-2 px-3 font-medium whitespace-nowrap ${
                    p.suspended
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {p.suspended ? 'Suspended' : 'Running'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Right Deep Inspector */}
      <aside className="xl:col-span-6 flex flex-col min-h-0 bg-slate-50/60 dark:bg-slate-950/60">
        {!selected ? (
          <div className="p-6 text-xs text-slate-500">Процесів не залишилось.</div>
        ) : (
          <>
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {selected.name} · PID {selected.pid}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {selected.user} · Підпис: {selected.signature} · {selected.mitigations}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  value={selected.priority}
                  onChange={(e) => setPriority(e.target.value as ProcNode['priority'])}
                  aria-label="Пріоритет процесу"
                  className="px-2 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                >
                  <option value="Idle">Idle</option>
                  <option value="Normal">Normal</option>
                  <option value="AboveNormal">AboveNormal</option>
                  <option value="High">High</option>
                </select>
                <button
                  type="button"
                  onClick={toggleSuspend}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  {selected.suspended ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  <span>{selected.suspended ? 'Resume' : 'Suspend'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onLog('INFO', 'ProcessHacker', `Створено Minidump (.dmp): ${selected.name}_${selected.pid}.dmp`)
                  }
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
                >
                  Dump
                </button>
                <button
                  type="button"
                  onClick={killTree}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-red-600 hover:bg-red-700 text-white whitespace-nowrap"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Kill</span>
                </button>
              </div>
            </div>

            {/* Sub-tabs */}
            <div className="px-3 py-1.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto bg-white dark:bg-slate-900/60">
              {(
                [
                  ['general', 'Загальне'],
                  ['threads', `Потоки (${selected.threads.length})`],
                  ['modules', `DLL (${selected.modules.length})`],
                  ['handles', `Handles (${selected.handles.length})`],
                  ['tokens', 'Токени'],
                  ['memory', 'Пам’ять'],
                  ['env', 'Змінні'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className={`px-2.5 py-1 text-[11.5px] font-medium rounded whitespace-nowrap transition-colors ${
                    subTab === id
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Sub-tab Body */}
            <div className="flex-1 overflow-auto p-3 text-xs">
              {subTab === 'general' && (
                <div className="space-y-3">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Шлях до образу</div>
                    <div className="mt-0.5 font-mono text-[11px] break-all text-slate-900 dark:text-slate-100">
                      {selected.path}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Командний рядок</div>
                    <div className="mt-0.5 p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-[11px] break-all text-slate-800 dark:text-slate-200">
                      {selected.cmdline}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <div className="text-[10.5px] text-slate-500">I/O активність</div>
                      <div className="font-mono tabular-nums font-medium">{selected.ioKbps} КБ/с</div>
                    </div>
                    <div className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <div className="text-[10.5px] text-slate-500">Батько</div>
                      <div className="font-mono truncate">{selected.parent}</div>
                    </div>
                    <div className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                      <div className="text-[10.5px] text-slate-500">Пріоритет</div>
                      <div className="font-mono">{selected.priority}</div>
                    </div>
                  </div>
                  <div className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10.5px] text-slate-500">SHA-256</div>
                      <div className="font-mono text-[10.5px] truncate text-slate-700 dark:text-slate-300">
                        {getProcHash(selected)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyProcSha(selected)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
                    >
                      {copiedPid === selected.pid ? (
                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedPid === selected.pid ? t.diag.copied : t.diag.copySha}</span>
                    </button>
                  </div>
                </div>
              )}

              {subTab === 'threads' && (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-1.5 pr-2 font-medium">TID</th>
                      <th className="py-1.5 px-2 font-medium">Стартова адреса</th>
                      <th className="py-1.5 px-2 font-medium">Стан</th>
                      <th className="py-1.5 pl-2 font-medium text-right">Цикли</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-[11px]">
                    {selected.threads.map((t) => (
                      <tr key={t.tid}>
                        <td className="py-2 pr-2 tabular-nums">{t.tid}</td>
                        <td className={`py-2 px-2 ${t.start.includes('unbacked') ? 'text-red-600 dark:text-red-400' : ''}`}>
                          {t.start}
                        </td>
                        <td className="py-2 px-2 text-slate-500">{t.state}</td>
                        <td className="py-2 pl-2 text-right tabular-nums">{t.cycles}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {subTab === 'modules' && (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-1.5 pr-2 font-medium">Модуль</th>
                      <th className="py-1.5 px-2 font-medium">Base</th>
                      <th className="py-1.5 px-2 font-medium text-right">КБ</th>
                      <th className="py-1.5 pl-2 font-medium">Підпис</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-[11px]">
                    {selected.modules.map((m) => (
                      <tr key={m.name}>
                        <td className="py-2 pr-2">{m.name}</td>
                        <td className="py-2 px-2 text-slate-500">{m.base}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{m.sizeKb}</td>
                        <td className={`py-2 pl-2 ${m.signed ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                          {m.signed ? 'Signed' : 'Unsigned'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {subTab === 'handles' && (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-1.5 pr-2 font-medium">Handle</th>
                      <th className="py-1.5 px-2 font-medium">Тип</th>
                      <th className="py-1.5 px-2 font-medium">Об’єкт</th>
                      <th className="py-1.5 pl-2 text-right font-medium">Дія</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-[11px]">
                    {selected.handles.map((h) => (
                      <tr key={h.handle}>
                        <td className="py-2 pr-2">{h.handle}</td>
                        <td className="py-2 px-2 text-slate-500">{h.type}</td>
                        <td className="py-2 px-2 break-all">{h.name}</td>
                        <td className="py-2 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => closeHandle(h.handle, h.name)}
                            className="text-red-600 dark:text-red-400 hover:underline font-sans"
                          >
                            Закрити
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {subTab === 'tokens' && (
                <div className="space-y-1.5">
                  {selected.privileges.map((pr) => (
                    <div
                      key={pr.name}
                      className="flex items-center justify-between px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-[11px]"
                    >
                      <span>{pr.name}</span>
                      <span className={pr.enabled ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'}>
                        {pr.enabled ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {subTab === 'memory' && (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-1.5 pr-2 font-medium">Адреса</th>
                      <th className="py-1.5 px-2 font-medium text-right">КБ</th>
                      <th className="py-1.5 px-2 font-medium">Права</th>
                      <th className="py-1.5 pl-2 font-medium">Тип</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono text-[11px]">
                    {selected.memory.map((mem) => (
                      <tr key={mem.addr}>
                        <td className="py-2 pr-2">{mem.addr}</td>
                        <td className="py-2 px-2 text-right tabular-nums">{mem.sizeKb}</td>
                        <td className={`py-2 px-2 font-medium ${mem.protect.includes('RWX') ? 'text-red-600 dark:text-red-400' : ''}`}>
                          {mem.protect}
                        </td>
                        <td className="py-2 pl-2 text-slate-500">{mem.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {subTab === 'env' && (
                <div className="space-y-1.5 font-mono text-[11px]">
                  {selected.env.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-12 gap-2 py-1.5 border-b border-slate-200 dark:border-slate-800">
                      <span className="col-span-4 font-semibold text-slate-900 dark:text-slate-100 truncate">{k}</span>
                      <span className="col-span-8 text-slate-600 dark:text-slate-300 break-all">{v}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
