import { ChevronDown } from 'lucide-react';
import { V4Dictionary } from '../../i18n/v4Translations';
import { INSPECTOR_IDS } from '../../utils/luxuryMotion';

interface SeoSpecsFaqSectionProps {
  t: V4Dictionary;
}

export function SeoSpecsFaqSection({ t }: SeoSpecsFaqSectionProps) {
  return (
    <section
      id="faq"
      aria-labelledby="seo-specs-heading"
      className="relative bg-[#000000] text-[#FFFFFF] border-t border-[#1F1F1F] py-20 sm:py-28 px-3.5 sm:px-8"
    >
      <div className="mx-auto max-w-[1360px] space-y-16 sm:space-y-20">
        {/* Heading */}
        <div className="border-b border-[#1A1A1A] pb-6">
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#A3A3A3]">
            {t.seo.kicker}
          </p>
          <h2
            id="seo-specs-heading"
            className="mt-2 font-display font-extrabold tracking-[-0.03em] text-[#FFFFFF] leading-none"
            style={{ fontSize: 'clamp(1.65rem, 4vw, 3.2rem)' }}
          >
            {t.seo.title}
          </h2>
        </div>

        {/* Single DOM source of all 8 core module descriptions */}
        <div>
          <h3 className="font-mono text-[11px] tracking-[0.2em] text-[#A3A3A3] mb-6">
            {t.seo.modulesTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {INSPECTOR_IDS.map((id) => {
              const item = t.inspector.items[id];
              return (
                <article
                  key={id}
                  className="border border-[#262626] bg-[#050505] p-5 flex flex-col gap-2.5"
                >
                  <div className="font-mono text-[10px] tracking-[0.16em] text-[#A3A3A3]">
                    {item.code}
                  </div>
                  <h4 className="font-display text-base font-bold tracking-[-0.01em] text-[#FFFFFF]">
                    {item.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-[#D4D4D4]">
                    {item.howItWorks}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Build Comparison Matrix (Compact / Setup / WinRE) */}
        <div className="border-t border-[#1A1A1A] pt-12">
          <h3 className="font-mono text-[11px] tracking-[0.2em] text-[#A3A3A3] mb-6">
            {t.seo.buildsTitle}
          </h3>
          <div className="overflow-x-auto border border-[#262626]">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#262626] bg-[#0A0A0A] font-mono text-[10px] tracking-[0.16em] text-[#A3A3A3]">
                  <th className="py-3.5 px-4 font-normal">{t.seo.buildsColumns.build}</th>
                  <th className="py-3.5 px-4 font-normal">{t.seo.buildsColumns.size}</th>
                  <th className="py-3.5 px-4 font-normal">{t.seo.buildsColumns.mode}</th>
                  <th className="py-3.5 px-4 font-normal">{t.seo.buildsColumns.bestFor}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1A] text-xs sm:text-sm">
                {t.seo.buildsRows.map((row) => (
                  <tr key={row.id} className="bg-[#050505]">
                    <td className="py-4 px-4 font-display font-bold text-[#FFFFFF] whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#E5E5E5] tabular-nums whitespace-nowrap">
                      {row.size}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-[#D4D4D4] whitespace-nowrap">
                      {row.mode}
                    </td>
                    <td className="py-4 px-4 text-[#D4D4D4] leading-relaxed">
                      {row.bestFor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4-Step Incident Response Checklist */}
        <div className="border-t border-[#1A1A1A] pt-12">
          <h3 className="font-mono text-[11px] tracking-[0.2em] text-[#A3A3A3] mb-6">
            {t.seo.guideTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {t.seo.guideSteps.map((item) => (
              <div
                key={item.step}
                className="border border-[#262626] bg-[#050505] p-5 flex flex-col gap-2.5"
              >
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#A3A3A3] tabular-nums">
                  {item.step}
                </span>
                <h4 className="font-display text-base font-bold tracking-[-0.01em] text-[#FFFFFF]">
                  {item.title}
                </h4>
                <p className="text-xs leading-relaxed text-[#D4D4D4]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* System Requirements */}
        <div className="border-t border-[#1A1A1A] pt-12">
          <h3 className="font-mono text-[11px] tracking-[0.2em] text-[#A3A3A3] mb-5">
            {t.seo.requirementsTitle}
          </h3>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[#E5E5E5]">
            {t.seo.requirements.map((req) => (
              <li
                key={req}
                className="flex items-start gap-2.5 border border-[#262626] bg-[#050505] p-4"
              >
                <span className="font-mono text-[#FFFFFF] shrink-0" aria-hidden="true">+</span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Native HTML <details> FAQ Accordion */}
        <div className="border-t border-[#1A1A1A] pt-12">
          <h3 className="font-mono text-[11px] tracking-[0.2em] text-[#A3A3A3] mb-6">
            {t.seo.faqTitle}
          </h3>
          <div className="divide-y divide-[#1A1A1A] border-y border-[#1A1A1A]">
            {t.seo.faqItems.map((item) => (
              <details key={item.question} className="group py-4 sm:py-5">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-display text-base sm:text-lg font-semibold text-[#FFFFFF] select-none">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[#A3A3A3] transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#D4D4D4]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
