import { Check, Copy, Download } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { FileLanguage, SolutionFile } from '../data/projectTypes';
import { downloadSingleFile } from '../data/solutionCatalog';

interface CodeViewerProps {
  file: SolutionFile;
}

const CSHARP_KEYWORDS = new Set([
  'using', 'namespace', 'public', 'private', 'internal', 'protected', 'sealed',
  'static', 'readonly', 'class', 'struct', 'record', 'interface', 'enum',
  'async', 'await', 'return', 'new', 'var', 'if', 'else', 'foreach', 'for',
  'in', 'while', 'do', 'switch', 'try', 'catch', 'finally', 'throw', 'true',
  'false', 'null', 'is', 'not', 'and', 'or', 'out', 'ref', 'params', 'void',
  'string', 'int', 'uint', 'long', 'bool', 'byte', 'object', 'override',
  'partial', 'get', 'set', 'init', 'using', 'nameof', 'default', 'yield',
  'continue', 'break', 'lock', 'const',
]);

function renderHighlightedLine(line: string, lang: FileLanguage): React.ReactNode {
  if (lang === 'csharp') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('//')) {
      return <span className="text-slate-500 dark:text-slate-400 italic">{line}</span>;
    }

    const parts: React.ReactNode[] = [];
    const tokenRegex = /("(?:\\.|[^"\\])*"|\/\/.*$|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let idx = 0;

    while ((match = tokenRegex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(<span key={idx++}>{line.slice(lastIndex, match.index)}</span>);
      }
      const token = match[0];
      if (token.startsWith('//')) {
        parts.push(
          <span key={idx++} className="text-slate-500 dark:text-slate-400 italic">
            {token}
          </span>
        );
      } else if (token.startsWith('"')) {
        parts.push(
          <span key={idx++} className="text-emerald-700 dark:text-emerald-400">
            {token}
          </span>
        );
      } else if (CSHARP_KEYWORDS.has(token)) {
        parts.push(
          <span key={idx++} className="text-blue-700 dark:text-sky-400 font-medium">
            {token}
          </span>
        );
      } else if (/^\d+$/.test(token)) {
        parts.push(
          <span key={idx++} className="text-amber-700 dark:text-amber-300">
            {token}
          </span>
        );
      } else {
        parts.push(<span key={idx++}>{token}</span>);
      }
      lastIndex = tokenRegex.lastIndex;
    }
    if (lastIndex < line.length) {
      parts.push(<span key={idx++}>{line.slice(lastIndex)}</span>);
    }
    return parts;
  }

  if (lang === 'xaml' || lang === 'xml') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('<!--')) {
      return <span className="text-slate-500 dark:text-slate-400 italic">{line}</span>;
    }
    const parts: React.ReactNode[] = [];
    const regex = /(<\/?[A-Za-z0-9:._-]+|\/>|>|"[^"]*")/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let idx = 0;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <span key={idx++} className="text-slate-700 dark:text-slate-300">
            {line.slice(lastIndex, match.index)}
          </span>
        );
      }
      const token = match[0];
      if (token.startsWith('"')) {
        parts.push(
          <span key={idx++} className="text-emerald-700 dark:text-emerald-400">
            {token}
          </span>
        );
      } else {
        parts.push(
          <span key={idx++} className="text-blue-700 dark:text-sky-400 font-medium">
            {token}
          </span>
        );
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) {
      parts.push(<span key={idx++}>{line.slice(lastIndex)}</span>);
    }
    return parts;
  }

  if (lang === 'markdown') {
    if (line.startsWith('#')) {
      return <span className="text-blue-700 dark:text-sky-400 font-semibold">{line}</span>;
    }
    if (line.trimStart().startsWith('- ')) {
      return <span className="text-slate-800 dark:text-slate-200">{line}</span>;
    }
  }

  return line;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ file }) => {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => file.content.split('\n'), [file.content]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for clipboard restriction
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
      {/* File Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
        <div className="min-w-0">
          <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {file.path}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{file.stage}</span>
            <span aria-hidden="true">·</span>
            <span>{file.module}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{lines.length} рядків</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Скопійовано' : 'Копіювати'}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadSingleFile(file)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Файл</span>
          </button>
        </div>
      </div>

      {/* Summary bar */}
      <div className="px-4 py-2 text-xs text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
        {file.summary}
      </div>

      {/* Code Surface */}
      <div className="flex-1 overflow-auto bg-slate-50/40 dark:bg-slate-950/60 font-mono text-[12.5px] leading-6">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, i) => (
              <tr
                key={i}
                className="hover:bg-slate-100/80 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="w-12 select-none text-right pr-4 pl-3 py-0 text-[11px] text-slate-400 dark:text-slate-600 tabular-nums align-top">
                  {i + 1}
                </td>
                <td className="pr-4 py-0 whitespace-pre text-slate-800 dark:text-slate-200">
                  {renderHighlightedLine(line, file.language)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
