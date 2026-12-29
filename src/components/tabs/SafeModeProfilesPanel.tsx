import { Download, Lock, Unlock, Upload } from 'lucide-react';
import React, { useRef } from 'react';
import {
  triggerTextDownload,
  WorkbenchProfile,
} from '../../data/securityWorkbenchTypes';
import { useLocale } from '../../i18n/LocaleContext';

interface SafeModeProfilesPanelProps {
  safeMode: boolean;
  onToggleSafeMode: () => void;
  profile: WorkbenchProfile;
  onImportProfile: (next: WorkbenchProfile) => void;
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

export const SafeModeProfilesPanel: React.FC<SafeModeProfilesPanelProps> = ({
  safeMode,
  onToggleSafeMode,
  profile,
  onImportProfile,
  onLog,
  onRequestConfirm,
}) => {
  const { t } = useLocale();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExportProfile = () => {
    const filename = 'netwatch-v4-profile.json';
    triggerTextDownload(filename, JSON.stringify(profile, null, 2), 'application/json;charset=utf-8');
    onLog('INFO', 'Profile', `Exported profile JSON (${profile.allowlistProcessKeys.length} allowlist, ${profile.iocRules.length} IOC).`);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as WorkbenchProfile;
        if (parsed.schema !== 'netwatch.profile.v1') {
          onLog('ALERT', 'Profile', 'Invalid profile JSON schema.');
          return;
        }
        onRequestConfirm(
          t.workbench.importProfile,
          `Apply profile (${parsed.language.toUpperCase()}, Safe Mode: ${parsed.safeMode ? 'ON' : 'OFF'}, ${parsed.allowlistProcessKeys.length} allowlist, ${parsed.iocRules.length} IOC rules)?`,
          t.workbench.importProfile,
          () => {
            onImportProfile(parsed);
            onLog('WARN', 'Profile', 'Applied imported profile and Allowlist.');
          }
        );
      } catch {
        onLog('ALERT', 'Profile', 'Failed to parse profile JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs max-w-5xl overflow-auto">
      <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.workbench.safeModeCardTitle}
            </h3>
            <span
              className={`font-mono text-[11px] font-semibold ${
                safeMode
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {safeMode ? t.workbench.safeModeOn : t.workbench.safeModeOff}
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {t.workbench.safeModeCardDesc}
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleSafeMode}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            safeMode
              ? 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
        >
          {safeMode ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          <span>{safeMode ? t.workbench.safeModeUnlockBtn : t.workbench.safeModeLabel}</span>
        </button>
      </section>

      <section className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t.workbench.profileTitle}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            {t.workbench.profileDesc}
          </p>
        </div>

        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 space-y-1 border-t border-slate-100 dark:border-slate-800 pt-3 tabular-nums">
          <div>Language: {profile.language.toUpperCase()}</div>
          <div>Allowlist entries: {profile.allowlistProcessKeys.length}</div>
          <div>IOC rules: {profile.iocRules.length}</div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportProfile}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{t.workbench.exportProfile}</span>
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.workbench.importProfile}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>
    </div>
  );
};
