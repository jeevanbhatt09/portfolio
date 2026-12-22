import { motion } from 'framer-motion';

interface SectionTitleProps {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2';
}

export function SectionTitle({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  as = 'h2',
}: SectionTitleProps) {
  const Heading = as;
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';
  const eyebrowAlign = align === 'center' ? 'justify-center' : 'justify-start';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`max-w-2xl ${alignment}`}
    >
      {(eyebrow || index) && (
        <p className={`mb-3 flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-accent-brand ${eyebrowAlign}`}>
          {index && <span className="font-display text-muted tabular-nums">{index}</span>}
          {index && eyebrow && <span aria-hidden="true" className="h-px w-5 bg-hairline" />}
          {eyebrow && <span>{eyebrow}</span>}
        </p>
      )}
      <Heading
        className={`font-display font-bold text-ink ${
          as === 'h1'
            ? 'text-[clamp(2.4rem,5vw,3.9rem)] leading-[1.04] tracking-[-0.03em]'
            : 'text-[clamp(2rem,3.6vw,3.05rem)] leading-[1.08] tracking-[-0.025em]'
        }`}
      >
        {title}
      </Heading>
      {description && (
        <p className={`mt-4 max-w-[60ch] text-base leading-relaxed text-muted sm:text-[17px] ${align === 'center' ? 'mx-auto' : ''}`}>
          {description}
        </p>
      )}
    </motion.div>
  );
}
