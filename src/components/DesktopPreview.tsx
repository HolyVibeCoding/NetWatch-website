import {
  Activity,
  Archive,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Columns3,
  Command,
  Copy,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  FileJson,
  FolderOpen,
  Gamepad2,
  GitBranch,
  GitCompare,
  Globe,
  HardDrive,
  Hash,
  Layers,
  Lock,
  LockOpen,
  Pause,
  Play,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { initialConnections, initialLogs } from '../data/previewMockData';
import {
  HashHistoryEntry,
  HashVerdict,
  INITIAL_HASH_HISTORY,
  INITIAL_TIMELINE_EVENTS,
  TimelineCategory,
  TimelineEvent,
} from '../data/diagnosticsV45Types';
import { ConnectionFlag, MockConnection, MockLogEntry } from '../data/projectTypes';
import {
  DEFAULT_IOC_RULES,
  IocRule,
  matchConnectionIoc,
  SystemSnapshot,
  WorkbenchProfile,
} from '../data/securityWorkbenchTypes';
import {
  AuditActionType,
  ColumnConfig,
  ColumnId,
  INITIAL_QUARANTINE_ITEMS,
  QuarantineStageItem,
  redactSensitiveText,
  SessionAuditEntry,
  TABLE_PRESETS,
  TablePresetId,
} from '../data/workbenchV5Types';
import { LanguageSwitcher, useLocale } from '../i18n/LocaleContext';
import { ConfirmActionModal } from './ConfirmActionModal';
import { IncidentCaseModal } from './IncidentCaseModal';
import {
  computeRiskTier,
  MiniSparkline,
  RiskBadge,
  RiskTier,
  SignatureIndicator,
} from './ui/TelemetryWidgets';
import {
  CleanerTabPanel,
  HttpLogTabPanel,
  UninstallMonitorTabPanel,
  UnlockerTabPanel,
} from './SecondaryModuleTabs';
import { AnvirStartupFullPanel } from './tabs/AnvirStartupFullPanel';
import { BootloaderEfiPanel } from './tabs/BootloaderEfiPanel';
import { ExplorerPlusFullPanel } from './tabs/ExplorerPlusFullPanel';
import { HashHistoryPanel } from './tabs/HashHistoryPanel';
import { HelperToolkitPanel } from './tabs/HelperToolkitPanel';
import { IocRulesPanel } from './tabs/IocRulesPanel';
import { MiniGamesPanel } from './tabs/MiniGamesPanel';
import { NHelperFullPanel } from './tabs/NHelperFullPanel';
import { ProcessHackerFullPanel } from './tabs/ProcessHackerFullPanel';
import { ProcessTreeGraphPanel } from './tabs/ProcessTreeGraphPanel';
import { QuarantineStagingPanel } from './tabs/QuarantineStagingPanel';
import { SafeModeProfilesPanel } from './tabs/SafeModeProfilesPanel';
import { SecurityScanner21Panel } from './tabs/SecurityScanner21Panel';
import { SessionAuditPanel } from './tabs/SessionAuditPanel';
import { SimpleUnlockerFullPanel } from './tabs/SimpleUnlockerFullPanel';
import { SnapshotsDiffPanel } from './tabs/SnapshotsDiffPanel';
import { TimelinePanel } from './tabs/TimelinePanel';
import { WinReCiPanel } from './tabs/WinReCiPanel';
import { WinReRecoveryFullPanel } from './tabs/WinReRecoveryFullPanel';

export type WindowTabId =
  | 'network'
  | 'scanner21'
  | 'ioc_rules'
  | 'efi_audit'
  | 'thelper_dm'
  | 'winre'
  | 'winre_ci'
  | 'simple_unlocker'
  | 'nhelper'
  | 'process_hacker'
  | 'process_graph'
  | 'autorun'
  | 'uninstall'
  | 'unlocker'
  | 'cleaner'
  | 'explorer'
  | 'httplog'
  | 'snapshots'
  | 'safemode'
  | 'timeline'
  | 'hash_history'
  | 'quarantine'
  | 'audit_log'
  | 'minigames';

interface DesktopPreviewProps {
  requestedTab?: { id: WindowTabId; nonce: number } | null;
  onOpenPalette?: () => void;
}

const FLAG_LABELS: Record<ConnectionFlag, string> = {
  NEW: 'NEW',
  TEMP_PATH: 'Temp',
  APPDATA_PATH: 'AppData',
  RARE_PORT: 'Port',
  UNSIGNED: 'Unsigned',
  PARENT_ALERT: 'Parent PID',
  ALLOWLIST: 'Allowlist',
};

function nowTime(): string {
  return new Date().toLocaleTimeString('uk-UA', { hour12: false });
}

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const DesktopPreview: React.FC<DesktopPreviewProps> = ({
  requestedTab = null,
  onOpenPalette,
}) => {
  const { lang, setLang, t } = useLocale();
  const [activeTab, setActiveTab] = useState<WindowTabId>('network');
  const [connections, setConnections] = useState<MockConnection[]>(initialConnections);
  const [selectedId, setSelectedId] = useState<string>(initialConnections[1].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [hideLocal, setHideLocal] = useState(true);
  const [onlySuspicious, setOnlySuspicious] = useState(false);
  const [includeUdp, setIncludeUdp] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [revealedHashes, setRevealedHashes] = useState<Record<string, string>>({});
  const [logs, setLogs] = useState<MockLogEntry[]>(initialLogs);
  const [logOpen, setLogOpen] = useState(true);
  const [caseModalOpen, setCaseModalOpen] = useState(false);

  // Persisted v4 Workbench state
  const [safeMode, setSafeMode] = useState<boolean>(() =>
    loadJsonStorage<boolean>('netwatch_safemode', false)
  );
  const [iocRules, setIocRules] = useState<IocRule[]>(() =>
    loadJsonStorage<IocRule[]>('netwatch_ioc_rules', DEFAULT_IOC_RULES)
  );
  const [beforeSnapshot, setBeforeSnapshot] = useState<SystemSnapshot | null>(() =>
    loadJsonStorage<SystemSnapshot | null>('netwatch_snap_before', null)
  );
  const [afterSnapshot, setAfterSnapshot] = useState<SystemSnapshot | null>(() =>
    loadJsonStorage<SystemSnapshot | null>('netwatch_snap_after', null)
  );
  const [hashHistory, setHashHistory] = useState<HashHistoryEntry[]>(() =>
    loadJsonStorage<HashHistoryEntry[]>('netwatch_hash_history', INITIAL_HASH_HISTORY)
  );
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(INITIAL_TIMELINE_EVENTS);
  const [copiedShaId, setCopiedShaId] = useState<string | null>(null);

  // Visual polish & triage UX state
  const [density, setDensity] = useState<'compact' | 'comfortable'>(() =>
    loadJsonStorage<'compact' | 'comfortable'>('netwatch_density', 'comfortable')
  );
  const [accent, setAccent] = useState<'cyber' | 'amber' | 'ice'>(() =>
    loadJsonStorage<'cyber' | 'amber' | 'ice'>('netwatch_accent', 'cyber')
  );
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [activePreset, setActivePreset] = useState<
    'all' | 'unsigned' | 'temp' | 'external' | 'new_snap' | 'bookmarked'
  >('all');
  const [bookmarks, setBookmarks] = useState<
    Record<string, { starred: boolean; tags: string; note: string }>
  >(() =>
    loadJsonStorage<Record<string, { starred: boolean; tags: string; note: string }>>(
      'netwatch_bookmarks',
      {}
    )
  );

  // v5 Workbench state: Privacy Mask, Risk Heatmap, Columns, Quarantine Staging, Session Audit
  const [privacyMask, setPrivacyMask] = useState<boolean>(() =>
    loadJsonStorage<boolean>('netwatch_privacy_mask', false)
  );
  const [heatmapFilter, setHeatmapFilter] = useState<'ALL' | RiskTier>('ALL');
  const [columnConfig, setColumnConfig] = useState<ColumnConfig>(() =>
    loadJsonStorage<ColumnConfig>('netwatch_columns_v1', TABLE_PRESETS.soc)
  );
  const [columnsMenuOpen, setColumnsMenuOpen] = useState(false);
  const [quarantineItems, setQuarantineItems] = useState<QuarantineStageItem[]>(() =>
    loadJsonStorage<QuarantineStageItem[]>('netwatch_quarantine_v1', INITIAL_QUARANTINE_ITEMS)
  );
  const [auditEntries, setAuditEntries] = useState<SessionAuditEntry[]>(() => [
    {
      id: 'audit-init',
      timestamp: nowTime(),
      type: 'ui',
      actor: 'System',
      action: 'Session initialized',
      detail: 'NetWatch v4 Workbench ready',
    },
  ]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_safemode', JSON.stringify(safeMode));
    } catch {}
  }, [safeMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_ioc_rules', JSON.stringify(iocRules));
    } catch {}
  }, [iocRules]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_snap_before', JSON.stringify(beforeSnapshot));
    } catch {}
  }, [beforeSnapshot]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_snap_after', JSON.stringify(afterSnapshot));
    } catch {}
  }, [afterSnapshot]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_hash_history', JSON.stringify(hashHistory));
    } catch {}
  }, [hashHistory]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_density', JSON.stringify(density));
    } catch {}
  }, [density]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_accent', JSON.stringify(accent));
    } catch {}
  }, [accent]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_bookmarks', JSON.stringify(bookmarks));
    } catch {}
  }, [bookmarks]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_privacy_mask', JSON.stringify(privacyMask));
    } catch {}
  }, [privacyMask]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_columns_v1', JSON.stringify(columnConfig));
    } catch {}
  }, [columnConfig]);

  useEffect(() => {
    try {
      window.localStorage.setItem('netwatch_quarantine_v1', JSON.stringify(quarantineItems));
    } catch {}
  }, [quarantineItems]);

  const recordAudit = (type: AuditActionType, action: string, detail: string) => {
    setAuditEntries((prev) => [
      {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTime(),
        type,
        actor: 'Operator',
        action,
        detail,
      },
      ...prev.slice(0, 249),
    ]);
  };

  // Hotkey Ctrl+Shift+M to toggle Privacy Mask
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setPrivacyMask((prev) => {
          const next = !prev;
          recordAudit('ui', 'Privacy Mask', next ? 'Enabled (Ctrl+Shift+M)' : 'Disabled (Ctrl+Shift+M)');
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleBookmark = (connId: string, processName: string) => {
    setBookmarks((prev) => {
      const existing = prev[connId] ?? { starred: false, tags: '', note: '' };
      const nextStarred = !existing.starred;
      appendLog('INFO', 'Bookmark', `${processName}: ${nextStarred ? 'starred' : 'unstarred'}`);
      recordAudit('ui', 'Bookmark toggled', `${processName}: ${nextStarred ? 'starred' : 'unstarred'}`);
      return { ...prev, [connId]: { ...existing, starred: nextStarred } };
    });
  };

  const updateBookmarkMeta = (connId: string, field: 'tags' | 'note', value: string) => {
    setBookmarks((prev) => {
      const existing = prev[connId] ?? { starred: true, tags: '', note: '' };
      return { ...prev, [connId]: { ...existing, starred: true, [field]: value } };
    });
  };

  const recordHashEntry = (entry: {
    sha256: string;
    path: string;
    name: string;
    verdict: HashVerdict;
    tag: string;
    sourceModule: string;
  }) => {
    const now = new Date().toISOString();
    setHashHistory((prev) => {
      const idx = prev.findIndex((h) => h.sha256.toLowerCase() === entry.sha256.toLowerCase());
      if (idx >= 0) {
        const updated = { ...prev[idx], checkedAtUtc: now, sourceModule: entry.sourceModule };
        return [updated, ...prev.filter((_, i) => i !== idx)];
      }
      return [
        {
          id: `hh-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          ...entry,
          checkedAtUtc: now,
        },
        ...prev.slice(0, 199),
      ];
    });
  };

  const pushTimelineEvent = (
    category: TimelineCategory,
    action: string,
    target: string,
    severity: 'info' | 'warn' | 'alert' = 'info',
    pid = 0,
    processName = 'System'
  ) => {
    const ts = `${nowTime()}.${String(new Date().getMilliseconds()).padStart(3, '0')}`;
    setTimelineEvents((prev) => [
      {
        id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: ts,
        sortOrder: prev.length + 1,
        pid,
        processName,
        category,
        action,
        target,
        severity,
      },
      ...prev.slice(0, 199),
    ]);
  };

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'OK',
    onConfirm: () => {},
  });

  useEffect(() => {
    if (requestedTab) setActiveTab(requestedTab.id);
  }, [requestedTab]);

  const sidebarGroups = useMemo(
    () => [
      {
        label: t.preview.groups.monitoring,
        items: [
          { id: 'network' as WindowTabId, label: t.preview.tabs.network, icon: Activity },
          { id: 'process_hacker' as WindowTabId, label: t.preview.tabs.process_hacker, icon: Cpu },
          { id: 'process_graph' as WindowTabId, label: t.preview.tabs.process_graph, icon: GitBranch },
          { id: 'httplog' as WindowTabId, label: t.preview.tabs.httplog, icon: Globe },
          { id: 'scanner21' as WindowTabId, label: t.preview.tabs.scanner21, icon: ShieldAlert },
          { id: 'ioc_rules' as WindowTabId, label: t.preview.tabs.ioc_rules, icon: ShieldCheck },
          { id: 'timeline' as WindowTabId, label: t.preview.tabs.timeline, icon: Clock },
        ],
      },
      {
        label: t.preview.groups.recovery,
        items: [
          { id: 'winre' as WindowTabId, label: t.preview.tabs.winre, icon: Shield },
          { id: 'efi_audit' as WindowTabId, label: t.preview.tabs.efi_audit, icon: HardDrive },
          { id: 'thelper_dm' as WindowTabId, label: t.preview.tabs.thelper_dm, icon: Wrench },
          { id: 'winre_ci' as WindowTabId, label: t.preview.tabs.winre_ci, icon: Download },
        ],
      },
      {
        label: t.preview.groups.system,
        items: [
          { id: 'simple_unlocker' as WindowTabId, label: t.preview.tabs.simple_unlocker, icon: ShieldCheck },
          { id: 'autorun' as WindowTabId, label: t.preview.tabs.autorun, icon: Layers },
          { id: 'uninstall' as WindowTabId, label: t.preview.tabs.uninstall, icon: Trash2 },
          { id: 'nhelper' as WindowTabId, label: t.preview.tabs.nhelper, icon: Globe },
        ],
      },
      {
        label: t.preview.groups.tools,
        items: [
          { id: 'snapshots' as WindowTabId, label: t.preview.tabs.snapshots, icon: GitCompare },
          { id: 'hash_history' as WindowTabId, label: t.preview.tabs.hash_history, icon: Database },
          { id: 'quarantine' as WindowTabId, label: t.preview.tabs.quarantine, icon: Archive },
          { id: 'audit_log' as WindowTabId, label: t.preview.tabs.audit_log, icon: ClipboardList },
          { id: 'unlocker' as WindowTabId, label: t.preview.tabs.unlocker, icon: LockOpen },
          { id: 'cleaner' as WindowTabId, label: t.preview.tabs.cleaner, icon: Sparkles },
          { id: 'explorer' as WindowTabId, label: t.preview.tabs.explorer, icon: FolderOpen },
          { id: 'safemode' as WindowTabId, label: t.preview.tabs.safemode, icon: SlidersHorizontal },
          { id: 'minigames' as WindowTabId, label: t.preview.tabs.minigames, icon: Gamepad2 },
        ],
      },
    ],
    [t]
  );

  const activeMeta = useMemo(() => {
    for (const group of sidebarGroups) {
      const item = group.items.find((i) => i.id === activeTab);
      if (item) return { group: group.label, label: item.label };
    }
    return { group: t.preview.groups.monitoring, label: t.preview.tabs.network };
  }, [activeTab, sidebarGroups, t]);

  const formatRiskSummary = (flags: ConnectionFlag[]) => {
    if (flags.length === 0) return t.preview.riskNormal;
    return flags.map((f) => FLAG_LABELS[f]).join(' · ');
  };

  const appendLog = (
    level: 'INFO' | 'WARN' | 'ALERT' | 'ERROR',
    source: string,
    message: string
  ) => {
    setLogs((prev) => [
      { id: `${Date.now()}-${Math.random()}`, timestamp: nowTime(), level, source, message },
      ...prev.slice(0, 49),
    ]);
  };

  const requestConfirm = (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => {
    setConfirmState({
      open: true,
      title,
      message,
      confirmLabel,
      onConfirm: () => {
        setConfirmState((prev) => ({ ...prev, open: false }));
        recordAudit('confirm', title, message.replace(/\s+/g, ' ').slice(0, 140));
        action();
      },
    });
  };

  // Safe Mode guard wrapper passed to destructive modules (EFI, WinRE, AutoRun, Registry, etc.)
  const requestDestructiveConfirm = (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => {
    if (safeMode) {
      appendLog('WARN', 'SafeMode', `Blocked "${title}" — ${t.workbench.safeModeBlockedBanner}`);
      recordAudit('safemode', 'Action blocked', title);
      requestConfirm(
        t.workbench.safeModeUnlockTitle,
        `${t.workbench.safeModeUnlockMsg}\n\n(${title})`,
        t.workbench.safeModeUnlockBtn,
        () => {
          setSafeMode(false);
          appendLog('WARN', 'SafeMode', 'Safe Mode unlocked by user confirmation.');
          recordAudit('safemode', 'Safe Mode unlocked', `Triggered by ${title}`);
        }
      );
      return;
    }
    requestConfirm(title, message, confirmLabel, action);
  };

  const handleToggleSafeMode = () => {
    if (safeMode) {
      requestConfirm(
        t.workbench.safeModeUnlockTitle,
        t.workbench.safeModeUnlockMsg,
        t.workbench.safeModeUnlockBtn,
        () => {
          setSafeMode(false);
          appendLog('WARN', 'SafeMode', 'Safe Mode unlocked.');
          recordAudit('safemode', 'Safe Mode unlocked', 'Manual unlock via toolbar');
        }
      );
    } else {
      setSafeMode(true);
      appendLog('INFO', 'SafeMode', 'Safe Mode enabled (read-only lock).');
      recordAudit('safemode', 'Safe Mode enabled', 'Read-only lock active');
    }
  };

  const stageConnection = (conn: MockConnection) => {
    const exists = quarantineItems.some((item) => item.target === conn.executablePath);
    if (exists) {
      appendLog('INFO', 'Quarantine', `${conn.processName} already in staging list.`);
      return;
    }
    const staged: QuarantineStageItem = {
      id: `qs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'process',
      label: `${conn.processName} (PID ${conn.pid})`,
      target: conn.executablePath,
      reason: conn.flags.length > 0 ? conn.flags.join(', ') : 'Manual staging review',
      sha256: conn.sha256,
      checked: true,
      addedAtUtc: new Date().toISOString(),
    };
    setQuarantineItems((prev) => [staged, ...prev]);
    appendLog('WARN', 'Quarantine', `Staged ${conn.processName} (PID ${conn.pid})`);
    recordAudit('quarantine', 'Staged connection', `${conn.processName} -> ${conn.executablePath}`);
  };

  const beforeSnapNetKeys = useMemo(() => {
    if (!beforeSnapshot) return null;
    return new Set(
      beforeSnapshot.items
        .filter((i) => i.category === 'network')
        .map((i) => i.key)
    );
  }, [beforeSnapshot]);

  const starredCount = useMemo(
    () => connections.filter((c) => bookmarks[c.id]?.starred).length,
    [connections, bookmarks]
  );

  const riskCounts = useMemo(() => {
    const counts: Record<RiskTier, number> = { HIGH: 0, MED: 0, LOW: 0, ALLOW: 0 };
    for (const c of connections) {
      const hits = matchConnectionIoc(c, iocRules);
      counts[computeRiskTier(c.flags, hits)] += 1;
    }
    return counts;
  }, [connections, iocRules]);

  const activeColumns = useMemo(
    () => columnConfig.order.filter((id) => columnConfig.visible[id]),
    [columnConfig]
  );

  const filteredConnections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return connections.filter((c) => {
      if (!includeUdp && c.protocol === 'UDP') return false;
      if (hideLocal && c.isLocal && activePreset !== 'external') return false;
      if (onlySuspicious && (c.flags.length === 0 || c.flags.includes('ALLOWLIST'))) return false;

      if (heatmapFilter !== 'ALL') {
        const tier = computeRiskTier(c.flags, matchConnectionIoc(c, iocRules));
        if (tier !== heatmapFilter) return false;
      }

      if (activePreset === 'unsigned' && c.isSigned) return false;
      if (
        activePreset === 'temp' &&
        !(
          c.flags.includes('TEMP_PATH') ||
          c.flags.includes('APPDATA_PATH') ||
          c.executablePath.toLowerCase().includes('\\temp\\') ||
          c.executablePath.toLowerCase().includes('\\appdata\\')
        )
      ) {
        return false;
      }
      if (activePreset === 'external' && c.isLocal) return false;
      if (activePreset === 'new_snap') {
        if (beforeSnapNetKeys) {
          const key = `net:${c.protocol}:${c.processName}:${c.remoteAddress}:${c.remotePort}`;
          if (beforeSnapNetKeys.has(key)) return false;
        } else if (!c.flags.includes('NEW')) {
          return false;
        }
      }
      if (activePreset === 'bookmarked' && !bookmarks[c.id]?.starred) return false;

      if (!q) return true;
      const bm = bookmarks[c.id];
      return (
        c.processName.toLowerCase().includes(q) ||
        c.remoteAddress.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        String(c.pid).includes(q) ||
        c.sha256.toLowerCase().includes(q) ||
        (bm?.tags.toLowerCase().includes(q) ?? false) ||
        (bm?.note.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    connections,
    searchQuery,
    hideLocal,
    onlySuspicious,
    includeUdp,
    activePreset,
    beforeSnapNetKeys,
    bookmarks,
    heatmapFilter,
    iocRules,
  ]);

  const visibleLogs = useMemo(() => {
    if (heatmapFilter === 'ALL') return logs;
    if (heatmapFilter === 'HIGH') return logs.filter((l) => l.level === 'ALERT' || l.level === 'ERROR');
    if (heatmapFilter === 'MED') return logs.filter((l) => l.level === 'WARN');
    return logs.filter((l) => l.level === 'INFO');
  }, [logs, heatmapFilter]);

  const columnLabel = (id: ColumnId): string => {
    switch (id) {
      case 'protocol':
        return t.preview.cols.protocol;
      case 'process':
        return t.preview.cols.process;
      case 'pid':
        return 'PID';
      case 'endpoint':
        return t.preview.cols.ipPort;
      case 'sign':
        return t.uiPolish.colSign;
      case 'activity':
        return t.uiPolish.colActivity;
      case 'risks':
        return t.preview.cols.risks;
    }
  };

  const applyColumnPreset = (preset: TablePresetId) => {
    setColumnConfig(TABLE_PRESETS[preset]);
    recordAudit('ui', 'Table preset', preset.toUpperCase());
  };

  const toggleColumnVisibility = (id: ColumnId) => {
    setColumnConfig((prev) => {
      const visibleCount = Object.values(prev.visible).filter(Boolean).length;
      if (prev.visible[id] && visibleCount <= 1) return prev;
      return {
        ...prev,
        visible: { ...prev.visible, [id]: !prev.visible[id] },
      };
    });
  };

  const moveColumn = (id: ColumnId, dir: -1 | 1) => {
    setColumnConfig((prev) => {
      const idx = prev.order.indexOf(id);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.order.length) return prev;
      const order = [...prev.order];
      [order[idx], order[nextIdx]] = [order[nextIdx], order[idx]];
      return { ...prev, order };
    });
  };

  const selected =
    connections.find((c) => c.id === selectedId) ?? filteredConnections[0] ?? null;

  const selectedIocMatches = useMemo(
    () => (selected ? matchConnectionIoc(selected, iocRules) : []),
    [selected, iocRules]
  );

  const allowlistKeys = useMemo(
    () => connections.filter((c) => c.flags.includes('ALLOWLIST')).map((c) => c.processName),
    [connections]
  );

  const currentProfile: WorkbenchProfile = useMemo(
    () => ({
      schema: 'netwatch.profile.v1',
      exportedAtUtc: new Date().toISOString(),
      language: lang,
      safeMode,
      hideLocal,
      includeUdp,
      onlySuspicious,
      allowlistProcessKeys: allowlistKeys,
      iocRules,
    }),
    [lang, safeMode, hideLocal, includeUdp, onlySuspicious, allowlistKeys, iocRules]
  );

  const handleImportProfile = (next: WorkbenchProfile) => {
    setLang(next.language);
    setSafeMode(Boolean(next.safeMode));
    setHideLocal(Boolean(next.hideLocal));
    setIncludeUdp(Boolean(next.includeUdp));
    setOnlySuspicious(Boolean(next.onlySuspicious));
    if (Array.isArray(next.iocRules)) setIocRules(next.iocRules);
    if (Array.isArray(next.allowlistProcessKeys)) {
      const allowedSet = new Set(next.allowlistProcessKeys.map((s) => s.toLowerCase()));
      setConnections((prev) =>
        prev.map((c) => {
          const shouldAllow = allowedSet.has(c.processName.toLowerCase());
          const without = c.flags.filter((f) => f !== 'ALLOWLIST');
          return {
            ...c,
            flags: shouldAllow ? (['ALLOWLIST'] as ConnectionFlag[]) : without,
          };
        })
      );
    }
  };

  const handleToggleAllowlist = (conn: MockConnection) => {
    const isAllowed = conn.flags.includes('ALLOWLIST');
    setConnections((prev) =>
      prev.map((item) => {
        if (item.id !== conn.id) return item;
        const nextFlags = isAllowed
          ? item.flags.filter((f) => f !== 'ALLOWLIST')
          : ['ALLOWLIST' as ConnectionFlag];
        return { ...item, flags: nextFlags };
      })
    );
    appendLog(
      'INFO',
      'Allowlist',
      `${conn.processName}: ${isAllowed ? 'removed from Allowlist' : 'added to Allowlist'}`
    );
    recordAudit(
      'ui',
      'Allowlist updated',
      `${conn.processName}: ${isAllowed ? 'removed' : 'added'}`
    );
  };

  const handleKill = (conn: MockConnection) => {
    requestDestructiveConfirm(
      'Kill process',
      `Terminate ${conn.processName} (PID: ${conn.pid}) and child processes?`,
      'Kill',
      () => {
        setConnections((prev) => prev.filter((item) => item.id !== conn.id));
        appendLog('WARN', 'Kill', `Terminated ${conn.processName} (PID ${conn.pid})`);
        pushTimelineEvent('process', 'Process terminated', conn.executablePath, 'warn', conn.pid, conn.processName);
      }
    );
  };

  const handleExport = (format: 'csv' | 'jsonl') => {
    let content = '';
    let mime = 'text/plain;charset=utf-8';
    if (format === 'csv') {
      const header = 'Protocol,Process,PID,ParentPID,Remote,State,Domain,Country,Signed,Risk';
      const rows = filteredConnections.map((c) =>
        [
          c.protocol,
          c.processName,
          c.pid,
          c.parentPid,
          `${c.remoteAddress}:${c.remotePort}`,
          c.state,
          c.domain,
          c.countryCode,
          c.isSigned,
          `"${formatRiskSummary(c.flags)}"`,
        ].join(',')
      );
      content = [header, ...rows].join('\n');
      mime = 'text/csv;charset=utf-8';
    } else {
      content = filteredConnections.map((c) => JSON.stringify(c)).join('\n');
      mime = 'application/jsonl;charset=utf-8';
    }
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `netwatch-v4-preview.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    appendLog('INFO', 'Export', `Exported ${filteredConnections.length} rows (${format.toUpperCase()}).`);
    recordAudit('export', `Export ${format.toUpperCase()}`, `${filteredConnections.length} rows`);
  };

  const handleResetDemo = () => {
    setConnections(initialConnections);
    setSelectedId(initialConnections[1].id);
    setLogs(initialLogs);
    setRevealedHashes({});
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-3">
      {/* Honest Browser Simulation Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div>{t.preview.simNotice}</div>
        <button
          type="button"
          onClick={handleResetDemo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t.preview.resetDemo}</span>
        </button>
      </div>

      {/* Desktop Window Shell with Minimalist Categorized Sidebar */}
      <div
        data-accent={accent}
        data-density={density}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden flex flex-col lg:flex-row h-[calc(100vh-148px)] min-h-[640px]"
      >
        {/* Mobile Horizontal Module Selector */}
        <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          {sidebarGroups.flatMap((group) => group.items).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-2.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Desktop Minimalist Sidebar */}
        <aside className="hidden lg:flex lg:flex-col w-56 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60">
          <div className="px-4 h-12 border-b border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
            <span className="font-display text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50">
              NetWatch v4
            </span>
            <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">x64</span>
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
            {sidebarGroups.map((group) => (
              <div key={group.label} className="space-y-0.5">
                <div className="px-2.5 pb-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {group.label}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-xs text-left transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-white dark:bg-slate-800/90 text-slate-900 dark:text-slate-50 font-medium shadow-xs border border-slate-200/80 dark:border-slate-700/80'
                          : 'border border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Right Workspace Column */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col">
          {/* Calm Contextual Breadcrumb Header with Safe Mode, Ctrl+K & Language Switch */}
          <div className="h-12 px-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-2 text-xs min-w-0">
              <span className="text-slate-400 dark:text-slate-500 whitespace-nowrap">
                {activeMeta.group}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeMeta.label}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Accent theme selector */}
              <div className="hidden md:flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-md p-0.5 bg-slate-50 dark:bg-slate-950">
                {(
                  [
                    ['cyber', 'bg-blue-500', t.uiPolish.accentCyber],
                    ['amber', 'bg-amber-500', t.uiPolish.accentAmber],
                    ['ice', 'bg-cyan-500', t.uiPolish.accentIce],
                  ] as const
                ).map(([id, dot, label]) => (
                  <button
                    key={id}
                    type="button"
                    title={label}
                    onClick={() => setAccent(id)}
                    className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${
                      accent === id ? 'bg-white dark:bg-slate-800 shadow-xs' : 'opacity-50 hover:opacity-100'
                    }`}
                    aria-label={label}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${dot}`} />
                  </button>
                ))}
              </div>

              {/* Density toggle */}
              <button
                type="button"
                onClick={() => setDensity((d) => (d === 'compact' ? 'comfortable' : 'compact'))}
                className="hidden sm:inline-flex items-center px-2 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {density === 'compact' ? t.uiPolish.densityCompact : t.uiPolish.densityComfortable}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPrivacyMask((p) => {
                    const next = !p;
                    recordAudit('ui', 'Privacy Mask', next ? 'Enabled' : 'Disabled');
                    return next;
                  });
                }}
                title="Ctrl+Shift+M"
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                  privacyMask
                    ? 'border-amber-400/70 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {privacyMask ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                <span className="hidden md:inline">
                  {privacyMask ? t.v5.privacyMaskOn : t.v5.privacyMask}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleSafeMode}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                  safeMode
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {safeMode ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{t.workbench.safeModeLabel}</span>
              </button>

              {onOpenPalette && (
                <button
                  type="button"
                  onClick={onOpenPalette}
                  className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 text-[11px] rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <Command className="w-3 h-3" />
                  <kbd className="font-mono">Ctrl+K</kbd>
                </button>
              )}
              <LanguageSwitcher compact />
            </div>
          </div>

          {safeMode && (
            <div className="px-4 py-1.5 border-b border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/30 text-[11px] text-emerald-900 dark:text-emerald-200 flex items-center justify-between gap-2 shrink-0">
              <span>{t.workbench.safeModeBlockedBanner}</span>
              <button
                type="button"
                onClick={handleToggleSafeMode}
                className="font-medium underline whitespace-nowrap"
              >
                {t.workbench.safeModeUnlockBtn}
              </button>
            </div>
          )}

          {/* Active Module Surface */}
          <div className="flex-1 min-h-0 flex flex-col">
            {activeTab === 'network' && (
              <>
                <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.preview.searchPlaceholder}
                        className="w-56 sm:w-64 pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={hideLocal}
                        onChange={(e) => setHideLocal(e.target.checked)}
                        className="accent-blue-600"
                      />
                      <span>{t.preview.hideLocal}</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={onlySuspicious}
                        onChange={(e) => setOnlySuspicious(e.target.checked)}
                        className="accent-blue-600"
                      />
                      <span>{t.preview.onlySuspicious}</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={includeUdp}
                        onChange={(e) => setIncludeUdp(e.target.checked)}
                        className="accent-blue-600"
                      />
                      <span>{t.preview.udp}</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsPaused((p) => !p);
                        appendLog(
                          'INFO',
                          'Collector',
                          isPaused ? 'Monitoring resumed.' : 'Polling paused.'
                        );
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                        isPaused
                          ? 'border-amber-500/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                      <span>{isPaused ? t.preview.resume : t.preview.pause}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport('csv')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport('jsonl')}
                      className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                    >
                      JSONL
                    </button>
                  </div>
                </div>

                {/* Live Risk Heatmap Strip */}
                <div className="px-4 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center gap-3 text-[11px]">
                  <span className="text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap">
                    {t.v5.heatmapLabel}
                  </span>
                  <div className="flex-1 min-w-[140px] h-2 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800">
                    {(
                      [
                        ['HIGH', 'bg-red-500'],
                        ['MED', 'bg-amber-500'],
                        ['LOW', 'bg-slate-400 dark:bg-slate-500'],
                        ['ALLOW', 'bg-emerald-500'],
                      ] as const
                    ).map(([tier, barCls]) => {
                      const total = Math.max(connections.length, 1);
                      const pct = (riskCounts[tier] / total) * 100;
                      if (pct === 0) return null;
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => {
                            const next = heatmapFilter === tier ? 'ALL' : tier;
                            setHeatmapFilter(next);
                            recordAudit('filter', 'Heatmap filter', next);
                          }}
                          style={{ width: `${pct}%` }}
                          title={`${tier}: ${riskCounts[tier]}`}
                          className={`h-full transition-opacity ${barCls} ${
                            heatmapFilter !== 'ALL' && heatmapFilter !== tier ? 'opacity-25' : 'opacity-90 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        ['HIGH', 'text-red-700 dark:text-red-300 border-red-400/40'],
                        ['MED', 'text-amber-800 dark:text-amber-300 border-amber-400/40'],
                        ['LOW', 'text-slate-600 dark:text-slate-300 border-slate-300/60 dark:border-slate-700'],
                        ['ALLOW', 'text-emerald-700 dark:text-emerald-300 border-emerald-400/40'],
                      ] as const
                    ).map(([tier, cls]) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          const next = heatmapFilter === tier ? 'ALL' : tier;
                          setHeatmapFilter(next);
                          recordAudit('filter', 'Heatmap filter', next);
                        }}
                        className={`px-1.5 py-0.5 rounded border font-mono text-[10px] tabular-nums transition-colors ${
                          heatmapFilter === tier
                            ? `bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent`
                            : `${cls} hover:bg-slate-100 dark:hover:bg-slate-800`
                        }`}
                      >
                        {tier} {riskCounts[tier]}
                      </button>
                    ))}
                    {heatmapFilter !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => {
                          setHeatmapFilter('ALL');
                          recordAudit('filter', 'Heatmap filter', 'ALL');
                        }}
                        className="text-[10.5px] text-slate-500 hover:text-slate-900 dark:hover:text-white underline ml-1 whitespace-nowrap"
                      >
                        {t.v5.heatmapClear}
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Filter Presets Strip + Smart Column Manager */}
                <div className="px-4 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 flex items-center gap-1.5 overflow-x-auto text-[11px] relative">
                  {(
                    [
                      ['all', t.uiPolish.presetAll],
                      ['unsigned', t.uiPolish.presetUnsigned],
                      ['temp', t.uiPolish.presetTempAppData],
                      ['external', t.uiPolish.presetExternal],
                      ['new_snap', t.uiPolish.presetNewSinceSnap],
                      ['bookmarked', `${t.uiPolish.presetBookmarked} (${starredCount})`],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActivePreset(id);
                        recordAudit('filter', 'Preset selected', id);
                      }}
                      className={`px-2.5 py-1 rounded-md border font-medium whitespace-nowrap transition-colors ${
                        activePreset === id
                          ? 'nw-accent-active'
                          : 'border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      {label}
                    </button>
                  ))}

                  <div className="ml-auto flex items-center gap-1.5 shrink-0">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setColumnsMenuOpen((o) => !o)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        <Columns3 className="w-3 h-3" />
                        <span>{t.v5.columnsBtn}</span>
                      </button>
                    </div>

                    {!inspectorOpen && selected && (
                      <button
                        type="button"
                        onClick={() => setInspectorOpen(true)}
                        className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 whitespace-nowrap"
                      >
                        {t.uiPolish.inspectorOpen}
                      </button>
                    )}
                  </div>
                </div>

                {/* Connections Table + Collapsible Split Inspector Drawer */}
                <div className="flex-1 min-h-0 flex flex-col xl:flex-row relative">
                  {columnsMenuOpen && (
                    <div className="nw-glass-popover absolute right-3 top-2 z-30 w-64 rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg p-3 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {t.v5.columnsBtn}
                        </span>
                        <button
                          type="button"
                          onClick={() => setColumnsMenuOpen(false)}
                          className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            ['soc', t.v5.presetSoc],
                            ['triage', t.v5.presetTriage],
                            ['minimal', t.v5.presetMinimal],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => applyColumnPreset(id)}
                            className={`px-1.5 py-1 rounded border text-[10.5px] font-medium truncate ${
                              columnConfig.preset === id
                                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="space-y-1 border-t border-slate-200/70 dark:border-slate-700/70 pt-2">
                        {columnConfig.order.map((colId, idx) => (
                          <div key={colId} className="flex items-center justify-between gap-2 text-[11px]">
                            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200 min-w-0">
                              <input
                                type="checkbox"
                                checked={columnConfig.visible[colId]}
                                onChange={() => toggleColumnVisibility(colId)}
                                className="accent-blue-600"
                              />
                              <span className="truncate">{columnLabel(colId)}</span>
                            </label>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveColumn(colId, -1)}
                                className="p-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-25"
                                aria-label="Move up"
                              >
                                <ChevronUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === columnConfig.order.length - 1}
                                onClick={() => moveColumn(colId, 1)}
                                className="p-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-25"
                                aria-label="Move down"
                              >
                                <ChevronDown className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex-1 min-w-0 overflow-auto border-b xl:border-b-0 xl:border-r border-slate-200 dark:border-slate-800">
                    <table className={`w-full text-left border-collapse ${density === 'compact' ? 'text-[11px]' : 'text-xs'}`}>
                      <thead className="sticky top-0 bg-slate-50/95 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 z-10">
                        <tr>
                          <th className="py-2 pl-3 pr-1 w-8 font-medium" aria-label="Star" />
                          {activeColumns.map((colId) => (
                            <th
                              key={colId}
                              className={`py-2 px-2.5 font-medium ${colId === 'pid' ? 'text-right' : ''}`}
                            >
                              {columnLabel(colId)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                        {filteredConnections.length === 0 ? (
                          <tr>
                            <td colSpan={activeColumns.length + 1} className="py-12 px-4 text-center text-slate-500">
                              {t.preview.emptyTable}
                            </td>
                          </tr>
                        ) : (
                          filteredConnections.map((conn) => {
                            const isSelected = selected?.id === conn.id;
                            const iocHits = matchConnectionIoc(conn, iocRules);
                            const tier = computeRiskTier(conn.flags, iocHits);
                            const isAllow = conn.flags.includes('ALLOWLIST');
                            const bm = bookmarks[conn.id];
                            const cellPad = density === 'compact' ? 'py-1.5 px-2.5' : 'py-2.5 px-2.5';

                            return (
                              <tr
                                key={conn.id}
                                onClick={() => {
                                  setSelectedId(conn.id);
                                  setInspectorOpen(true);
                                }}
                                className={`cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'nw-accent-row-selected'
                                    : iocHits.length > 0 && !isAllow
                                      ? 'bg-red-50/40 dark:bg-red-950/20 hover:bg-red-50/70 dark:hover:bg-red-950/30'
                                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                }`}
                              >
                                <td className={`${density === 'compact' ? 'py-1.5 pl-3 pr-1' : 'py-2.5 pl-3 pr-1'} w-8`}>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleBookmark(conn.id, conn.processName);
                                    }}
                                    title={bm?.starred ? t.uiPolish.bookmarkSaved : t.uiPolish.bookmarkAdd}
                                    className="p-0.5 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800"
                                  >
                                    <Star
                                      className={`w-3.5 h-3.5 ${
                                        bm?.starred
                                          ? 'fill-amber-400 text-amber-500'
                                          : 'text-slate-300 dark:text-slate-600'
                                      }`}
                                    />
                                  </button>
                                </td>
                                {activeColumns.map((colId) => {
                                  switch (colId) {
                                    case 'protocol':
                                      return (
                                        <td key={colId} className={`${cellPad} font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap`}>
                                          {conn.protocol}
                                        </td>
                                      );
                                    case 'process':
                                      return (
                                        <td key={colId} className={`${cellPad} whitespace-nowrap`}>
                                          <div className="font-medium text-slate-900 dark:text-slate-100">
                                            {conn.processName}
                                          </div>
                                          {bm?.tags && (
                                            <div className="font-mono text-[10px] text-amber-700 dark:text-amber-300 truncate max-w-[150px]">
                                              {bm.tags}
                                            </div>
                                          )}
                                        </td>
                                      );
                                    case 'pid':
                                      return (
                                        <td key={colId} className={`${cellPad} font-mono tabular-nums text-right text-slate-700 dark:text-slate-300`}>
                                          {conn.pid}
                                        </td>
                                      );
                                    case 'endpoint':
                                      return (
                                        <td key={colId} className={`${cellPad} whitespace-nowrap`}>
                                          <div className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                                            {redactSensitiveText(`${conn.remoteAddress}:${conn.remotePort}`, privacyMask)}
                                          </div>
                                          <div className="text-[10.5px] text-slate-400 truncate max-w-[170px]">
                                            {redactSensitiveText(conn.domain, privacyMask)} · {conn.countryCode}
                                          </div>
                                        </td>
                                      );
                                    case 'sign':
                                      return (
                                        <td key={colId} className={cellPad}>
                                          <SignatureIndicator
                                            signed={conn.isSigned}
                                            labelSigned={t.uiPolish.signedShort}
                                            labelUnsigned={t.uiPolish.unsignedShort}
                                          />
                                        </td>
                                      );
                                    case 'activity':
                                      return (
                                        <td key={colId} className={cellPad}>
                                          <MiniSparkline seed={`${conn.processName}:${conn.remoteAddress}`} tier={tier} />
                                        </td>
                                      );
                                    case 'risks':
                                      return (
                                        <td key={colId} className={`${cellPad} whitespace-nowrap`}>
                                          <div className="flex items-center gap-1.5">
                                            <RiskBadge tier={tier} />
                                            <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                                              {iocHits.length > 0 && !isAllow
                                                ? `${t.workbench.iocHitPrefix}: ${iocHits[0].risk}`
                                                : formatRiskSummary(conn.flags)}
                                            </span>
                                          </div>
                                        </td>
                                      );
                                  }
                                })}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Collapsible Split Inspector Drawer */}
                  {inspectorOpen && (
                    <aside className="nw-glass-drawer w-full xl:w-[360px] shrink-0 p-4 overflow-y-auto space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {t.preview.details}
                          </h2>
                          {selected && (
                            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                              PID {selected.pid}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setInspectorOpen(false)}
                          className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                          title={t.uiPolish.inspectorClose}
                          aria-label={t.uiPolish.inspectorClose}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {!selected ? (
                        <p className="text-xs text-slate-500">{t.preview.selectRowHint}</p>
                      ) : (
                        <>
                          <div className="space-y-3 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-[11px] text-slate-400 dark:text-slate-500">
                                  {t.preview.processAndParent}
                                </div>
                                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 flex items-center gap-2">
                                  <span>{selected.processName}</span>
                                  <RiskBadge tier={computeRiskTier(selected.flags, selectedIocMatches)} />
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                  Parent: {selected.parentName} (PID {selected.parentPid})
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleBookmark(selected.id, selected.processName)}
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <Star
                                  className={`w-3 h-3 ${
                                    bookmarks[selected.id]?.starred
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-400'
                                  }`}
                                />
                                <span>
                                  {bookmarks[selected.id]?.starred
                                    ? t.uiPolish.bookmarkSaved
                                    : t.uiPolish.bookmarkAdd}
                                </span>
                              </button>
                            </div>

                            <div className="flex items-center justify-between p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                              <SignatureIndicator
                                signed={selected.isSigned}
                                labelSigned={selected.signer}
                                labelUnsigned={t.uiPolish.unsignedShort}
                              />
                              <MiniSparkline
                                seed={`${selected.processName}:${selected.remoteAddress}`}
                                tier={computeRiskTier(selected.flags, selectedIocMatches)}
                                width={88}
                                height={22}
                              />
                            </div>

                          {selectedIocMatches.length > 0 && (
                            <div className="text-[11px] text-red-700 dark:text-red-300 font-mono bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60 rounded-md p-2 space-y-0.5">
                              {selectedIocMatches.map((m) => (
                                <div key={m.ruleId}>
                                  {t.workbench.iocHitPrefix} [{m.risk}]: {m.pattern}
                                </div>
                              ))}
                            </div>
                          )}

                          <div>
                            <div className="text-[11px] text-slate-400 dark:text-slate-500">
                              {t.preview.path}
                            </div>
                            <div className="mt-1 p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-[11px] break-all text-slate-700 dark:text-slate-200">
                              {redactSensitiveText(selected.executablePath, privacyMask)}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                                {t.preview.signature}
                              </div>
                              <div
                                className={`font-medium mt-0.5 ${
                                  selected.isSigned
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-red-600 dark:text-red-400'
                                }`}
                              >
                                {selected.signer}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] text-slate-400 dark:text-slate-500">
                                {t.preview.country}
                              </div>
                              <div className="text-slate-800 dark:text-slate-200 mt-0.5">
                                {selected.country}
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                SHA-256
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(selected.sha256).catch(() => {});
                                  setCopiedShaId(selected.id);
                                  window.setTimeout(
                                    () => setCopiedShaId((cur) => (cur === selected.id ? null : cur)),
                                    1500
                                  );
                                  recordHashEntry({
                                    sha256: selected.sha256,
                                    path: selected.executablePath,
                                    name: selected.processName,
                                    verdict: selected.isSigned ? 'Clean' : 'Suspicious',
                                    tag: selected.isSigned ? selected.signer : 'Unsigned',
                                    sourceModule: 'Network',
                                  });
                                  appendLog('INFO', 'SHA-256', `${t.diag.copied}: ${selected.processName}`);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                              >
                                {copiedShaId === selected.id ? (
                                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                                <span>{copiedShaId === selected.id ? t.diag.copied : t.diag.copySha}</span>
                              </button>
                            </div>
                            <div className="mt-1 p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-[10.5px] break-all text-slate-600 dark:text-slate-300">
                              {revealedHashes[selected.id] ?? t.preview.shaNotComputed}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => {
                              setRevealedHashes((prev) => ({
                                ...prev,
                                [selected.id]: selected.sha256,
                              }));
                              recordHashEntry({
                                sha256: selected.sha256,
                                path: selected.executablePath,
                                name: selected.processName,
                                verdict: selected.isSigned ? 'Clean' : 'Suspicious',
                                tag: selected.isSigned ? selected.signer : 'Unsigned',
                                sourceModule: 'Network',
                              });
                              appendLog(
                                'INFO',
                                'SHA-256',
                                `${selected.processName}: ${selected.sha256.slice(0, 18)}…`
                              );
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                          >
                            <Hash className="w-3.5 h-3.5" />
                            <span>SHA-256</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              appendLog(
                                'INFO',
                                'Explorer',
                                `explorer.exe /select,"${selected.executablePath}"`
                              )
                            }
                            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>{t.preview.folder}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleAllowlist(selected)}
                            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>
                              {selected.flags.includes('ALLOWLIST')
                                ? t.preview.removeAllow
                                : 'Allowlist'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleKill(selected)}
                            disabled={safeMode}
                            title={safeMode ? t.workbench.safeModeBlockedBanner : undefined}
                            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-md bg-red-600 hover:bg-red-700 text-white disabled:opacity-40 whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Kill</span>
                          </button>
                        </div>

                        {/* Session Bookmark Tags & Note */}
                        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2 text-xs">
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {t.uiPolish.bookmarkSectionTitle}
                          </div>
                          <input
                            type="text"
                            value={bookmarks[selected.id]?.tags ?? ''}
                            onChange={(e) => updateBookmarkMeta(selected.id, 'tags', e.target.value)}
                            placeholder={t.uiPolish.bookmarkTagsPlaceholder}
                            className="w-full px-2.5 py-1.5 text-[11px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                          />
                          <textarea
                            rows={2}
                            value={bookmarks[selected.id]?.note ?? ''}
                            onChange={(e) => updateBookmarkMeta(selected.id, 'note', e.target.value)}
                            placeholder={t.uiPolish.bookmarkNotePlaceholder}
                            className="w-full px-2.5 py-1.5 text-[11px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 resize-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => stageConnection(selected)}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-950/50 whitespace-nowrap"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>{t.v5.quarantineStageFromDrawer}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setCaseModalOpen(true)}
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
                          >
                            <FileJson className="w-3.5 h-3.5" />
                            <span>{t.workbench.exportCaseBtn}</span>
                          </button>
                        </div>
                      </>
                    )}
                    </aside>
                  )}
                </div>
              </>
            )}

            {activeTab === 'scanner21' && (
              <SecurityScanner21Panel
                onLog={appendLog}
                onRequestConfirm={requestDestructiveConfirm}
                iocRules={iocRules}
                safeMode={safeMode}
              />
            )}
            {activeTab === 'ioc_rules' && (
              <IocRulesPanel
                rules={iocRules}
                connections={connections}
                logs={logs}
                onChangeRules={(next) => {
                  setIocRules(next);
                  recordAudit('ioc', 'IOC rules updated', `Total rules: ${next.length}`);
                }}
                onLog={appendLog}
                onRequestConfirm={requestConfirm}
              />
            )}
            {activeTab === 'process_graph' && (
              <ProcessTreeGraphPanel
                connections={connections}
                privacyMask={privacyMask}
                onStageConnection={stageConnection}
                onSelectConnection={(conn) => {
                  setSelectedId(conn.id);
                  setInspectorOpen(true);
                  setActiveTab('network');
                }}
              />
            )}
            {activeTab === 'quarantine' && (
              <QuarantineStagingPanel
                items={quarantineItems}
                privacyMask={privacyMask}
                onChangeItems={(next) => {
                  setQuarantineItems(next);
                  recordAudit('quarantine', 'Staging list updated', `Items: ${next.length}`);
                }}
                onLog={appendLog}
                onRequestConfirm={requestDestructiveConfirm}
              />
            )}
            {activeTab === 'audit_log' && (
              <SessionAuditPanel
                entries={auditEntries}
                privacyMask={privacyMask}
                onLog={appendLog}
              />
            )}
            {activeTab === 'snapshots' && (
              <SnapshotsDiffPanel
                connections={connections}
                beforeSnapshot={beforeSnapshot}
                afterSnapshot={afterSnapshot}
                onSetBefore={setBeforeSnapshot}
                onSetAfter={setAfterSnapshot}
                onLog={appendLog}
                onRequestConfirm={requestConfirm}
              />
            )}
            {activeTab === 'safemode' && (
              <SafeModeProfilesPanel
                safeMode={safeMode}
                onToggleSafeMode={handleToggleSafeMode}
                profile={currentProfile}
                onImportProfile={handleImportProfile}
                onLog={appendLog}
                onRequestConfirm={requestConfirm}
              />
            )}
            {activeTab === 'efi_audit' && (
              <BootloaderEfiPanel onLog={appendLog} onRequestConfirm={requestDestructiveConfirm} />
            )}
            {activeTab === 'thelper_dm' && (
              <HelperToolkitPanel onLog={appendLog} onRequestConfirm={requestDestructiveConfirm} />
            )}
            {activeTab === 'winre' && (
              <WinReRecoveryFullPanel onLog={appendLog} onRequestConfirm={requestDestructiveConfirm} />
            )}
            {activeTab === 'winre_ci' && <WinReCiPanel onLog={appendLog} />}
            {activeTab === 'simple_unlocker' && (
              <SimpleUnlockerFullPanel onLog={appendLog} onRequestConfirm={requestDestructiveConfirm} />
            )}
            {activeTab === 'timeline' && (
              <TimelinePanel events={timelineEvents} onLog={appendLog} />
            )}
            {activeTab === 'hash_history' && (
              <HashHistoryPanel
                entries={hashHistory}
                onChangeEntries={setHashHistory}
                onLog={appendLog}
                onRequestConfirm={requestConfirm}
              />
            )}
            {activeTab === 'nhelper' && (
              <NHelperFullPanel
                onLog={appendLog}
                onRequestConfirm={requestDestructiveConfirm}
                onTimelineEvent={(cat, act, tgt, sev) => pushTimelineEvent(cat, act, tgt, sev)}
              />
            )}
            {activeTab === 'process_hacker' && (
              <ProcessHackerFullPanel
                onLog={appendLog}
                onRequestConfirm={requestDestructiveConfirm}
                onRecordHash={recordHashEntry}
              />
            )}
            {activeTab === 'autorun' && (
              <AnvirStartupFullPanel
                onLog={appendLog}
                onRequestConfirm={requestDestructiveConfirm}
                onTimelineEvent={(cat, act, tgt, sev) => pushTimelineEvent(cat, act, tgt, sev)}
              />
            )}
            {activeTab === 'uninstall' && (
              <UninstallMonitorTabPanel onLog={appendLog} onRequestConfirm={requestDestructiveConfirm} />
            )}
            {activeTab === 'unlocker' && (
              <UnlockerTabPanel onLog={appendLog} onRequestConfirm={requestDestructiveConfirm} />
            )}
            {activeTab === 'cleaner' && (
              <CleanerTabPanel onLog={appendLog} onRequestConfirm={requestDestructiveConfirm} />
            )}
            {activeTab === 'explorer' && (
              <ExplorerPlusFullPanel
                onLog={appendLog}
                onRequestConfirm={requestDestructiveConfirm}
                onRecordHash={recordHashEntry}
                onTimelineEvent={(cat, act, tgt, sev) => pushTimelineEvent(cat, act, tgt, sev)}
              />
            )}
            {activeTab === 'httplog' && <HttpLogTabPanel />}
            {activeTab === 'minigames' && <MiniGamesPanel />}
          </div>

          {/* Collapsible Minimalist SQLite Event Log */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 shrink-0">
            <button
              type="button"
              onClick={() => setLogOpen((o) => !o)}
              className="w-full px-4 py-1.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 hover:bg-slate-100/70 dark:hover:bg-slate-900 transition-colors"
            >
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {t.preview.logTitle}
              </span>
              <span className="inline-flex items-center gap-2 tabular-nums">
                <span>
                  {t.preview.records}: {visibleLogs.length}
                  {heatmapFilter !== 'ALL' ? ` / ${logs.length}` : ''}
                </span>
                {logOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </span>
            </button>
            {logOpen && (
              <div
                className={`h-[104px] overflow-y-auto px-4 py-1.5 border-t border-slate-200/70 dark:border-slate-800/70 font-mono ${
                  density === 'compact' ? 'text-[10.5px] space-y-0.5' : 'text-[11px] space-y-1'
                }`}
              >
                {visibleLogs.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-2.5">
                    <span className="text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                      {entry.timestamp}
                    </span>
                    <span
                      className={`w-11 shrink-0 font-semibold ${
                        entry.level === 'ALERT' || entry.level === 'ERROR'
                          ? 'text-red-600 dark:text-red-400'
                          : entry.level === 'WARN'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {entry.level}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 shrink-0 w-20 truncate">
                      {entry.source}
                    </span>
                    <span className="text-slate-800 dark:text-slate-200 break-words">
                      {redactSensitiveText(entry.message, privacyMask)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <IncidentCaseModal
        open={caseModalOpen}
        connection={selected}
        iocMatches={selectedIocMatches}
        initialTags={selected ? bookmarks[selected.id]?.tags : undefined}
        initialNotes={selected ? bookmarks[selected.id]?.note : undefined}
        onClose={() => setCaseModalOpen(false)}
        onExported={(format, filename) => {
          appendLog('INFO', 'IncidentCase', `Exported ${format.toUpperCase()} case: ${filename}`);
        }}
      />

      <ConfirmActionModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};
