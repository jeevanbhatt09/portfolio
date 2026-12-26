import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Hero } from '../components/Hero';
import { FloatingIDCard } from '../components/FloatingIDCard';
import { KineticReelShowcase } from '../components/KineticReelShowcase';
import { ScrollRevealText } from '../components/ScrollRevealText';
import { ProjectStack } from '../components/ProjectStack';
import { SectionTitle } from '../components/SectionTitle';
import { IconByName } from '../components/IconByName';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';
import { getDisplaySkills } from '../utils/skillDisplay';
import { EDITORIAL_EASE, SAFE_VIEWPORT } from '../components/PageTransition';

const ABOUT_DECOR = {
  topLeft: '/src/assets/images/decor_lunar_sphere_1798219053592.jpg',
  bottomLeft: '/src/assets/images/decor_geo_blocks_1798219055434.jpg',
  topRight: '/src/assets/images/decor_torus_sculpture_1798219056735.jpg',
  bottomRight: '/src/assets/images/decor_poly_cluster_1798219056851.jpg',
};

const EASE_OUT = EDITORIAL_EASE;

export function Home() {
  useSEO();
  const { profile, settings, projects, skills, services, experience, education, articles } =
    usePortfolio();

  const displaySkills = getDisplaySkills(skills);

  const publishedArticles = articles.filter((a) => a.published).slice(0, 2);
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 5);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 5);

  const skillCategories = ['Development', 'Design', 'Video and Content', 'Professional'] as const;

  const aboutParagraph =
    profile.bio.split('\n\n')[0]?.trim() ||
    profile.summary ||
    'I combine software development, design, and education to build thoughtful digital experiences.';

  return (
    <div className="relative overflow-x-clip bg-canvas">
      {/* 1. Dramatic Full-Viewport Hero with Magnetic Portrait */}
      <Hero />

      {/* Hanging Swirl & Infinite Elastic Stretch ID Card (Home Page Only — stretches to any corner on mobile & desktop) */}
      <FloatingIDCard />

      {/* 2. Kinetic Discipline Ribbon, Live Portfolio Ledger & Interactive Craft Pillars */}
      <KineticReelShowcase
        projects={projects}
        skills={displaySkills}
        services={services}
        articles={articles}
      />

      {/* 3. About Section — Centered Metallic Headline, Scroll-Reveal Copy & 3D Corner Accents */}
      <section
        id="about"
        className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden bg-canvas px-4 py-20 sm:min-h-[92vh] sm:px-8 sm:py-32 lg:px-10"
      >
        {/* Blended Studio 3D Corner Sculptures (Animated on Mobile & Desktop) */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          animate={{ y: [0, -8, 0] }}
          viewport={SAFE_VIEWPORT}
          transition={{
            opacity: { duration: 0.75, delay: 0.06, ease: EASE_OUT },
            x: { duration: 0.75, delay: 0.06, ease: EASE_OUT },
            y: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="decor-blend pointer-events-none absolute -left-3 top-[4%] z-0 w-[84px] opacity-80 sm:left-[2%] sm:top-[5%] sm:w-[155px] sm:opacity-100 md:left-[4%] md:w-[205px]"
        >
          <img src={ABOUT_DECOR.topLeft} alt="" loading="lazy" className="h-auto w-full object-contain" />
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          animate={{ y: [0, 8, 0] }}
          viewport={SAFE_VIEWPORT}
          transition={{
            opacity: { duration: 0.75, delay: 0.16, ease: EASE_OUT },
            x: { duration: 0.75, delay: 0.16, ease: EASE_OUT },
            y: { duration: 8, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="decor-blend pointer-events-none absolute bottom-[4%] -left-2 z-0 w-[82px] opacity-75 sm:bottom-[6%] sm:left-[5%] sm:w-[140px] sm:opacity-100 md:left-[8%] md:w-[180px]"
        >
          <img src={ABOUT_DECOR.bottomLeft} alt="" loading="lazy" className="h-auto w-full object-contain" />
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          animate={{ y: [0, -10, 0] }}
          viewport={SAFE_VIEWPORT}
          transition={{
            opacity: { duration: 0.75, delay: 0.1, ease: EASE_OUT },
            x: { duration: 0.75, delay: 0.1, ease: EASE_OUT },
            y: { duration: 7.5, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="decor-blend pointer-events-none absolute -right-3 top-[4%] z-0 w-[86px] opacity-80 sm:right-[2%] sm:top-[5%] sm:w-[155px] sm:opacity-100 md:right-[4%] md:w-[205px]"
        >
          <img src={ABOUT_DECOR.topRight} alt="" loading="lazy" className="h-auto w-full object-contain" />
        </motion.div>

        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          animate={{ y: [0, 9, 0] }}
          viewport={SAFE_VIEWPORT}
          transition={{
            opacity: { duration: 0.75, delay: 0.2, ease: EASE_OUT },
            x: { duration: 0.75, delay: 0.2, ease: EASE_OUT },
            y: { duration: 8.5, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="decor-blend pointer-events-none absolute bottom-[4%] -right-2 z-0 w-[88px] opacity-75 sm:bottom-[6%] sm:right-[5%] sm:w-[160px] sm:opacity-100 md:right-[8%] md:w-[205px]"
        >
          <img src={ABOUT_DECOR.bottomRight} alt="" loading="lazy" className="h-auto w-full object-contain" />
        </motion.div>

        {/* Centered About Content */}
        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center gap-10 text-center sm:gap-16">
          <div className="flex w-full flex-col items-center gap-6 sm:gap-12">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SAFE_VIEWPORT}
              transition={{ duration: 0.7, ease: EASE_OUT }}
              className="hero-gradient-text w-full text-center font-display text-[clamp(2.35rem,11.5vw,160px)] font-black uppercase leading-[0.85] tracking-[-0.02em]"
            >
              About me
            </motion.h2>

            <ScrollRevealText
              text={aboutParagraph}
              className="mx-auto max-w-[600px] text-center font-display text-[clamp(1.02rem,3.6vw,1.5rem)] font-medium leading-[1.65] text-ink"
            />
          </div>

          <motion.dl
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT }}
            className="grid w-full max-w-xl grid-cols-1 gap-5 border-y border-hairline py-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-hairline sm:py-6"
          >
            <div className="sm:px-5">
              <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                Base
              </dt>
              <dd className="mt-1 font-display text-base font-medium text-ink">
                {profile.location || 'Nepal'}
              </dd>
            </div>
            <div className="sm:px-5">
              <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                Languages
              </dt>
              <dd className="mt-1 font-display text-base font-medium text-ink">
                {profile.languages && profile.languages.length > 0
                  ? profile.languages.join(' · ')
                  : 'English · Nepali'}
              </dd>
            </div>
            <div className="sm:px-5">
              <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                Venture
              </dt>
              <dd className="mt-1 font-display text-base font-medium text-ink">
                Novica Labs
              </dd>
            </div>
          </motion.dl>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT }}
            className="flex flex-wrap items-center justify-center gap-4 sm:gap-5"
          >
            <Link
              to="/contact"
              className="contact-gradient-btn min-h-[48px] px-9 py-3.5 text-xs sm:px-12 sm:text-sm"
            >
              Contact Me
            </Link>
            <Link
              to="/about"
              className="group inline-flex min-h-[44px] items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-ink sm:text-sm"
            >
              <span>More about me</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 4. Services Section — Inverted Crisp Rounded Sheet */}
      <section
        id="services"
        className="services-sheet relative z-10 rounded-t-[32px] px-4 pb-20 pt-16 sm:rounded-t-[50px] sm:px-8 sm:pb-32 sm:pt-24 md:rounded-t-[60px] md:px-10 md:pb-40 md:pt-32"
      >
        <div className="mx-auto max-w-[1280px]">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="mb-10 w-full text-center font-display text-[clamp(2.35rem,11.5vw,160px)] font-black uppercase leading-[0.85] tracking-[-0.02em] sm:mb-20 lg:mb-24"
          >
            Services
          </motion.h2>

          <div className="mx-auto flex w-full max-w-5xl flex-col items-center">
            {services.map((service, i) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={SAFE_VIEWPORT}
                transition={{ duration: 0.5, delay: Math.min(i * 0.06, 0.24), ease: EASE_OUT }}
                className="w-full"
              >
                {i > 0 && <div className="services-sheet-divider w-full border-t" />}
                <Link
                  to={`/contact?subject=${encodeURIComponent(`Inquiry: ${service.title}`)}`}
                  className="group flex w-full items-start gap-4 py-6 transition-opacity hover:opacity-80 sm:gap-8 sm:py-10 md:gap-10 md:py-12"
                >
                  <span className="shrink-0 font-display text-[clamp(2.15rem,9vw,8.25rem)] font-black uppercase leading-[0.85] tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5 sm:gap-3 sm:pt-1 md:gap-4">
                    <span className="font-display text-base font-medium uppercase tracking-[0.02em] sm:text-2xl md:text-3xl">
                      {service.title}
                    </span>
                    <p className="services-sheet-muted max-w-2xl text-sm font-light leading-[1.6] sm:text-base md:text-lg">
                      {service.description}
                    </p>
                  </div>
                  <span className="hidden shrink-0 self-center transition-transform duration-200 group-hover:translate-x-1.5 sm:inline-flex">
                    <ArrowRight className="h-6 w-6 opacity-50 group-hover:opacity-100" aria-hidden="true" />
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 flex justify-center sm:mt-10">
            <Link
              to="/services"
              className="services-sheet-divider inline-flex min-h-[44px] items-center gap-2 rounded-full border px-7 py-2.5 text-xs font-medium uppercase tracking-[0.1em] transition-opacity hover:opacity-75 sm:text-sm"
            >
              <span>All Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Projects Section — Overlapping Dark Rounded Sheet with Sticky Stacking Cards */}
      <ProjectStack projects={displayProjects} />

      {/* 6. Capabilities / Core Disciplines */}
      <section className="border-t border-hairline bg-surface py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionTitle index="03" eyebrow="Skills" title="Capabilities" />
            <Link
              to="/skills"
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium uppercase tracking-[0.1em] text-ink transition-opacity hover:opacity-75 sm:text-sm"
            >
              Explore skills
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {skillCategories.map((category, idx) => {
              const items = displaySkills.filter((s) => s.category === category);
              const leadIcon = items[0]?.icon || 'Globe';
              return (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SAFE_VIEWPORT}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT }}
                >
                  <Link
                    to="/skills"
                    className="group flex h-full flex-col justify-between rounded-[22px] border border-hairline bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-ink/55 sm:rounded-[24px] sm:p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline text-ink transition-transform duration-300 group-hover:scale-105 group-hover:border-ink/40">
                          <IconByName name={leadIcon} className="h-4 w-4" />
                        </div>
                        <span className="font-display text-xs font-medium text-muted tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold uppercase tracking-[0.02em] text-ink sm:mt-6">
                        {category}
                      </h3>
                      <p className="mt-2 text-sm font-light leading-relaxed text-muted sm:mt-2.5">
                        {items.map((i) => i.name).join(' · ')}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-ink sm:mt-6">
                      View discipline
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Experience & Education Ledger */}
      <section className="border-t border-hairline bg-canvas py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <SectionTitle index="04" eyebrow="Background" title="Experience & Education" />
            <Link
              to="/experience"
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium uppercase tracking-[0.1em] text-ink transition-opacity hover:opacity-75 sm:text-sm"
            >
              Full timeline
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-10 sm:mt-12 lg:grid-cols-2 lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SAFE_VIEWPORT}
              transition={{ duration: 0.5, ease: EASE_OUT }}
            >
              <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-muted">
                Experience
              </h3>
              <div className="divide-y divide-hairline border-y border-hairline">
                {experience.slice(0, 3).map((exp, idx) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SAFE_VIEWPORT}
                    transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE_OUT }}
                    className="flex flex-wrap items-baseline justify-between gap-2 py-4 transition-colors hover:bg-surface/40 sm:flex-nowrap sm:gap-4 sm:px-2 sm:py-5"
                  >
                    <div className="min-w-0">
                      <h4 className="font-display text-base font-medium text-ink sm:text-lg">{exp.role}</h4>
                      <p className="mt-0.5 text-sm font-light text-muted">{exp.organization}</p>
                    </div>
                    {exp.period && !exp.period.toLowerCase().includes('add ') && (
                      <span className="shrink-0 text-xs font-light text-muted tabular-nums">
                        {exp.period}
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SAFE_VIEWPORT}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT }}
            >
              <h3 className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-muted">
                Education
              </h3>
              <div className="divide-y divide-hairline border-y border-hairline">
                {education.slice(0, 3).map((edu, idx) => (
                  <motion.div
                    key={edu.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={SAFE_VIEWPORT}
                    transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE_OUT }}
                    className="flex flex-wrap items-baseline justify-between gap-2 py-4 transition-colors hover:bg-surface/40 sm:flex-nowrap sm:gap-4 sm:px-2 sm:py-5"
                  >
                    <div className="min-w-0">
                      <h4 className="font-display text-base font-medium text-ink sm:text-lg">{edu.degree}</h4>
                      <p className="mt-0.5 text-sm font-light text-muted">{edu.institution}</p>
                    </div>
                    {edu.period && !edu.period.toLowerCase().includes('add ') && (
                      <span className="shrink-0 text-xs font-light text-muted tabular-nums">
                        {edu.period}
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 8. Writing / Articles */}
      {publishedArticles.length > 0 && (
        <section className="border-t border-hairline bg-surface py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionTitle index="05" eyebrow="Writing" title="Articles" />
              <Link
                to="/blog"
                className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium uppercase tracking-[0.1em] text-ink transition-opacity hover:opacity-75 sm:text-sm"
              >
                All articles
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-2">
              {publishedArticles.map((article, idx) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SAFE_VIEWPORT}
                  transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_OUT }}
                >
                  <Link
                    to={`/blog/${article.slug}`}
                    className="group flex h-full flex-col justify-between rounded-[22px] border border-hairline bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/55 sm:rounded-[24px] sm:p-7"
                  >
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                        <span className="text-ink">{article.category}</span>
                        <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.readTimeMinutes || 1} min</span>
                      </p>
                      <h3 className="mt-3 font-display text-lg font-medium leading-[1.25] text-ink transition-opacity group-hover:opacity-80 sm:text-2xl">
                        {article.title}
                      </h3>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em] text-ink sm:mt-6">
                      Read
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Final Contact CTA */}
      <section className="border-t border-hairline bg-canvas px-4 py-20 text-center sm:px-8 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-4xl">
          <motion.h2
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            className="hero-gradient-text font-display text-[clamp(2rem,8.5vw,6.25rem)] font-black uppercase leading-[0.9] tracking-[-0.025em]"
          >
            {settings.contactCtaHeading || 'Let’s work together.'}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
            className="mx-auto mt-4 max-w-[46ch] text-sm font-light leading-relaxed text-muted sm:mt-5 sm:text-lg"
          >
            {settings.contactCtaText || 'Open for projects, roles, and collaborations.'}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:mt-10 sm:gap-5"
          >
            <Link
              to="/contact"
              className="contact-gradient-btn min-h-[48px] px-9 py-3.5 text-xs sm:px-12 sm:text-sm"
            >
              Contact Me
            </Link>
            <Link
              to="/achievements"
              className="group inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink sm:text-sm"
            >
              Achievements
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
