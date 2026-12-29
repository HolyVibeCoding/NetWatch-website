import { Check, Copy, Download } from 'lucide-react';
import React, { useState } from 'react';
import { allSolutionFiles, downloadSingleFile } from '../../data/solutionCatalog';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
}

export const WinReCiPanel: React.FC<TabProps> = ({ onLog }) => {
  const [winReMode, setWinReMode] = useState(true);
  const [mountedHive, setMountedHive] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const workflowFile = allSolutionFiles.find((f) => f.path === '.github/workflows/build-exe.yml');
  const scriptFile = allSolutionFiles.find((f) => f.path === 'scripts/publish-winre.ps1');

  const publishCmd =
    'dotnet publish src/NetWatch.App/NetWatch.App.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o publish/winre-x64';

  const copyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onLog('INFO', 'WinRE/CI', `Скопійовано: ${label}`);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {}
  };

  return (
    <div className="h-full overflow-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
      {/* Left: WinRE / WinPE Portability */}
      <section className="lg:col-span-6 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Запуск у середовищі відновлення (WinRE / WinPE)
            </h3>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Self-contained Single-File EXE — не потребує встановленого .NET 8
            </div>
          </div>
          <label className="inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
            <input
              type="checkbox"
              checked={winReMode}
              onChange={(e) => {
                setWinReMode(e.target.checked);
                onLog('INFO', 'WinRE', e.target.checked ? 'Активовано профіль WinRE (X:\\)' : 'Активовано звичайний режим Windows');
              }}
              className="accent-blue-600"
            />
            <span>Режим WinRE</span>
          </label>
        </div>

        <div className="space-y-1.5 font-mono text-[11px] bg-slate-50 dark:bg-slate-950 p-3 rounded border border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-slate-500">SystemRoot: </span>
            <span className="text-slate-900 dark:text-slate-100">{winReMode ? 'X:\\Windows (MiniNT)' : 'C:\\Windows'}</span>
          </div>
          <div>
            <span className="text-slate-500">Знайдені ОС: </span>
            <span className="text-emerald-700 dark:text-emerald-400">D:\\Windows (Windows 10/11 x64 [VALID])</span>
          </div>
          <div>
            <span className="text-slate-500">Мережа / GeoIP: </span>
            <span>{winReMode ? 'Офлайн-режим (local-geoip.mmdb вимкнено автоматично)' : 'Онлайн (TTL-кеш + rate limit)'}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-medium text-slate-800 dark:text-slate-200">
            Підключення офлайн-кущів реєстру (D:\Windows\System32\config)
          </div>
          <button
            type="button"
            onClick={() => {
              setMountedHive((m) => !m);
              onLog(
                'WARN',
                'WinRE',
                mountedHive
                  ? 'reg unload HKLM\\NW_Offline_SOFTWARE / SYSTEM'
                  : 'reg load HKLM\\NW_Offline_SOFTWARE та SYSTEM з D:\\Windows\\System32\\config'
              );
            }}
            className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
          >
            {mountedHive ? 'Відключити офлайн-кущі' : 'Змонтувати офлайн-кущі (D:\\)'}
          </button>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="text-[11px] text-slate-500">Швидкий запуск із командного рядка WinRE:</div>
          <div className="p-2.5 rounded bg-slate-950 text-emerald-400 font-mono text-[11px]">
            X:\&gt; E:\NetWatch\NetWatch.exe
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => copyText('pub', publishCmd, 'команду dotnet publish')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
          >
            {copiedId === 'pub' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Копіювати dotnet publish</span>
          </button>
          {scriptFile && (
            <button
              type="button"
              onClick={() => downloadSingleFile(scriptFile)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>publish-winre.ps1</span>
            </button>
          )}
        </div>
      </section>

      {/* Right: GitHub Actions Workflow */}
      <section className="lg:col-span-6 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            GitHub Actions workflow для білду .exe
          </h3>
          <div className="font-mono text-[11px] text-slate-500 mt-0.5">
            .github/workflows/build-exe.yml · runs-on: windows-latest
          </div>
        </div>

        <ol className="space-y-1.5 list-decimal list-inside text-slate-700 dark:text-slate-300">
          <li>Checkout репозиторію та встановлення .NET 8 SDK</li>
          <li><span className="font-mono">dotnet restore</span> і <span className="font-mono">dotnet build -c Release</span></li>
          <li>Збірка <span className="font-mono">NetWatch-v4-win-x64-WinRE.exe</span> (self-contained single-file)</li>
          <li>Збірка компактного <span className="font-mono">NetWatch-v4-win-x64-compact.zip</span></li>
          <li>Генерація <span className="font-mono">SHA256SUMS.txt</span> та завантаження Artifacts</li>
          <li>Автопублікація у GitHub Releases при створенні тегу <span className="font-mono">v*</span></li>
        </ol>

        <div className="flex flex-wrap gap-2 pt-2">
          {workflowFile && (
            <>
              <button
                type="button"
                onClick={() => copyText('yml', workflowFile.content, 'build-exe.yml')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                {copiedId === 'yml' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Копіювати YAML</span>
              </button>
              <button
                type="button"
                onClick={() => downloadSingleFile(workflowFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-medium"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Завантажити build-exe.yml</span>
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
