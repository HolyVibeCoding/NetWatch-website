import { ArrowRight, Code2, Download, ExternalLink, X } from 'lucide-react';
import React, { useState } from 'react';
import {
  allSolutionFiles,
  downloadSolutionZip,
  moduleRoadmap,
  nugetPackages,
  pipelineStages,
} from '../data/solutionCatalog';
import { useLocale } from '../i18n/LocaleContext';

interface ArchitectureViewProps {
  onOpenFile: (path: string) => void;
  onOpenPreview: () => void;
}

const NOTEBOOK_IMAGES: Array<{ src: string; caption: string }> = [];

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({
  onOpenFile,
  onOpenPreview,
}) => {
  const { t } = useLocale();
  const [selectedPipelineId, setSelectedPipelineId] = useState(pipelineStages[0].id);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption: string } | null>(null);
  const [isZipping, setIsZipping] = useState(false);

  const activePipeline =
    pipelineStages.find((p) => p.id === selectedPipelineId) ?? pipelineStages[0];

  const handleZip = async () => {
    setIsZipping(true);
    try {
      await downloadSolutionZip();
    } finally {
      setIsZipping(false);
    }
  };

  const csharpCount = allSolutionFiles.filter((f) => f.language === 'csharp').length;
  const xamlCount = allSolutionFiles.filter((f) => f.language === 'xaml').length;

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-12">
      {/* Hero / Project Brief */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {t.arch.eyebrow}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
              {t.arch.title}
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              {t.arch.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleZip}
              disabled={isZipping}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{isZipping ? t.nav.archiving : t.arch.downloadBtn}</span>
            </button>
            <button
              type="button"
              onClick={onOpenPreview}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.arch.openPreviewBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 4-column plain metric row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                {allSolutionFiles.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.arch.statFiles}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                {csharpCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.arch.statCs}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                {xamlCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.arch.statXaml}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">
                {moduleRoadmap.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{t.arch.statModules}</div>
            </div>
          </div>
        </div>

        {/* Original Handwritten Sketches Reference Card */}
        <div className="lg:col-span-5 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.arch.sketchesTitle}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.arch.sketchesHint}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
            {NOTEBOOK_IMAGES.map((img) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setLightboxImage(img)}
                className="group relative rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-left focus:outline-none"
              >
                <img
                  src={img.src}
                  alt={img.caption}
                  referrerPolicy="no-referrer"
                  className="w-full h-full min-h-[160px] max-h-[240px] object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-2.5">
                  <span className="text-[11px] leading-snug text-white line-clamp-2">
                    {img.caption}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Pipeline Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            {t.arch.pipelineTitle}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t.arch.pipelineHint}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {pipelineStages.map((step) => {
            const isActive = step.id === activePipeline.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setSelectedPipelineId(step.id)}
                className={`text-left p-4 rounded-lg border transition-colors ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 border-blue-600 dark:border-sky-500'
                    : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {step.title}
                </div>
                <div className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {step.component}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                  {step.summary}
                </p>
              </button>
            );
          })}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {activePipeline.title} — {activePipeline.component}
              </h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{activePipeline.summary}</p>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200 list-disc list-inside">
              {activePipeline.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Використані API / пакети
              </div>
              <div className="text-xs font-mono text-slate-700 dark:text-slate-300 space-y-1">
                {activePipeline.keyApis.map((api) => (
                  <div key={api}>{api}</div>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const fileMap: Record<string, string> = {
                  collector: 'src/NetWatch.Core/Services/NetworkCollectorService.cs',
                  enricher: 'src/NetWatch.Core/Services/FilterEnricherService.cs',
                  analyzer: 'src/NetWatch.Core/Services/ConnectionAnalyzer.cs',
                  storage: 'src/NetWatch.Core/Services/SqliteStorageService.cs',
                };
                onOpenFile(fileMap[activePipeline.id] ?? 'NetWatch.sln');
              }}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Відкрити реалізацію C#</span>
            </button>
          </div>
        </div>
      </section>

      {/* Modules Roadmap Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
            {t.arch.modulesTitle}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {t.arch.modulesHint}
          </span>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 w-12">№</th>
                <th className="py-2.5 px-4">Модуль</th>
                <th className="py-2.5 px-4">Етап / Стан</th>
                <th className="py-2.5 px-4">Windows API</th>
                <th className="py-2.5 px-4">Безпека та вимоги</th>
                <th className="py-2.5 px-4 text-right">Код</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {moduleRoadmap.map((mod) => (
                <tr
                  key={mod.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-xs text-slate-400 tabular-nums align-top">
                    {mod.index}
                  </td>
                  <td className="py-3 px-4 align-top min-w-[220px]">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">
                      {mod.name}
                    </div>
                    <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {mod.description}
                    </div>
                  </td>
                  <td className="py-3 px-4 align-top whitespace-nowrap text-xs">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{mod.stage}</div>
                    <div
                      className={`mt-0.5 ${
                        mod.stage === 'Stage 1'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {mod.status}
                    </div>
                  </td>
                  <td className="py-3 px-4 align-top font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                    {mod.windowsApis.join(', ')}
                  </td>
                  <td className="py-3 px-4 align-top text-xs text-slate-600 dark:text-slate-400 max-w-[260px]">
                    {mod.risks.join('; ')}
                  </td>
                  <td className="py-3 px-4 align-top text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenFile(mod.entryFile)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-sky-400 hover:underline whitespace-nowrap"
                    >
                      <span>Відкрити</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* NuGet + Safety Guidelines Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.arch.nugetTitle}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-4 font-medium">Пакет</th>
                  <th className="py-2 px-4 font-medium">Версія</th>
                  <th className="py-2 px-4 font-medium">Проєкт</th>
                  <th className="py-2 px-4 font-medium">Призначення</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {nugetPackages.map((pkg) => (
                  <tr key={pkg.name}>
                    <td className="py-2.5 px-4 font-mono font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {pkg.name}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {pkg.version}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {pkg.project}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">{pkg.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.arch.safetyTitle}
            </h2>
            <ul className="space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Ізоляція try/catch:</strong> кожен доступ до <span className="font-mono">Process</span>, файлової системи, <span className="font-mono">RegistryKey</span> і P/Invoke повертає <span className="font-mono">SafeResult&lt;T&gt;</span> без падіння UI.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Підтвердження небезпечних дій:</strong> <span className="font-mono">ConfirmationDialogService</span> блокує Kill процесу, видалення файлів та редагування реєстру до явної згоди користувача.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-100">Захист ядра Windows:</strong> завершення PID 0 і PID 4 заблоковано на рівні <span className="font-mono">SystemSafetyService</span>.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-slate-100">UAC маніфест:</strong> запуск з <span className="font-mono">asInvoker</span> за замовчуванням; підказка в <span className="font-mono">app.manifest</span> для переходу на <span className="font-mono">requireAdministrator</span>.
              </li>
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">{t.arch.readmeHint}</span>
            <button
              type="button"
              onClick={() => onOpenFile('README.md')}
              className="font-medium text-blue-600 dark:text-sky-400 hover:underline"
            >
              README.md
            </button>
          </div>
        </div>
      </section>

      {/* Lightbox for Handwritten Sketches */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {lightboxImage.caption}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                aria-label="Закрити"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[80vh] overflow-auto bg-slate-950 flex justify-center">
              <img
                src={lightboxImage.src}
                alt={lightboxImage.caption}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[78vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
