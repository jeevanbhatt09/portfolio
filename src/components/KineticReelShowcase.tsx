import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ArticleItem, ProjectItem, ServiceItem, SkillItem } from '../types/portfolio';

interface KineticReelShowcaseProps {
  projects: ProjectItem[];
  skills: SkillItem[];
  services: ServiceItem[];
  articles: ArticleItem[];
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ROW_ONE_WORDS = [
  'Web Development',
  'App Development',
  'UI/UX Design',
  'Novica Labs',
];

const ROW_TWO_WORDS = [
  'Video Editing',
  'Brand Identity',
  'Full-Stack Cloud',
  'Digital Education',
];

const CRAFT_PILLARS = [
  {
    index: '01',
    title: 'Engineering',
    summary: 'Fast React web apps, native Kotlin Android products, and scalable cloud architecture.',
    meta: 'React · TypeScript · Kotlin · Firebase',
    to: '/projects',
  },
  {
    index: '02',
    title: 'Design & Media',
    summary: 'Minimal visual identities, refined interfaces, and rhythmic short-form video editing.',
    meta: 'UI/UX · Branding · Reels & Shorts',
    to: '/services',
  },
  {
    index: '03',
    title: 'Education',
    summary: 'Turning complex technical concepts into clear digital learning tools and resources.',
    meta: 'Novica Labs · Teaching · Research',
    to: '/about',
  },
];

export function KineticReelShowcase({
  projects,
  skills,
  services,
  articles,
}: KineticReelShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);
  const [activePillar, setActivePillar] = useState<string>('01');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const section = sectionRef.current;
      const r1 = row1Ref.current;
      const r2 = row2Ref.current;
      if (!section || !r1 || !r2) return;

      const rect = section.getBoundingClientRect();
      const progress = window.innerHeight - rect.top;
      const shift = progress * 0.22;
      r1.style.transform = `translate3d(${(-shift * 0.9 - 40).toFixed(1)}px, 0, 0)`;
      r2.style.transform = `translate3d(${(shift * 0.9 - 220).toFixed(1)}px, 0, 0)`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const publishedArticlesCount = articles.filter((a) => a.published).length;
  const stats = [
    {
      label: 'Projects Built',
      value: String(projects.length).padStart(2, '0'),
      hint: 'Web, mobile & media',
      to: '/projects',
    },
    {
      label: 'Skills Mapped',
      value: String(skills.length).padStart(2, '0'),
      hint: 'Across 4 disciplines',
      to: '/skills',
    },
    {
      label: 'Services',
      value: String(services.length).padStart(2, '0'),
      hint: 'End-to-end execution',
      to: '/services',
    },
    {
      label: 'Published Notes',
      value: String(publishedArticlesCount).padStart(2, '0'),
      hint: 'Engineering & craft',
      to: '/blog',
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="Core disciplines and portfolio overview"
      className="relative overflow-hidden border-y border-hairline bg-canvas py-16 sm:py-24 lg:py-28"
    >
      {/* Subtle architectural center glow (dark mode only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 hidden h-[360px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#7621b0]/10 via-[#b600a8]/8 to-[#be4c00]/8 blur-[120px] dark:block"
      />

      {/* 1. Dual Scroll-Driven Kinetic Typography Ribbon */}
      <div className="relative space-y-2 overflow-hidden sm:space-y-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[var(--bg)] to-transparent sm:w-32 lg:w-44"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[var(--bg)] to-transparent sm:w-32 lg:w-44"
        />

        <div
          ref={row1Ref}
          style={{ transform: 'translate3d(-40px, 0, 0)' }}
          className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform sm:gap-12"
        >
          {[0, 1, 2].map((dup) => (
            <div key={`r1-${dup}`} className="flex shrink-0 items-center gap-8 sm:gap-12">
              {ROW_ONE_WORDS.map((word, idx) => (
                <span key={`${dup}-${word}`} className="flex items-center gap-8 sm:gap-12">
                  <span
                    className={
                      idx % 2 === 0
                        ? 'font-display text-[clamp(2rem,5.2vw,4.5rem)] font-black uppercase leading-none tracking-[-0.03em] text-ink'
                        : 'font-display text-[clamp(2rem,5.2vw,4.5rem)] font-black uppercase leading-none tracking-[-0.03em] text-transparent [-webkit-text-stroke:1.25px_var(--text-primary)] opacity-55'
                    }
                  >
                    {word}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-gradient-to-r from-[#b600a8] to-[#be4c00] opacity-75"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>

        <div
          ref={row2Ref}
          style={{ transform: 'translate3d(-220px, 0, 0)' }}
          className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform sm:gap-12"
        >
          {[0, 1, 2].map((dup) => (
            <div key={`r2-${dup}`} className="flex shrink-0 items-center gap-8 sm:gap-12">
              {ROW_TWO_WORDS.map((word, idx) => (
                <span key={`${dup}-${word}`} className="flex items-center gap-8 sm:gap-12">
                  <span
                    className={
                      idx % 2 === 1
                        ? 'hero-gradient-text font-display text-[clamp(2rem,5.2vw,4.5rem)] font-black uppercase leading-none tracking-[-0.03em]'
                        : 'font-display text-[clamp(2rem,5.2vw,4.5rem)] font-black uppercase leading-none tracking-[-0.03em] text-transparent [-webkit-text-stroke:1.25px_var(--text-primary)] opacity-45'
                    }
                  >
                    {word}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-8 rounded-full bg-hairline"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Live Hairline Portfolio Ledger */}
      <div className="relative mx-auto mt-16 max-w-[1440px] px-5 sm:mt-20 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 divide-y divide-hairline border-y border-hairline sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {stats.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: EASE_OUT }}
            >
              <Link
                to={item.to}
                className="group flex h-full flex-col justify-between gap-4 p-6 transition-colors duration-200 hover:bg-surface sm:p-8"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-display text-xs font-medium uppercase tracking-[0.16em] text-muted">
                    {item.label}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-muted opacity-50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="hero-gradient-text font-display text-[clamp(2.4rem,4.5vw,3.75rem)] font-black leading-none tracking-[-0.03em] tabular-nums">
                    {item.value}
                  </p>
                  <p className="mt-2 text-xs font-light text-muted">{item.hint}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* 3. Interactive 3-Pillar Focus Row with Shared Animated Highlight */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
          {CRAFT_PILLARS.map((pillar, i) => {
            const isActive = activePillar === pillar.index;
            return (
              <motion.div
                key={pillar.index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.1 + i * 0.08, ease: EASE_OUT }}
              >
                <Link
                  to={pillar.to}
                  onMouseEnter={() => setActivePillar(pillar.index)}
                  onFocus={() => setActivePillar(pillar.index)}
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] border border-hairline bg-card/60 p-6 transition-colors duration-300 hover:border-ink/45 sm:p-7"
                >
                  {isActive && (
                    <motion.span
                      layoutId="craft-pillar-accent"
                      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#7621b0] via-[#b600a8] to-[#be4c00]"
                    />
                  )}

                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-muted tabular-nums">
                        {pillar.index}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-bold uppercase tracking-[-0.02em] text-ink">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-sm font-light leading-relaxed text-muted">
                      {pillar.summary}
                    </p>
                  </div>

                  <p className="mt-6 border-t border-hairline pt-4 text-[11px] font-medium uppercase tracking-[0.12em] text-ink/70">
                    {pillar.meta}
                  </p>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
