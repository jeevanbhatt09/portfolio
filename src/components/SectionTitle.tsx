import { motion } from 'framer-motion';
import { SAFE_VIEWPORT } from './PageTransition';

interface SectionTitleProps {
  index?: string;
  eyebrow: string;
  title: string;
  description?: string;
  subtitle?: string;
  as?: 'h1' | 'h2';
  align?: 'left' | 'center';
}

export function SectionTitle({
  index,
  eyebrow,
  title,
  description,
  subtitle,
  as = 'h2',
  align = 'left',
}: SectionTitleProps) {
  const isCenter = align === 'center';
  const copy = description ?? subtitle;
  const HeadingTag = as;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SAFE_VIEWPORT}
      transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
      className={isCenter ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}
    >
      <p
        className={`flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.16em] text-muted ${
          isCenter ? 'justify-center' : ''
        }`}
      >
        {index && (
          <span className="font-display font-bold text-ink tabular-nums">
            {index}
          </span>
        )}
        <span>{eyebrow}</span>
      </p>
      <HeadingTag className="hero-gradient-text mt-2.5 font-display text-[clamp(1.85rem,7.2vw,3.75rem)] font-black uppercase leading-[0.95] tracking-[-0.02em]">
        {title}
      </HeadingTag>
      {copy && (
        <p className="mt-3 text-sm font-light leading-relaxed text-muted sm:text-base">{copy}</p>
      )}
    </motion.div>
  );
}
