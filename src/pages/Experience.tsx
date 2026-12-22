import { motion } from 'framer-motion';
import { Briefcase, GraduationCap } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';

export function Experience() {
  useSEO({
    title: 'Experience & Education',
    description:
      'Timeline of Jeevan Bhatt’s leadership at Novica Labs, teaching work, software projects, design work, and academic background.',
  });

  const { experience, education } = usePortfolio();

  return (
    <div className="bg-canvas py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Timeline"
          title="Experience &amp; Education"
          description="Roles, initiatives, independent software and design projects, and academic foundations."
        />

        <div className="mt-16 grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Experience Column */}
          <section className="lg:col-span-7">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-accent-brand">
                <Briefcase className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-ink">Experience</h2>
            </div>

            <div className="relative space-y-8 border-l border-hairline pl-7">
              {experience.map((item, idx) => {
                const isPlaceholderPeriod = item.period?.toLowerCase().includes('add ');
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2) }}
                    className="relative rounded-2xl border border-hairline bg-card p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[34px] top-7 h-3 w-3 rounded-full border-2 border-[#FFC928] bg-canvas"
                    />

                    <p className="text-xs font-medium text-muted">
                      <span className="text-accent-brand">{item.organization}</span>
                      {item.location && (
                        <>
                          <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                          <span>{item.location}</span>
                        </>
                      )}
                      {item.period && !isPlaceholderPeriod && (
                        <>
                          <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.period}</span>
                        </>
                      )}
                    </p>

                    <h3 className="mt-2 font-display text-xl font-bold text-ink">{item.role}</h3>

                    <p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-sm text-ink/85">
                        {item.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#FFC928]" aria-hidden="true" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </section>

          {/* Education Column */}
          <section className="lg:col-span-5">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-accent-brand">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-ink">Education</h2>
            </div>

            <div className="relative space-y-8 border-l border-hairline pl-7">
              {education.map((item, idx) => {
                const isPlaceholderPeriod = item.period?.toLowerCase().includes('add ');
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2) }}
                    className="relative rounded-2xl border border-hairline bg-card p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[34px] top-7 h-3 w-3 rounded-full border-2 border-[#FFC928] bg-canvas"
                    />

                    <p className="text-xs font-medium text-muted">
                      <span className="text-accent-brand">{item.institution}</span>
                      {item.location && (
                        <>
                          <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                          <span>{item.location}</span>
                        </>
                      )}
                    </p>

                    <h3 className="mt-2 font-display text-xl font-bold text-ink">{item.degree}</h3>

                    {item.period && !isPlaceholderPeriod && (
                      <p className="mt-1 text-xs text-muted tabular-nums">
                        {item.period}
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
