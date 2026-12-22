import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { SafeImage } from '../components/SafeImage';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';

export function About() {
  useSEO({
    title: 'About Me',
    description:
      'Learn about Jeevan Bhatt — his background in software development, design, education, and founder journey at Novica Labs.',
  });

  const { profile, experience, education, skills, projects } = usePortfolio();

  const paragraphs = profile.bio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const detailCards = [
    { label: 'Professional Interests', text: profile.professionalInterests },
    { label: 'Technical Background', text: profile.technicalBackground },
    { label: 'Creative Interests', text: profile.creativeInterests },
    { label: 'Current Focus', text: profile.currentFocus },
  ].filter((c) => c.text);

  return (
    <div className="bg-canvas py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Introduction Split */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-hairline bg-card">
              <SafeImage
                src={profile.photoUrl}
                alt={`Portrait of ${profile.name}`}
                fallbackTitle={profile.name}
                loading="eager"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <SectionTitle
              as="h1"
              eyebrow="About Me"
              title={profile.name}
            />
            <p className="mt-3 max-w-[54ch] font-display text-lg font-medium tracking-[-0.01em] text-ink/85">
              {profile.tagline}
            </p>

            <div className="mt-7 max-w-[60ch] space-y-4 text-[15px] leading-[1.8] text-muted sm:text-base">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                to="/contact"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FFC928] px-6 py-2.5 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#f0b917]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Get in Touch
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Disciplines & Focus Grid */}
        <section className="mt-20 border-t border-hairline pt-16">
          <SectionTitle
            eyebrow="Background"
            title="Interests &amp; Focus Areas"
          />
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {detailCards.map((card, i) => (
              <div
                key={card.label}
                className="rounded-2xl border border-hairline bg-card p-7"
              >
                <p className="text-xs font-medium text-accent-brand tabular-nums">
                  {String(i + 1).padStart(2, '0')}. {card.label}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[15px]">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Personal Journey */}
        {profile.personalJourney && (
          <section className="mt-16 rounded-2xl border border-hairline bg-surface p-8 lg:p-10">
            <h2 className="font-display text-2xl font-bold text-ink">Personal Journey</h2>
            <p className="mt-4 max-w-4xl text-base leading-relaxed text-muted">
              {profile.personalJourney}
            </p>
          </section>
        )}

        {/* Dedicated Background Overview Section */}
        <section id="resume" className="mt-20 border-t border-hairline pt-16">
          <SectionTitle
            eyebrow="Overview"
            title="Background Summary"
            description="A concise overview of my education, experience, selected projects, skills, and contact details."
          />

          <div className="mt-10 rounded-2xl border border-hairline bg-card p-7 sm:p-10">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-8">
                <div>
                  <h3 className="font-display text-base font-bold text-ink">Experience</h3>
                  <div className="mt-4 space-y-4 border-t border-hairline pt-4">
                    {experience.map((exp) => (
                      <div key={exp.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-ink">
                            {exp.role} — {exp.organization}
                          </p>
                          {exp.period && !exp.period.toLowerCase().includes('add ') && (
                            <span className="text-xs text-muted">{exp.period}</span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-muted">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-ink">Education</h3>
                  <div className="mt-4 space-y-4 border-t border-hairline pt-4">
                    {education.map((edu) => (
                      <div key={edu.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="font-display text-sm font-semibold text-ink">
                            {edu.degree}
                          </p>
                          {edu.period && !edu.period.toLowerCase().includes('add ') && (
                            <span className="text-xs text-muted">{edu.period}</span>
                          )}
                        </div>
                        <p className="text-sm text-muted">{edu.institution}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-ink">Selected Projects</h3>
                  <div className="mt-4 space-y-2 border-t border-hairline pt-4 text-sm text-muted">
                    {projects.slice(0, 6).map((p) => (
                      <p key={p.id}>
                        <Link
                          to={`/projects/${p.slug}`}
                          className="font-medium text-ink hover:text-accent-brand"
                        >
                          {p.title}
                        </Link>
                        <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                        <span>{p.category}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-8 lg:col-span-4 lg:border-l lg:border-hairline lg:pl-8">
                <div>
                  <h3 className="font-display text-base font-bold text-ink">Contact Details</h3>
                  <dl className="mt-4 space-y-2 border-t border-hairline pt-4 text-sm">
                    {profile.email && (
                      <div>
                        <dt className="text-xs text-muted">Email</dt>
                        <dd className="text-ink">{profile.email}</dd>
                      </div>
                    )}
                    {profile.phone && (
                      <div>
                        <dt className="text-xs text-muted">Phone</dt>
                        <dd className="text-ink">{profile.phone}</dd>
                      </div>
                    )}
                    {profile.location && (
                      <div>
                        <dt className="text-xs text-muted">Location</dt>
                        <dd className="text-ink">{profile.location}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-ink">Core Skills</h3>
                  <p className="mt-4 border-t border-hairline pt-4 text-sm leading-relaxed text-muted">
                    {skills.slice(0, 18).map((s) => s.name).join(' · ')}
                  </p>
                </div>

                {profile.languages && profile.languages.length > 0 && (
                  <div>
                    <h3 className="font-display text-base font-bold text-ink">Languages</h3>
                    <p className="mt-4 border-t border-hairline pt-4 text-sm text-muted">
                      {profile.languages.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
