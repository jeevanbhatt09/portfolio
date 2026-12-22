import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeImage } from './SafeImage';
import { buildWhatsAppUrl } from '../utils/urlHelpers';

const KINETIC_ROLES = ['Developer', 'Designer', 'Educator', 'Builder'];
const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Hero() {
  const { profile, settings } = usePortfolio();
  const [roleIndex, setRoleIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % KINETIC_ROLES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${profile.name || 'Jeevan'}, I saw your portfolio and would love to connect.`,
  );

  const greetingText = profile.greeting?.trim() || 'HELLO, I AM';
  const headline = (settings.heroHeadline || profile.name || 'Jeevan Bhatt.').trim();
  const headlineWords = headline.split(/\s+/);
  const heroSummary =
    profile.summary?.trim() || 'Building thoughtful web, Android, and visual products.';

  let charCounter = 0;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-hairline bg-canvas"
    >
      {/* Subtle minimalist grid texture */}
      <div
        aria-hidden="true"
        className="hero-grid-bg pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_top_right,black_10%,transparent_72%)]"
      />
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.09, 0.16, 0.09], scale: [1, 1.06, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-[#FFC928] blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Bold Kinetic Typography */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-muted"
            >
              <span className="h-[1px] w-7 bg-[#FFC928]" aria-hidden="true" />
              <span>{greetingText}</span>
            </motion.p>

            {/* Letter-Staggered Masked Kinetic Headline */}
            <h1
              aria-label={headline}
              className="mt-5 font-display text-[clamp(3.6rem,8.8vw,7.15rem)] font-bold leading-[0.91] tracking-[-0.045em] text-ink"
            >
              {headlineWords.map((word, wordIdx) => (
                <span
                  key={`${word}-${wordIdx}`}
                  className="mr-[0.2em] inline-flex overflow-hidden pb-2 align-bottom"
                >
                  {Array.from(word).map((char, idx) => {
                    const currentDelay = 0.06 + charCounter * 0.032;
                    charCounter += 1;
                    return (
                      <motion.span
                        key={`${wordIdx}-${idx}`}
                        aria-hidden="true"
                        initial={{ y: '115%', rotate: 3, opacity: 0 }}
                        animate={{ y: '0%', rotate: 0, opacity: 1 }}
                        transition={{
                          duration: 0.72,
                          delay: currentDelay,
                          ease: EASE_OUT_EXPO,
                        }}
                        className="inline-block origin-bottom-left will-change-transform"
                      >
                        {char}
                      </motion.span>
                    );
                  })}
                </span>
              ))}
            </h1>

            {/* Animated Rule Divider */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.75, delay: 0.42, ease: EASE_OUT_EXPO }}
              className="mt-6 h-px w-full max-w-md origin-left bg-hairline"
            />

            {/* Kinetic Rotating Role Line */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.48, ease: EASE_OUT_EXPO }}
              className="mt-6 flex flex-wrap items-baseline gap-x-2.5 font-display text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-3xl lg:text-[2.25rem]"
            >
              <span className="text-muted">Creative</span>
              <span className="relative inline-flex h-[1.22em] min-w-[5.8em] items-baseline overflow-hidden align-bottom">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={KINETIC_ROLES[roleIndex]}
                    initial={{ y: '100%', opacity: 0, scale: 0.96 }}
                    animate={{ y: '0%', opacity: 1, scale: 1 }}
                    exit={{ y: '-100%', opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    className="relative inline-block text-ink"
                  >
                    {KINETIC_ROLES[roleIndex]}
                    <span aria-hidden="true" className="text-accent-brand">
                      .
                    </span>
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.4, delay: 0.14, ease: EASE_OUT_EXPO }}
                      className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[#FFC928]"
                    />
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.div>

            {/* Editable One-Line Summary */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.56, ease: EASE_OUT_EXPO }}
              className="mt-5 max-w-[46ch] text-base leading-[1.65] text-muted sm:text-[17px]"
            >
              {heroSummary}
            </motion.p>

            {/* Clean Minimal Action Row (No CV, No Copy Email) */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.64, ease: EASE_OUT_EXPO }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <Link
                to="/projects"
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#FFC928] px-6 py-3 text-sm font-semibold text-[#0B0D10] transition-colors hover:bg-[#f0b917]"
              >
                Explore Work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to="/contact"
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-hairline bg-card px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-ink/40 hover:bg-surface"
              >
                Contact Me
              </Link>

              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-hairline bg-card px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-ink/40 hover:bg-surface"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                  WhatsApp
                </a>
              )}
            </motion.div>
          </div>

          {/* Right: Clean Minimal Portrait Frame with Subtle Parallax */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5"
          >
            <div className="relative aspect-[4/5] max-h-[560px] w-full overflow-hidden rounded-2xl border border-hairline bg-surface">
              <motion.div
                style={{ y: portraitY, scale: portraitScale }}
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.1, delay: 0.2, ease: EASE_OUT_EXPO }}
                className="h-full w-full will-change-transform"
              >
                <SafeImage
                  src={profile.photoUrl}
                  alt={`Portrait of ${profile.name}`}
                  fallbackTitle={profile.name}
                  loading="eager"
                  className="h-full w-full object-cover object-top"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Minimal Discipline Marquee */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-t border-hairline bg-surface py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-muted"
      >
        <div className="animate-marquee gap-10">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center gap-10 pr-10">
              <span>Web Development</span>
              <span className="h-1 w-1 rounded-full bg-[#FFC928]" />
              <span>Android &amp; Kotlin</span>
              <span className="h-1 w-1 rounded-full bg-[#FFC928]" />
              <span>UI/UX Design</span>
              <span className="h-1 w-1 rounded-full bg-[#FFC928]" />
              <span>Video Storytelling</span>
              <span className="h-1 w-1 rounded-full bg-[#FFC928]" />
              <span>Education</span>
              <span className="h-1 w-1 rounded-full bg-[#FFC928]" />
              <span>Novica Labs</span>
              <span className="h-1 w-1 rounded-full bg-[#FFC928]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
