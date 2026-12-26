import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { isMediaRef, sanitizeUrl, buildWhatsAppUrl } from '../utils/urlHelpers';
import { resolveMediaUrl } from '../firebase/media';
import { processPortraitCutout, type DetectedPortraitBg } from '../utils/cutoutPortrait';
import { SkillArcCarousel } from './SkillArcCarousel';

const EASE_OUT_CUBIC: [number, number, number, number] = [0.25, 0.1, 0.25, 1];

export function Hero() {
  const { profile, settings } = usePortfolio();
  const [cutoutUrl, setCutoutUrl] = useState<string>('');
  const [detectedBg, setDetectedBg] = useState<DetectedPortraitBg>('other');

  useEffect(() => {
    const safeSrc = sanitizeUrl(profile.photoUrl);
    if (!safeSrc) {
      setCutoutUrl('');
      setDetectedBg('other');
      return;
    }

    let cancelled = false;
    const loadAndCutout = async () => {
      const resolved = isMediaRef(safeSrc) ? await resolveMediaUrl(safeSrc) : safeSrc;
      if (cancelled || !resolved) return;

      const result = await processPortraitCutout(resolved);
      if (cancelled) return;
      setCutoutUrl(result.url);
      setDetectedBg(result.bg);
    };

    loadAndCutout();
    return () => {
      cancelled = true;
    };
  }, [profile.photoUrl]);

  const firstName = (profile.name || 'Jeevan').trim().split(/\s+/)[0] || 'Jeevan';
  const greetingPrefix = profile.greeting?.trim()
    ? profile.greeting.trim().replace(/[,.!]+$/, '')
    : 'Hi I am';
  const topHeadline = `${greetingPrefix} ${firstName}`;

  const headlineFontVw =
    topHeadline.length > 17
      ? 'clamp(1.45rem, 7.6vw, 8.6rem)'
      : topHeadline.length > 13
        ? 'clamp(1.6rem, 9vw, 10.2rem)'
        : 'clamp(1.85rem, 10.6vw, 12rem)';

  const taglineText =
    profile.summary?.trim() ||
    profile.tagline?.trim() ||
    'Building thoughtful web, Android, and visual products.';

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi ${profile.name || 'Jeevan'}, I saw your portfolio and would love to connect.`,
  );

  // Transparent cutouts only need a gentle bottom fade (no boxy white/dark halo!)
  const portraitClass =
    detectedBg === 'transparent'
      ? 'hero-cutout-bottom-fade'
      : detectedBg === 'dark'
        ? 'hero-portrait-dark-blend'
        : 'hero-portrait-blend';

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden bg-canvas">
      {/* Subtle deep ambient glow behind portrait (dark mode only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[48%] hidden h-[300px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7621b0]/16 blur-[110px] dark:block sm:top-[52%] sm:h-[520px] sm:w-[680px] sm:blur-[150px]"
      />

      {/* Top Giant Metallic Gradient Headline (Hi I am Jeevan) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: EASE_OUT_CUBIC }}
        className="relative z-20 mx-auto w-full max-w-[1600px] overflow-hidden px-4 pt-4 text-center sm:px-8 sm:pt-6 lg:px-10"
      >
        <p
          style={{ fontSize: headlineFontVw }}
          className="hero-gradient-text w-full whitespace-nowrap font-display font-black uppercase leading-[0.86] tracking-[-0.025em]"
        >
          {topHeadline}
        </p>
      </motion.div>

      {/* Interactive 3D Curved Outlined Scrolling Skills Carousel in Background */}
      <div className="pointer-events-auto absolute inset-x-0 top-[76px] z-10 sm:top-[180px] lg:top-[220px]">
        <SkillArcCarousel />
      </div>

      {/* STATIC Centered Larger Portrait (Cropped cleanly at bottom, seamless blend in both Dark & Light modes) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-[74%] justify-center overflow-hidden sm:h-[90%] lg:h-[95%]">
        {cutoutUrl && (
          <div
            className={`${portraitClass} relative h-full w-full max-w-[430px] sm:max-w-[780px] lg:max-w-[920px] xl:max-w-[1000px]`}
          >
            <img
              src={cutoutUrl}
              alt={`Portrait of ${profile.name}`}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="h-[108%] w-full object-contain object-top sm:h-[116%] lg:h-[120%]"
            />
          </div>
        )}
      </div>

      {/* Seamless Bottom Canvas Fade Gradient Over Portrait Base (Both Light & Dark Modes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-48 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/85 to-transparent sm:h-40 lg:h-44"
      />

      {/* Bottom Foreground Editorial Row */}
      <div className="relative z-30 mx-auto mt-auto flex w-full max-w-[1600px] flex-col items-start justify-between gap-4 px-4 pb-7 pt-[250px] sm:flex-row sm:items-end sm:gap-6 sm:px-8 sm:pb-11 sm:pt-[370px] lg:px-10 lg:pb-14 lg:pt-[410px]">
        {/* Bottom-Left: Developer & Digital Creator */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT_CUBIC }}
          className="max-w-lg"
        >
          <h1 className="hero-gradient-text font-display text-[clamp(2rem,8.4vw,4.5rem)] font-black leading-[0.94] tracking-[-0.03em]">
            Developer &amp;
            <span className="block">Digital Creator</span>
          </h1>
        </motion.div>

        {/* Bottom-Right: Tagline + Signature Gradient Contact Pill */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25, ease: EASE_OUT_CUBIC }}
          className="flex flex-col items-start gap-3.5 sm:max-w-[340px] sm:items-end sm:gap-4 sm:text-right"
        >
          <p className="font-display text-sm font-light leading-[1.48] tracking-[0.01em] text-ink/90 sm:text-base lg:text-[1.05rem]">
            &ldquo;{taglineText}&rdquo;
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:justify-end sm:gap-3">
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-hairline bg-canvas/85 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.08em] text-ink backdrop-blur-sm transition-colors hover:border-ink/50 hover:bg-ink/10 sm:px-5"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                WhatsApp
              </a>
            )}
            <Link
              to="/contact"
              className="contact-gradient-btn min-h-[46px] px-7 py-3 text-xs sm:px-10 sm:py-3.5 sm:text-sm"
            >
              Contact Me
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
