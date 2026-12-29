import { CornerDownLeft, Search, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppLanguage, useLocale } from '../i18n/LocaleContext';

export interface CommandItem {
  id: string;
  group: string;
  label: string;
  keywords?: string;
  shortcut?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  commands: CommandItem[];
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose, commands }) => {
  const { t } = useLocale();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.group.toLowerCase().includes(q) ||
        (cmd.keywords ?? '').toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((idx) => (filtered.length === 0 ? 0 : (idx + 1) % filtered.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((idx) =>
          filtered.length === 0 ? 0 : (idx - 1 + filtered.length) % filtered.length
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  if (!open) return null;

  const grouped: Array<{ group: string; items: Array<{ item: CommandItem; flatIdx: number }> }> = [];
  filtered.forEach((item, flatIdx) => {
    const existing = grouped.find((g) => g.group === item.group);
    if (existing) existing.items.push({ item, flatIdx });
    else grouped.push({ group: item.group, items: [{ item, flatIdx }] });
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-slate-950/50 backdrop-blur-[2px] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl nw-glass-popover border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.palette.placeholder}
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2 space-y-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">{t.palette.empty}</div>
          ) : (
            grouped.map((g) => (
              <div key={g.group} className="space-y-0.5">
                <div className="px-2.5 py-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  {g.group}
                </div>
                {g.items.map(({ item, flatIdx }) => {
                  const isActive = flatIdx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(flatIdx)}
                      onClick={() => {
                        item.onSelect();
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs text-left transition-colors ${
                        isActive
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-50 font-medium'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      <span className="flex items-center gap-2 shrink-0">
                        {item.shortcut && (
                          <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                            {item.shortcut}
                          </kbd>
                        )}
                        {isActive && <CornerDownLeft className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            <kbd className="font-mono text-slate-700 dark:text-slate-300">↑↓</kbd> {t.palette.hintNavigate}
          </span>
          <span>
            <kbd className="font-mono text-slate-700 dark:text-slate-300">Enter</kbd> {t.palette.hintSelect}
          </span>
          <span>
            <kbd className="font-mono text-slate-700 dark:text-slate-300">Esc</kbd> {t.palette.hintClose}
          </span>
        </div>
      </div>
    </div>
  );
};

export function languageLabel(code: AppLanguage): string {
  return code === 'uk' ? 'Українська' : code === 'ru' ? 'Русский' : 'English';
}
