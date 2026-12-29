import { FileCode2, FileText, Folder, Search } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { SolutionFile, StageTag } from '../data/projectTypes';
import { allSolutionFiles } from '../data/solutionCatalog';
import { CodeViewer } from './CodeViewer';

interface SourceExplorerViewProps {
  selectedPath: string;
  onSelectPath: (path: string) => void;
}

const STAGE_FILTERS: Array<'Усі' | StageTag> = ['Усі', 'Stage 1', 'Stage 2', 'Stage 3'];

export const SourceExplorerView: React.FC<SourceExplorerViewProps> = ({
  selectedPath,
  onSelectPath,
}) => {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'Усі' | StageTag>('Усі');

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSolutionFiles.filter((file) => {
      if (stageFilter !== 'Усі' && file.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        file.name.toLowerCase().includes(q) ||
        file.path.toLowerCase().includes(q) ||
        file.module.toLowerCase().includes(q) ||
        file.content.toLowerCase().includes(q)
      );
    });
  }, [search, stageFilter]);

  const groupedByFolder = useMemo(() => {
    const map = new Map<string, SolutionFile[]>();
    for (const f of filteredFiles) {
      const key = f.folder || '(корінь Solution)';
      const bucket = map.get(key) ?? [];
      bucket.push(f);
      map.set(key, bucket);
    }
    return Array.from(map.entries());
  }, [filteredFiles]);

  const activeFile =
    allSolutionFiles.find((f) => f.path === selectedPath) ??
    filteredFiles[0] ??
    allSolutionFiles[0];

  return (
    <div className="max-w-[1440px] mx-auto px-6 py-5 h-[calc(100vh-65px)] min-h-[620px] flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Вихідний код C# (.NET 8, WPF)
          </h1>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Показано {filteredFiles.length} із {allSolutionFiles.length} файлів
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80">
          {STAGE_FILTERS.map((stage) => {
            const active = stageFilter === stage;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {stage}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* File Tree Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 flex flex-col min-h-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Пошук файлу або класу..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-3">
            {groupedByFolder.length === 0 ? (
              <div className="p-4 text-xs text-slate-500 dark:text-slate-400 text-center">
                Нічого не знайдено за запитом «{search}».
              </div>
            ) : (
              groupedByFolder.map(([folder, files]) => (
                <div key={folder} className="space-y-0.5">
                  <div className="px-2 py-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Folder className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate font-mono">{folder}</span>
                  </div>
                  {files.map((file) => {
                    const isSelected = file.path === activeFile.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => onSelectPath(file.path)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between gap-2 text-xs transition-colors ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-sky-300 font-medium'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {file.language === 'markdown' ? (
                            <FileText className="w-3.5 h-3.5 shrink-0 opacity-70" />
                          ) : (
                            <FileCode2 className="w-3.5 h-3.5 shrink-0 opacity-70" />
                          )}
                          <span className="truncate font-mono text-[11.5px]">{file.name}</span>
                        </span>
                        <span className="text-[10.5px] text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                          {file.stage === 'Stage 1' ? 'S1' : file.stage === 'Stage 2' ? 'S2' : 'S3'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </aside>

        {/* Code Viewer Pane */}
        <div className="lg:col-span-8 xl:col-span-9 min-h-0 h-full">
          <CodeViewer file={activeFile} />
        </div>
      </div>
    </div>
  );
};
