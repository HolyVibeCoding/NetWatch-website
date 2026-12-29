import { Minus } from 'lucide-react';
import { PromoDictionary } from '../../i18n/promoTranslations';
import { useScrollReveal } from './useScrollReveal';

interface ComparisonSectionProps {
  t: PromoDictionary;
}

function AnimatedCheck({ visible, delayMs }: { visible: boolean; delayMs: number }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 shrink-0 text-[#10b981]"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 10.5L8.2 14.5L16 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={visible ? 'nw-check-draw' : ''}
        style={{ animationDelay: `${delayMs}ms` }}
      />
    </svg>
  );
}

export function ComparisonSection({ t }: ComparisonSectionProps) {
  const { ref, visible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="comparison"
      ref={ref}
      className={`nw-reveal py-16 sm:py-24 ${visible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="font-mono text-xs text-[#00f0ff] mb-3">{t.comparison.kicker}</p>
          <h2
            className="font-display font-bold tracking-tight text-white leading-tight"
            style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.65rem)', textWrap: 'balance' }}
          >
            {t.comparison.heading}
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300/90">
            {t.comparison.subheading}
          </p>
        </div>

        {/* Quantified Proof Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {t.comparison.highlightStats.map((stat) => (
            <div
              key={stat.label}
              className="nw-glass rounded-xl p-5"
            >
              <div className="font-display text-2xl sm:text-3xl font-bold text-white tabular-nums tracking-tight">
                {stat.value}
              </div>
              <div className="mt-1.5 text-xs sm:text-sm text-slate-400">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Comparison Table */}
        <div className="nw-glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[640px]">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0a111d] font-mono text-xs">
                  <th className="px-5 py-4 font-medium text-slate-400 w-[44%]">
                    {t.comparison.colFeature}
                  </th>
                  <th className="px-5 py-4 font-semibold text-[#00f0ff] w-[30%]">
                    {t.comparison.colNetwatch}
                  </th>
                  <th className="px-5 py-4 font-medium text-slate-400 w-[26%]">
                    {t.comparison.colTaskmgr}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {t.comparison.rows.map((row, idx) => (
                  <tr
                    key={row.feature}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-5 py-4 font-medium text-slate-100">
                      {row.feature}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5 text-slate-100">
                        <AnimatedCheck visible={visible} delayMs={idx * 65} />
                        <span>{row.netwatch}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5 text-slate-400">
                        {row.taskmgrOk ? (
                          <AnimatedCheck visible={visible} delayMs={idx * 65 + 100} />
                        ) : (
                          <Minus className="h-4 w-4 text-slate-600 shrink-0" aria-hidden="true" />
                        )}
                        <span>{row.taskmgr}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
