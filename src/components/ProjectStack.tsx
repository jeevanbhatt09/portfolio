import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ProjectItem } from '../types/portfolio';
import { SafeImage } from './SafeImage';
import { sanitizeUrl } from '../utils/urlHelpers';
import { EDITORIAL_EASE, SAFE_VIEWPORT } from './PageTransition';

interface ProjectStackProps {
  projects: ProjectItem[];
}

export function ProjectStack({ projects }: ProjectStackProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || projects.length === 0) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const stackEl = stackRef.current;
      if (!stackEl) return;

      const cards = Array.from(stackEl.querySelectorAll<HTMLElement>('[data-stack-card]'));
      if (cards.length === 0) return;

      const isDesktop = window.innerWidth >= 768;
      if (!isDesktop) {
        // Mobile: smooth scroll-driven focus zoom & gentle vertical parallax as each card crosses center
        const vh = window.innerHeight || 720;
        const centerY = vh * 0.52;
        cards.forEach((card) => {
          const r = card.getBoundingClientRect();
          const cardCenter = r.top + r.height * 0.45;
          const distRatio = Math.min(1, Math.abs(cardCenter - centerY) / (vh * 0.72));
          const scale = 1 - distRatio * 0.045;
          const lift = (cardCenter - centerY) * 0.035;
          card.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        });
        return;
      }

      if (cards.length <= 1) return;
      const rect = stackEl.getBoundingClientRect();
      const scrollable = Math.max(1, stackEl.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const total = cards.length;

      cards.forEach((card, index) => {
        const rangeStart = index / total;
        const targetScale = 1 - (total - 1 - index) * 0.032;
        let scale = 1;
        if (progress > rangeStart) {
          scale = 1 - (1 - targetScale) * ((progress - rangeStart) / Math.max(0.01, 1 - rangeStart));
        }
        scale = Math.max(targetScale, Math.min(1, scale));
        card.style.transform = `scale(${scale.toFixed(4)})`;
      });
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [projects.length]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative z-20 -mt-10 rounded-t-[32px] bg-canvas px-4 pb-16 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pb-20 md:-mt-14 md:rounded-t-[60px] md:px-10 lg:pb-28"
    >
      <div className="mx-auto max-w-[1600px]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SAFE_VIEWPORT}
          transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
          className="flex flex-col items-center py-14 sm:py-24 lg:py-32"
        >
          <h2 className="hero-gradient-text w-full text-center font-display text-[clamp(2.4rem,11.5vw,160px)] font-black uppercase leading-[0.85] tracking-[-0.02em]">
            Projects
          </h2>
        </motion.div>

        <div ref={stackRef} className="relative space-y-7 md:space-y-0">
          {projects.map((project, index) => {
            const gallery = (project.galleryUrls || []).filter(Boolean);
            const mainImg = project.thumbnailUrl || gallery[0] || '';
            const secondary1 = gallery.find((u) => u !== mainImg) || gallery[0] || mainImg;
            const secondary2 =
              gallery.find((u) => u !== mainImg && u !== secondary1) ||
              (projects[(index + 1) % projects.length]?.thumbnailUrl && gallery.length < 2
                ? mainImg
                : secondary1);
            const liveHref = sanitizeUrl(project.liveUrl);

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={SAFE_VIEWPORT}
                transition={{ duration: 0.55, delay: Math.min(index * 0.05, 0.2), ease: EDITORIAL_EASE }}
                className="relative md:sticky md:top-24 md:flex md:min-h-[82vh] md:items-start md:justify-center"
              >
                <article
                  data-stack-card
                  style={{ top: `${Math.min(index * 22, 66)}px` }}
                  className="relative flex w-full max-w-[1560px] origin-top flex-col gap-5 rounded-[28px] border-2 border-ink bg-canvas p-4 will-change-transform sm:gap-6 sm:rounded-[48px] sm:p-7 md:gap-8 md:p-8 lg:rounded-[56px] lg:p-10"
                >
                  {/* Header Row: Number, Category, Title, CTA */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3.5 sm:items-center sm:gap-8 lg:gap-10">
                      <span className="shrink-0 font-display text-[clamp(2.35rem,9.5vw,7.5rem)] font-black uppercase leading-[0.82] text-ink tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 space-y-1 sm:space-y-2">
                        <p className="font-display text-xs font-medium uppercase tracking-[0.06em] text-ink sm:text-xl lg:text-2xl">
                          {project.category}
                          {project.displayDate && (
                            <span className="ml-2 text-[11px] font-light text-muted sm:text-sm">
                              / {project.displayDate}
                            </span>
                          )}
                        </p>
                        <h3 className="font-display text-base font-light tracking-[0.02em] text-ink sm:text-2xl lg:text-3xl">
                          <Link
                            to={`/projects/${project.slug}`}
                            className="transition-opacity hover:opacity-75"
                          >
                            {project.title}
                          </Link>
                        </h3>
                        {project.shortDescription && (
                          <p className="line-clamp-2 max-w-[54ch] text-xs font-light leading-relaxed text-muted sm:text-sm">
                            {project.shortDescription}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5 self-start sm:self-center">
                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-hairline px-4 py-2 text-xs font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:border-ink/60 hover:bg-ink/10 sm:px-6 sm:py-2.5"
                        >
                          Live Site
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-full border-2 border-ink px-6 py-2 text-xs font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:bg-ink hover:text-canvas sm:px-9 sm:py-3 sm:text-sm"
                      >
                        View Project
                      </Link>
                    </div>
                  </div>

                  {/* Asymmetric 2-Column Image Showcase */}
                  <div className="flex flex-col gap-3 sm:gap-4 md:flex-row md:gap-5">
                    <div className="grid w-full grid-cols-2 gap-3 sm:gap-4 md:flex md:w-[40%] md:flex-col md:gap-5">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="group block overflow-hidden rounded-[18px] bg-surface sm:rounded-[32px] lg:rounded-[40px]"
                      >
                        <SafeImage
                          src={secondary1}
                          alt={`${project.title} detail 1`}
                          fallbackTitle={project.title}
                          className="h-[112px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 sm:h-[170px] md:h-[160px] lg:h-[205px]"
                        />
                      </Link>
                      <Link
                        to={`/projects/${project.slug}`}
                        className="group block overflow-hidden rounded-[18px] bg-surface sm:rounded-[32px] lg:rounded-[40px]"
                      >
                        <SafeImage
                          src={secondary2}
                          alt={`${project.title} detail 2`}
                          fallbackTitle={project.title}
                          className="h-[112px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 sm:h-[170px] md:h-[210px] lg:h-[275px]"
                        />
                      </Link>
                    </div>

                    <Link
                      to={`/projects/${project.slug}`}
                      className="group block w-full overflow-hidden rounded-[18px] bg-surface sm:rounded-[32px] md:w-[60%] lg:rounded-[40px]"
                    >
                      <SafeImage
                        src={mainImg}
                        alt={`${project.title} main preview`}
                        fallbackTitle={project.title}
                        className="h-[210px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 sm:h-[320px] md:h-[390px] lg:h-[500px]"
                      />
                    </Link>
                  </div>
                </article>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-14 flex justify-center md:mt-20">
          <Link
            to="/projects"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-hairline px-8 py-3 text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink/60 hover:bg-ink/10 sm:text-sm"
          >
            Explore All Projects
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
