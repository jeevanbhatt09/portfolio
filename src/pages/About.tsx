import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Code2,
  Compass,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
  Target,
} from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { SafeImage } from '../components/SafeImage';
import { ScrollRevealText } from '../components/ScrollRevealText';
import { EDITORIAL_EASE, SAFE_VIEWPORT } from '../components/PageTransition';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';
import { getDisplaySkills } from '../utils/skillDisplay';

const ABOUT_DECOR = {
  lunar: '/src/assets/images/decor_lunar_sphere_1798219053592.jpg',
  blocks: '/src/assets/images/decor_geo_blocks_1798219055434.jpg',
  torus: '/src/assets/images/decor_torus_sculpture_1798219056735.jpg',
  poly: '/src/assets/images/decor_poly_cluster_1798219056851.jpg',
};

const VALUES_TICKER = [
  'Design with Clarity',
  'Build with Purpose',
  'Teach to Empower',
  'Craft Over Noise',
];

type SummaryTab = 'overview' | 'experience' | 'education' | 'projects';

const SUMMARY_TABS: { id: SummaryTab; label: string }[] = [
  { id: 'overview', label: 'Full Overview' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
];

function InteractivePortraitCard({
  photoUrl,
  name,
  location,
}: {
  photoUrl: string;
  name: string;
  location?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);

  const { scrollYProgress: cardScroll } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const scrollTilt = useTransform(cardScroll, [0, 0.5, 1], [3.5, 0, -3.5]);
  const scrollParallaxY = useTransform(cardScroll, [0, 1], [14, -14]);

  const springRotateX = useSpring(rotateX, { stiffness: 180, damping: 20 });
  const springRotateY = useSpring(rotateY, { stiffness: 180, damping: 20 });
  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.18), transparent 58%)`;

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateY.set((px - 0.5) * 12);
    rotateX.set((0.5 - py) * 12);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glareX.set(50);
    glareY.set(30);
  };

  return (
    <motion.div
      initial={{ opacity: 0, clipPath: 'inset(12% 0% 0% 0% round 28px)', scale: 0.96 }}
      animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)', scale: 1 }}
      transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
      style={{ perspective: 1100, y: scrollParallaxY }}
      className="relative"
    >
      {/* Subtle signature ambient frame glow behind portrait */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [0.98, 1.03, 0.98] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -inset-4 -z-10 hidden rounded-[36px] bg-gradient-to-tr from-[#7621b0]/20 via-[#b600a8]/15 to-[#be4c00]/20 blur-2xl dark:block"
      />

      <motion.div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileTap={{ scale: 0.985 }}
        style={{
          rotateX: springRotateX,
          rotateY: springRotateY,
          rotateZ: scrollTilt,
          transformStyle: 'preserve-3d',
        }}
        className="group relative aspect-[4/5] w-full overflow-hidden rounded-[24px] border border-hairline bg-card shadow-2xl sm:rounded-[28px]"
      >
        <SafeImage
          src={photoUrl}
          alt={`Portrait of ${name}`}
          fallbackTitle={name}
          loading="eager"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />

        {/* Subtle interactive specular glare + ambient mobile sheen */}
        <motion.div
          aria-hidden="true"
          style={{ background: glareBackground }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: ['-130%', '210%'] }}
          transition={{ duration: 4.2, repeat: Infinity, repeatDelay: 5, ease: 'easeInOut' }}
          className="pointer-events-none absolute inset-y-0 -left-10 w-20 -skew-x-[20deg] bg-gradient-to-r from-transparent via-white/15 to-transparent sm:hidden"
        />

        {/* Clean editorial bottom scrim with caption */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent sm:h-32"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 text-white sm:p-6">
          <div>
            <p className="font-display text-base font-bold tracking-tight sm:text-lg">{name}</p>
            {location && (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-light text-white/80">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {location}
              </p>
            )}
          </div>
          <span className="rounded-full border border-white/30 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
            Profile
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function About() {
  useSEO({
    title: 'About Me',
    description:
      'Learn about Jeevan Bhatt — his background in software development, design, education, and founder journey at Novica Labs.',
  });

  const { profile, experience, education, skills, projects } = usePortfolio();
  const displaySkills = getDisplaySkills(skills);

  const [activeFocus, setActiveFocus] = useState(0);
  const [summaryTab, setSummaryTab] = useState<SummaryTab>('overview');

  const pageRef = useRef<HTMLDivElement>(null);
  const journeyRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ['start start', 'end end'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: journeyScroll } = useScroll({
    target: journeyRef,
    offset: ['start end', 'end start'],
  });
  const decorLeftY = useTransform(journeyScroll, [0, 1], [50, -60]);
  const decorRightY = useTransform(journeyScroll, [0, 1], [-50, 60]);
  const heroDecorY = useTransform(scrollYProgress, [0, 0.35], [0, -70]);
  const journeyTitleX = useTransform(journeyScroll, [0, 1], [-24, 24]);

  const paragraphs = profile.bio
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const detailCards = [
    { label: 'Professional Interests', text: profile.professionalInterests, icon: Compass },
    { label: 'Technical Background', text: profile.technicalBackground, icon: Code2 },
    { label: 'Creative Interests', text: profile.creativeInterests, icon: Sparkles },
    { label: 'Current Focus', text: profile.currentFocus, icon: Target },
  ].filter((c) => c.text);

  const nameParts = profile.name.trim().split(/\s+/);
  const firstName = nameParts[0] || profile.name;
  const lastName = nameParts.slice(1).join(' ');

  return (
    <div ref={pageRef} className="relative overflow-x-clip bg-canvas">
      {/* Scroll Progress Hairline beneath Navbar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[#7621b0] via-[#b600a8] to-[#be4c00]"
      />

      {/* 1. Dramatic Animated Editorial Hero */}
      <section className="relative overflow-hidden py-10 sm:py-20 lg:py-28">
        {/* Ambient background gradient drift (dark mode) */}
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 30, 0], y: [0, -20, 0], opacity: [0.22, 0.34, 0.22] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute right-[-8%] top-[-6%] hidden h-[300px] w-[300px] rounded-full bg-gradient-to-br from-[#7621b0]/30 via-[#b600a8]/20 to-[#be4c00]/20 blur-[100px] dark:block sm:h-[420px] sm:w-[420px] sm:blur-[120px]"
        />

        {/* Subtle parallax floating 3D corner sculpture (mobile + desktop) */}
        <motion.div
          aria-hidden="true"
          style={{ y: heroDecorY }}
          animate={{ rotate: [0, 6, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="decor-blend pointer-events-none absolute -right-5 top-4 w-[86px] opacity-75 sm:-right-8 sm:top-8 sm:w-[140px] sm:opacity-80 lg:w-[175px] xl:right-[2%] xl:w-[210px]"
        >
          <img src={ABOUT_DECOR.torus} alt="" loading="lazy" className="h-auto w-full object-contain" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Left: Interactive 3D-Tilt Portrait */}
            <div className="mx-auto w-full max-w-[360px] sm:max-w-md lg:col-span-5 lg:max-w-none">
              <InteractivePortraitCard
                photoUrl={profile.photoUrl}
                name={profile.name}
                location={profile.location}
              />
            </div>

            {/* Right: Staggered Masked Editorial Typography & Bio */}
            <div className="flex flex-col justify-center lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
                className="inline-flex w-fit items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-muted"
              >
                <span aria-hidden="true" className="h-[1.5px] w-5 bg-gradient-to-r from-[#b600a8] to-[#be4c00]" />
                <span>About Me</span>
              </motion.div>

              <h1 className="mt-4 font-display text-[clamp(2.35rem,11vw,6.2rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]">
                <span className="block overflow-hidden">
                  <motion.span
                    initial={{ y: '105%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{ duration: 0.75, delay: 0.08, ease: EDITORIAL_EASE }}
                    className="hero-gradient-text block"
                  >
                    {firstName}
                  </motion.span>
                </span>
                {lastName && (
                  <span className="block overflow-hidden">
                    <motion.span
                      initial={{ y: '105%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      transition={{ duration: 0.75, delay: 0.18, ease: EDITORIAL_EASE }}
                      className="hero-gradient-text block"
                    >
                      {lastName}
                    </motion.span>
                  </span>
                )}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28, ease: EDITORIAL_EASE }}
                className="mt-4 max-w-[54ch] font-display text-base font-medium tracking-[-0.01em] text-ink/90 sm:mt-5 sm:text-xl"
              >
                {profile.tagline}
              </motion.p>

              <div className="mt-7 max-w-[60ch] space-y-4 text-[15px] font-light leading-[1.8] text-muted sm:text-base">
                {paragraphs.map((p, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.36 + idx * 0.08,
                      ease: EDITORIAL_EASE,
                    }}
                  >
                    {p}
                  </motion.p>
                ))}
              </div>

              {/* Quick Animated Ledger */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.55 }}
                className="relative mt-9 pt-6"
              >
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.85, delay: 0.5, ease: EDITORIAL_EASE }}
                  className="absolute inset-x-0 top-0 h-px origin-left bg-hairline"
                />
                <dl className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                      Based In
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold text-ink">
                      {profile.location || 'Nepal'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                      Venture
                    </dt>
                    <dd className="mt-1 font-display text-base font-semibold text-ink">
                      Novica Labs
                    </dd>
                  </div>
                  {profile.languages && profile.languages.length > 0 && (
                    <div className="col-span-2 sm:col-span-1">
                      <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">
                        Languages
                      </dt>
                      <dd className="mt-1 font-display text-base font-semibold text-ink">
                        {profile.languages.join(' · ')}
                      </dd>
                    </div>
                  )}
                </dl>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.65, ease: EDITORIAL_EASE }}
                className="mt-9 flex flex-wrap items-center gap-5"
              >
                <Link
                  to="/contact"
                  className="contact-gradient-btn min-h-[48px] gap-2 px-8 py-3 text-xs sm:text-sm"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Get in Touch
                </Link>
                <Link
                  to="/projects"
                  className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink sm:text-sm"
                >
                  <span>Explore Work</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Scroll-Driven Manifesto / Personal Journey Band */}
      {profile.personalJourney && (
        <section
          ref={journeyRef}
          className="relative overflow-hidden border-y border-hairline bg-surface py-20 sm:py-32"
        >
          {/* Floating Parallax 3D Sculptures (visible in both dark & light themes via .decor-blend) */}
          <motion.div
            aria-hidden="true"
            style={{ y: decorLeftY }}
            animate={{ rotate: [0, -5, 0] }}
            transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
            className="decor-blend pointer-events-none absolute -left-6 top-[6%] z-0 w-[86px] opacity-80 sm:left-[2%] sm:top-[12%] sm:w-[165px] sm:opacity-100 lg:w-[215px]"
          >
            <img src={ABOUT_DECOR.lunar} alt="" loading="lazy" className="h-auto w-full object-contain" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            style={{ y: decorRightY }}
            animate={{ rotate: [0, 6, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
            className="decor-blend pointer-events-none absolute -right-6 bottom-[18%] z-0 w-[88px] opacity-80 sm:bottom-[12%] sm:right-[2%] sm:w-[170px] sm:opacity-100 lg:w-[220px]"
          >
            <img src={ABOUT_DECOR.poly} alt="" loading="lazy" className="h-auto w-full object-contain" />
          </motion.div>

          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SAFE_VIEWPORT}
              transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
              className="text-xs font-medium uppercase tracking-[0.2em] text-muted"
            >
              Personal Journey
            </motion.p>

            <motion.h2
              style={{ x: journeyTitleX }}
              className="hero-gradient-text mt-3 font-display text-[clamp(2.25rem,10.5vw,7rem)] font-black uppercase leading-[0.88] tracking-[-0.03em]"
            >
              The Story
            </motion.h2>

            <div className="mt-8 sm:mt-14">
              <ScrollRevealText
                text={profile.personalJourney}
                className="mx-auto max-w-[680px] text-center font-display text-[clamp(1.06rem,3.6vw,1.65rem)] font-medium leading-[1.6] text-ink"
              />
            </div>
          </div>

          {/* Seamless Kinetic Values Ribbon */}
          <div className="relative mt-14 overflow-hidden border-t border-hairline pt-6 sm:mt-20 sm:pt-7">
            <div className="animate-marquee flex items-center gap-8 whitespace-nowrap sm:gap-12">
              {[0, 1, 2, 3].map((copy) => (
                <div key={copy} className="flex shrink-0 items-center gap-8 sm:gap-12">
                  {VALUES_TICKER.map((item, i) => (
                    <span key={`${copy}-${item}`} className="flex items-center gap-8 sm:gap-12">
                      <span
                        className={
                          i % 2 === 0
                            ? 'font-display text-lg font-bold uppercase tracking-[0.06em] text-ink sm:text-2xl'
                            : 'font-display text-lg font-bold uppercase tracking-[0.06em] text-transparent [-webkit-text-stroke:1px_var(--text-primary)] opacity-60 sm:text-2xl'
                        }
                      >
                        {item}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#b600a8] to-[#be4c00]"
                      />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Interactive Focus Areas & Disciplines Grid */}
      <section className="relative py-16 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionTitle
              index="01"
              eyebrow="Background"
              title="Interests & Focus"
              description="Where analytical problem solving, creative direction, and product building intersect."
            />
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={SAFE_VIEWPORT}
              className="hidden h-12 w-12 items-center justify-center rounded-full border border-hairline text-muted md:flex"
              aria-hidden="true"
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="h-4 w-4" />
              </motion.span>
            </motion.div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-2 md:gap-6">
            {detailCards.map((card, i) => {
              const Icon = card.icon;
              const isActive = activeFocus === i;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SAFE_VIEWPORT}
                  transition={{ duration: 0.55, delay: i * 0.07, ease: EDITORIAL_EASE }}
                  onMouseEnter={() => setActiveFocus(i)}
                  onFocus={() => setActiveFocus(i)}
                  onClick={() => setActiveFocus(i)}
                  className="group relative overflow-hidden rounded-[22px] border border-hairline bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/45 sm:rounded-[26px] sm:p-9"
                >
                  {isActive && (
                    <motion.span
                      layoutId="about-focus-bar"
                      transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#7621b0] via-[#b600a8] to-[#be4c00]"
                    />
                  )}

                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-transform duration-300 group-hover:scale-105 group-hover:border-ink/40 sm:h-12 sm:w-12">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-display text-2xl font-black leading-none text-ink/15 transition-colors duration-300 group-hover:text-ink/40 tabular-nums sm:text-3xl">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-lg font-bold uppercase tracking-[0.01em] text-ink sm:mt-7 sm:text-xl">
                    {card.label}
                  </h3>
                  <p className="mt-2.5 text-sm font-light leading-relaxed text-muted sm:mt-3 sm:text-[15px]">
                    {card.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive Animated Background Summary */}
      <section id="resume" className="relative border-t border-hairline bg-surface py-16 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionTitle
              index="02"
              eyebrow="Overview"
              title="Background Summary"
              description="Experience, education, selected projects, and core disciplines."
            />

            {/* Animated Segmented Tab Bar */}
            <div
              className="grid w-full grid-cols-2 gap-1.5 rounded-2xl border border-hairline bg-card p-1.5 sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center sm:rounded-full"
              role="tablist"
              aria-label="Background summary view"
            >
              {SUMMARY_TABS.map((tab) => {
                const active = summaryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSummaryTab(tab.id)}
                    className={`relative min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors sm:min-h-[38px] sm:rounded-full sm:px-4 sm:text-[13px] ${
                      active ? 'text-canvas' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="about-summary-tab"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl bg-ink sm:rounded-full"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 rounded-[24px] border border-hairline bg-card p-5 sm:mt-10 sm:rounded-[28px] sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={summaryTab}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              >
                {summaryTab === 'overview' && (
                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                    <div className="space-y-10 lg:col-span-8">
                      {/* Experience */}
                      <div>
                        <h3 className="flex items-center gap-2.5 font-display text-sm font-bold uppercase tracking-[0.14em] text-ink">
                          <Briefcase className="h-4 w-4 text-muted" aria-hidden="true" />
                          Experience
                        </h3>
                        <div className="relative mt-5 space-y-5 pl-5 sm:pl-6">
                          <motion.span
                            aria-hidden="true"
                            initial={{ scaleY: 0 }}
                            whileInView={{ scaleY: 1 }}
                            viewport={SAFE_VIEWPORT}
                            transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
                            className="absolute bottom-1.5 left-0 top-1.5 w-px origin-top bg-hairline"
                          />
                          {experience.map((exp, idx) => (
                            <motion.div
                              key={exp.id}
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={SAFE_VIEWPORT}
                              transition={{ duration: 0.4, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                              className="relative"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-ink bg-card sm:-left-[29px]"
                              />
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p className="font-display text-base font-semibold text-ink">
                                  {exp.role}{' '}
                                  <span className="font-normal text-muted">— {exp.organization}</span>
                                </p>
                                {exp.period && !exp.period.toLowerCase().includes('add ') && (
                                  <span className="text-xs text-muted tabular-nums">{exp.period}</span>
                                )}
                              </div>
                              <p className="mt-1 text-sm font-light leading-relaxed text-muted">
                                {exp.description}
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      {/* Education */}
                      <div className="border-t border-hairline pt-8">
                        <h3 className="flex items-center gap-2.5 font-display text-sm font-bold uppercase tracking-[0.14em] text-ink">
                          <GraduationCap className="h-4 w-4 text-muted" aria-hidden="true" />
                          Education
                        </h3>
                        <div className="relative mt-5 space-y-5 pl-5 sm:pl-6">
                          <motion.span
                            aria-hidden="true"
                            initial={{ scaleY: 0 }}
                            whileInView={{ scaleY: 1 }}
                            viewport={SAFE_VIEWPORT}
                            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
                            className="absolute bottom-1.5 left-0 top-1.5 w-px origin-top bg-hairline"
                          />
                          {education.map((edu, idx) => (
                            <motion.div
                              key={edu.id}
                              initial={{ opacity: 0, x: -10 }}
                              whileInView={{ opacity: 1, x: 0 }}
                              viewport={SAFE_VIEWPORT}
                              transition={{ duration: 0.4, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                              className="relative"
                            >
                              <span
                                aria-hidden="true"
                                className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-ink bg-card sm:-left-[29px]"
                              />
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <p className="font-display text-base font-semibold text-ink">
                                  {edu.degree}
                                </p>
                                {edu.period && !edu.period.toLowerCase().includes('add ') && (
                                  <span className="text-xs text-muted tabular-nums">{edu.period}</span>
                                )}
                              </div>
                              <p className="mt-0.5 text-sm font-light text-muted">{edu.institution}</p>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Metadata Column */}
                    <div className="space-y-8 lg:col-span-4 lg:border-l lg:border-hairline lg:pl-8">
                      <div>
                        <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-ink">
                          Core Disciplines
                        </h3>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {displaySkills.map((skill, idx) => (
                            <motion.span
                              key={skill.id}
                              initial={{ opacity: 0, y: 8 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              viewport={SAFE_VIEWPORT}
                              transition={{ duration: 0.32, delay: Math.min(idx * 0.03, 0.3), ease: EDITORIAL_EASE }}
                              className="rounded-full border border-hairline px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink/60"
                            >
                              {skill.name}
                            </motion.span>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-hairline pt-6">
                        <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-ink">
                          Selected Projects
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                          {projects.slice(0, 5).map((p) => (
                            <li key={p.id}>
                              <Link
                                to={`/projects/${p.slug}`}
                                className="group flex items-center justify-between gap-3 py-1 text-ink transition-colors hover:text-muted"
                              >
                                <span className="truncate font-medium">{p.title}</span>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                                  aria-hidden="true"
                                />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border-t border-hairline pt-6">
                        <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-ink">
                          Contact Details
                        </h3>
                        <dl className="mt-4 space-y-2.5 text-sm">
                          {profile.email && (
                            <div>
                              <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">Email</dt>
                              <dd className="text-ink">{profile.email}</dd>
                            </div>
                          )}
                          {profile.phone && (
                            <div>
                              <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">Phone</dt>
                              <dd className="text-ink">{profile.phone}</dd>
                            </div>
                          )}
                          {profile.location && (
                            <div>
                              <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">Location</dt>
                              <dd className="text-ink">{profile.location}</dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    </div>
                  </div>
                )}

                {summaryTab === 'experience' && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {experience.map((exp, idx) => (
                      <motion.div
                        key={exp.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.06, ease: EDITORIAL_EASE }}
                        className="rounded-[20px] border border-hairline bg-surface/50 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/45"
                      >
                        <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
                          {exp.organization}
                          {exp.period && !exp.period.toLowerCase().includes('add ') ? ` · ${exp.period}` : ''}
                        </p>
                        <h3 className="mt-2 font-display text-lg font-bold text-ink">{exp.role}</h3>
                        <p className="mt-2.5 text-sm font-light leading-relaxed text-muted">
                          {exp.description}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}

                {summaryTab === 'education' && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {education.map((edu, idx) => (
                      <motion.div
                        key={edu.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.06, ease: EDITORIAL_EASE }}
                        className="rounded-[20px] border border-hairline bg-surface/50 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/45"
                      >
                        <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
                          {edu.institution}
                          {edu.location ? ` · ${edu.location}` : ''}
                        </p>
                        <h3 className="mt-2 font-display text-lg font-bold text-ink">{edu.degree}</h3>
                        {edu.description && (
                          <p className="mt-2.5 text-sm font-light leading-relaxed text-muted">
                            {edu.description}
                          </p>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}

                {summaryTab === 'projects' && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {projects.slice(0, 6).map((p, idx) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                      >
                        <Link
                          to={`/projects/${p.slug}`}
                          className="group flex h-full flex-col justify-between rounded-[20px] border border-hairline bg-surface/50 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/50"
                        >
                          <div>
                            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                              {p.category}
                            </p>
                            <h3 className="mt-2 font-display text-lg font-bold text-ink">
                              {p.title}
                            </h3>
                            <p className="mt-2 line-clamp-2 text-sm font-light text-muted">
                              {p.shortDescription}
                            </p>
                          </div>
                          <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.1em] text-ink">
                            Case Study
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 5. Closing Animated CTA */}
      <section className="relative overflow-hidden border-t border-hairline bg-canvas px-4 py-20 text-center sm:px-6 lg:py-32">
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -14, 0], rotate: [0, 4, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="decor-blend pointer-events-none absolute -bottom-6 -left-3 w-[90px] opacity-75 sm:-bottom-10 sm:left-[3%] sm:w-[150px] sm:opacity-80 xl:w-[190px]"
        >
          <img src={ABOUT_DECOR.blocks} alt="" loading="lazy" className="h-auto w-full object-contain" />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-4xl">
          <motion.h2
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            className="hero-gradient-text font-display text-[clamp(2.15rem,8.5vw,5.75rem)] font-black uppercase leading-[0.9] tracking-[-0.025em]"
          >
            Let’s build what’s next.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.1, ease: EDITORIAL_EASE }}
            className="mx-auto mt-4 max-w-[48ch] text-sm font-light leading-relaxed text-muted sm:mt-5 sm:text-lg"
          >
            Available for web &amp; app projects, creative collaborations, and educational initiatives.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SAFE_VIEWPORT}
            transition={{ duration: 0.55, delay: 0.18, ease: EDITORIAL_EASE }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:mt-10 sm:gap-5"
          >
            <Link
              to="/contact"
              className="contact-gradient-btn min-h-[48px] px-10 py-3.5 text-xs sm:text-sm"
            >
              Contact Me
            </Link>
            <Link
              to="/skills"
              className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink sm:text-sm"
            >
              <span>Explore Skills</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
