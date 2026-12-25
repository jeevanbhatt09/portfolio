import { motion } from 'framer-motion';
import type { SkillItem } from '../types/portfolio';
import { IconByName } from './IconByName';
import { EDITORIAL_EASE } from './PageTransition';

export function SkillCard({ skill, index = 0 }: { skill: SkillItem; index?: number }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.24), ease: EDITORIAL_EASE }}
      className="group flex h-full flex-col rounded-[24px] border border-hairline bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/55 sm:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-transform duration-300 group-hover:scale-105 group-hover:border-ink/40">
          <IconByName name={skill.icon} className="h-5 w-5" />
        </div>
        <span className="font-display text-[11px] font-medium uppercase tracking-[0.16em] text-muted tabular-nums">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <h3 className="mt-6 font-display text-xl font-bold tracking-[-0.015em] text-ink">
        {skill.name}
      </h3>
      <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-muted">
        {skill.category}
      </p>
      <p className="mt-3 flex-1 text-sm font-light leading-relaxed text-muted">
        {skill.description}
      </p>
    </motion.article>
  );
}
