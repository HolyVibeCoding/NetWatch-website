import { Activity, ChevronDown, Cpu, HardDriveDownload, Wrench } from 'lucide-react';
import { useState } from 'react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import { ModuleId } from '../../utils/promoLogic';
import { useScrollReveal } from './useScrollReveal';

interface ModulesBentoSectionProps {
  t: PromoDictionary;
}

const MODULE_META: Record<
  ModuleId,
  { icon: typeof Activity; span: string; accent: string }
> = {
  monitoring: {
    icon: Activity,
    span: 'lg:col-span-7',
    accent: '#00f0ff',
  },
  system: {
    icon: Cpu,
    span: 'lg:col-span-5',
    accent: '#10b981',
  },
  recovery: {
    icon: HardDriveDownload,
    span: 'lg:col-span-5',
    accent: '#ffb020',
  },
  tools: {
    icon: Wrench,
    span: 'lg:col-span-7',
    accent: '#38bdf8',
  },
};

export function ModulesBentoSection({ t }: ModulesBentoSectionProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [expandedId, setExpandedId] = useState<ModuleId | null>('monitoring');

  const toggleModule = (id: ModuleId) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="modules"
      ref={ref}
      className={`nw-reveal py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="font-mono text-xs text-[#00f0ff] mb-3">{t.modules.kicker}</p>
          <h2
            className="font-display font-bold tracking-tight text-white leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', textWrap: 'balance' }}
          >
            {t.modules.heading}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300/90">
            {t.modules.subheading}
          </p>
        </div>

        {/* Asymmetric 12-col Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
          {t.modules.items.map((item) => {
            const meta = MODULE_META[item.id];
            const Icon = meta.icon;
            const isExpanded = expandedId === item.id;

            return (
              <div
                key={item.id}
                className={`${meta.span} nw-glass rounded-2xl transition-colors duration-200 ${
                  isExpanded
                    ? 'border-white/[0.18] bg-[#0b1220]/95'
                    : 'hover:border-white/[0.14]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleModule(item.id)}
                  aria-expanded={isExpanded}
                  aria-controls={`module-panel-${item.id}`}
                  className="w-full text-left p-6 sm:p-7 flex flex-col gap-5 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.03] shrink-0"
                        style={{ color: meta.accent }}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-mono text-xs text-slate-400">
                          {item.index} · {item.kicker}
                        </div>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight mt-0.5">
                          {item.title}
                        </h3>
                      </div>
                    </div>

                    <ChevronDown
                      className={`h-5 w-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-[#00f0ff]' : ''
                      }`}
                    />
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300/90">
                    {item.summary}
                  </p>

                  <div className="flex items-center justify-between gap-3 pt-1 font-mono text-xs">
                    <span style={{ color: meta.accent }}>{item.accentLabel}</span>
                    <span className="text-slate-300">
                      {isExpanded ? t.modules.collapseCta : t.modules.inspectCta}
                    </span>
                  </div>
                </button>

                {/* Expandable detail panel */}
                {isExpanded && (
                  <div
                    id={`module-panel-${item.id}`}
                    className="border-t border-white/[0.08] px-6 pb-6 pt-5 sm:px-7 sm:pb-7 bg-[#060a12]/65 rounded-b-2xl"
                  >
                    <h4 className="font-display text-base font-semibold text-white">
                      {item.detailHeading}
                    </h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                      {item.detailIntro}
                    </p>

                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                      {item.features.map((feat) => (
                        <div key={feat.name} className="border-t border-white/[0.06] pt-3">
                          <div className="text-sm font-semibold text-slate-100">
                            {feat.name}
                          </div>
                          <div className="mt-1 text-xs leading-relaxed text-slate-400">
                            {feat.desc}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 pt-3 border-t border-white/[0.06] font-mono text-[11px] text-slate-400">
                      {item.commandHint}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
