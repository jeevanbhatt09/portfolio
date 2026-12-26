import { motion } from 'framer-motion';
import { Briefcase, GraduationCap } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { PageTransition, EDITORIAL_EASE, SAFE_VIEWPORT } from '../components/PageTransition';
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
    <PageTransition className="bg-canvas py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Timeline"
          title="Experience &amp; Education"
          description="Roles, initiatives, independent software and design projects, and academic foundations."
        />

        <div className="mt-12 grid grid-cols-1 gap-12 sm:mt-16 lg:grid-cols-12 lg:gap-16">
          {/* Experience Column */}
          <section className="lg:col-span-7">
            <div className="mb-7 flex items-center gap-3 sm:mb-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-surface text-ink">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-ink">Experience</h2>
            </div>

            <div className="relative space-y-6 pl-6 sm:space-y-8 sm:pl-7">
              <motion.span
                aria-hidden="true"
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={SAFE_VIEWPORT}
                transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
                className="absolute bottom-2 left-0 top-2 w-px origin-top bg-hairline"
              />
              {experience.map((item, idx) => {
                const isPlaceholderPeriod = item.period?.toLowerCase().includes('add ');
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SAFE_VIEWPORT}
                    transition={{ duration: 0.46, delay: Math.min(idx * 0.06, 0.24), ease: EDITORIAL_EASE }}
                    className="relative rounded-[22px] border border-hairline bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/50 sm:rounded-[24px] sm:p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[30px] top-6 h-3 w-3 rounded-full border-2 border-ink bg-canvas sm:-left-[34px] sm:top-7"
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

                    <h3 className="mt-2 font-display text-lg font-bold text-ink sm:text-xl">{item.role}</h3>

                    <p className="mt-2.5 text-sm font-light leading-relaxed text-muted sm:mt-3">{item.description}</p>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-sm text-ink/85">
                        {item.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink/70" aria-hidden="true" />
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
            <div className="mb-7 flex items-center gap-3 sm:mb-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-surface text-ink">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-bold text-ink">Education</h2>
            </div>

            <div className="relative space-y-6 pl-6 sm:space-y-8 sm:pl-7">
              <motion.span
                aria-hidden="true"
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={SAFE_VIEWPORT}
                transition={{ duration: 0.8, delay: 0.1, ease: EDITORIAL_EASE }}
                className="absolute bottom-2 left-0 top-2 w-px origin-top bg-hairline"
              />
              {education.map((item, idx) => {
                const isPlaceholderPeriod = item.period?.toLowerCase().includes('add ');
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SAFE_VIEWPORT}
                    transition={{ duration: 0.46, delay: Math.min(idx * 0.06, 0.24), ease: EDITORIAL_EASE }}
                    className="relative rounded-[22px] border border-hairline bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/50 sm:rounded-[24px] sm:p-6"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[30px] top-6 h-3 w-3 rounded-full border-2 border-ink bg-canvas sm:-left-[34px] sm:top-7"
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

                    <h3 className="mt-2 font-display text-lg font-bold text-ink sm:text-xl">{item.degree}</h3>

                    {item.period && !isPlaceholderPeriod && (
                      <p className="mt-1 text-xs text-muted tabular-nums">
                        {item.period}
                      </p>
                    )}

                    {item.description && (
                      <p className="mt-2.5 text-sm font-light leading-relaxed text-muted sm:mt-3">{item.description}</p>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
