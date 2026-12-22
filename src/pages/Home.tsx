import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import { Hero } from '../components/Hero';
import { SectionTitle } from '../components/SectionTitle';
import { ProjectCard } from '../components/ProjectCard';
import { IconByName } from '../components/IconByName';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';

export function Home() {
  useSEO();
  const { profile, settings, projects, skills, services, experience, education, articles } = usePortfolio();

  const publishedArticles = articles.filter((a) => a.published).slice(0, 2);

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 6);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 6);

  const skillCategories = ['Development', 'Design', 'Video and Content', 'Professional'] as const;

  const shortAbout =
    profile.bio.split('\n\n')[0]?.trim() ||
    profile.summary;

  return (
    <div className="bg-canvas">
      <Hero />

      {/* 01 · About — Minimalist Centered Editorial Section */}
      <section className="border-b border-hairline bg-surface py-24 lg:py-36">
        <div className="mx-auto max-w-3xl px-6 text-center lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent-brand">
              <span aria-hidden="true" className="h-px w-6 bg-hairline" />
              <span className="font-display text-muted tabular-nums">01</span>
              <span aria-hidden="true" className="text-muted/40">/</span>
              <span>About</span>
              <span aria-hidden="true" className="h-px w-6 bg-hairline" />
            </div>

            <h2 className="mt-6 font-display text-[clamp(2.75rem,6.4vw,4.75rem)] font-bold leading-[1.0] tracking-[-0.038em] text-ink">
              Who I Am
            </h2>

            <div aria-hidden="true" className="mx-auto mt-6 h-[2px] w-10 rounded-full bg-[#FFC928]" />

            <p className="mx-auto mt-8 max-w-[54ch] text-base font-normal leading-[1.8] tracking-[0.005em] text-muted sm:text-[1.125rem] [text-wrap:balance]">
              {shortAbout}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <dl className="mx-auto mt-12 grid max-w-xl grid-cols-1 gap-6 border-y border-hairline py-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-hairline">
              <div className="sm:px-5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Base
                </dt>
                <dd className="mt-1.5 font-display text-[0.95rem] font-semibold tracking-[-0.01em] text-ink">
                  {profile.location || 'Nepal'}
                </dd>
              </div>
              <div className="sm:px-5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Languages
                </dt>
                <dd className="mt-1.5 font-display text-[0.95rem] font-semibold tracking-[-0.01em] text-ink">
                  {profile.languages && profile.languages.length > 0
                    ? profile.languages.join(' · ')
                    : 'English · Nepali'}
                </dd>
              </div>
              <div className="sm:px-5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
                  Venture
                </dt>
                <dd className="mt-1.5 font-display text-[0.95rem] font-semibold tracking-[-0.01em] text-ink">
                  Novica Labs
                </dd>
              </div>
            </dl>

            <div className="mt-10">
              <Link
                to="/about"
                className="group inline-flex items-center gap-2 text-sm font-medium tracking-[0.01em] text-accent-brand transition-opacity hover:opacity-80"
              >
                <span className="border-b border-transparent pb-0.5 transition-colors group-hover:border-[#FFC928]">
                  More about me
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 02 · Projects — Equal-Sized Compact Cards */}
      <section className="border-b border-hairline bg-canvas py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <SectionTitle index="02" eyebrow="Work" title="Selected Projects" />
            <Link
              to="/projects"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-accent-brand"
            >
              All projects
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayProjects.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 03 · Capabilities */}
      <section className="border-b border-hairline bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <SectionTitle index="03" eyebrow="Skills" title="Capabilities" />
            <Link
              to="/skills"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-accent-brand"
            >
              Proficiency chart
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {skillCategories.map((category) => {
              const items = skills.filter((s) => s.category === category);
              const leadIcon = items[0]?.icon || 'Code2';
              const avgLevel =
                items.length > 0
                  ? Math.round(
                      items.reduce(
                        (sum, item) =>
                          sum + (typeof item.proficiencyLevel === 'number' ? item.proficiencyLevel : 78),
                        0,
                      ) / items.length,
                    )
                  : 0;
              return (
                <Link
                  key={category}
                  to="/skills"
                  className="group flex flex-col justify-between rounded-2xl border border-hairline bg-card p-6 transition-colors hover:border-[#FFC928]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-accent-brand">
                        <IconByName name={leadIcon} className="h-4 w-4" />
                      </div>
                      {avgLevel > 0 && (
                        <span className="font-display text-lg font-bold text-ink tabular-nums">
                          {avgLevel}%
                        </span>
                      )}
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold tracking-[-0.015em] text-ink transition-colors group-hover:text-accent-brand">
                      {category}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {items.slice(0, 4).map((i) => i.name).join(' · ')}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 · Services (Minimal Hairline List) */}
      <section className="border-b border-hairline bg-canvas py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <SectionTitle index="04" eyebrow="Services" title="What I Do" />
            <Link
              to="/services"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-accent-brand"
            >
              All services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 divide-y divide-hairline border-y border-hairline">
            {services.slice(0, 4).map((service, idx) => (
              <Link
                key={service.id}
                to={`/contact?subject=${encodeURIComponent(`Inquiry: ${service.title}`)}`}
                className="group grid grid-cols-1 items-baseline gap-3 py-6 transition-colors hover:bg-surface/60 md:grid-cols-12 md:px-3"
              >
                <span className="font-display text-xs font-semibold text-muted tabular-nums md:col-span-1">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-ink transition-colors group-hover:text-accent-brand md:col-span-4">
                  {service.title}
                </h3>
                <p className="line-clamp-1 text-sm text-muted md:col-span-6">
                  {service.description}
                </p>
                <span className="hidden justify-end text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent-brand md:col-span-1 md:flex">
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · Experience & Education (Clean Minimal Ledger) */}
      <section className="border-b border-hairline bg-surface py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <SectionTitle index="05" eyebrow="Background" title="Experience &amp; Education" />
            <Link
              to="/experience"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-accent-brand"
            >
              Full timeline
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent-brand">
                Experience
              </h3>
              <div className="divide-y divide-hairline border-y border-hairline">
                {experience.slice(0, 3).map((exp) => (
                  <div key={exp.id} className="flex items-baseline justify-between gap-4 py-5">
                    <div className="min-w-0">
                      <h4 className="font-display text-lg font-bold tracking-[-0.015em] text-ink">
                        {exp.role}
                      </h4>
                      <p className="mt-0.5 text-sm text-muted">{exp.organization}</p>
                    </div>
                    {exp.period && !exp.period.toLowerCase().includes('add ') && (
                      <span className="shrink-0 text-xs font-medium text-muted tabular-nums">
                        {exp.period}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent-brand">
                Education
              </h3>
              <div className="divide-y divide-hairline border-y border-hairline">
                {education.slice(0, 3).map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-4 py-5">
                    <div className="min-w-0">
                      <h4 className="font-display text-lg font-bold tracking-[-0.015em] text-ink">
                        {edu.degree}
                      </h4>
                      <p className="mt-0.5 text-sm text-muted">{edu.institution}</p>
                    </div>
                    {edu.period && !edu.period.toLowerCase().includes('add ') && (
                      <span className="shrink-0 text-xs font-medium text-muted tabular-nums">
                        {edu.period}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 · Writing */}
      {publishedArticles.length > 0 && (
        <section className="border-b border-hairline bg-canvas py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <SectionTitle index="06" eyebrow="Writing" title="Articles" />
              <Link
                to="/blog"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-ink transition-colors hover:text-accent-brand"
              >
                All articles
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
              {publishedArticles.map((article) => (
                <Link
                  key={article.id}
                  to={`/blog/${article.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-hairline bg-card p-7 transition-colors hover:border-[#FFC928]"
                >
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                      <span className="text-accent-brand">{article.category}</span>
                      <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                      <span className="tabular-nums">{article.readTimeMinutes || 1} min</span>
                    </p>
                    <h3 className="mt-3 font-display text-xl font-bold leading-[1.25] tracking-[-0.02em] text-ink transition-colors group-hover:text-accent-brand sm:text-2xl">
                      {article.title}
                    </h3>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition-colors group-hover:text-accent-brand">
                    Read
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Minimal Contact CTA (Editable in Settings) */}
      <section className="bg-surface py-24 lg:py-28">
        <div className="mx-auto max-w-3xl px-6 text-center lg:px-8">
          <h2 className="font-display text-[clamp(2.35rem,5.4vw,4.25rem)] font-bold leading-[1.02] tracking-[-0.035em] text-ink">
            {settings.contactCtaHeading || 'Let’s work together.'}
          </h2>
          <p className="mx-auto mt-4 max-w-[46ch] text-base leading-relaxed text-muted">
            {settings.contactCtaText || 'Open for projects, roles, and collaborations.'}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-5">
            <Link
              to="/contact"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#FFC928] px-7 py-3 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#f0b917]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Get in Touch
            </Link>
            <Link
              to="/achievements"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
            >
              Achievements
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
