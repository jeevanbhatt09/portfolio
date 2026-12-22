import { motion } from 'framer-motion';
import type { SkillItem } from '../types/portfolio';
import { IconByName } from './IconByName';

export function SkillCard({ skill, index = 0 }: { skill: SkillItem; index?: number }) {
  const level =
    typeof skill.proficiencyLevel === 'number' && !Number.isNaN(skill.proficiencyLevel)
      ? Math.max(0, Math.min(100, Math.round(skill.proficiencyLevel)))
      : null;
  const years =
    typeof skill.experienceYears === 'number' && !Number.isNaN(skill.experienceYears)
      ? skill.experienceYears
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.2), ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col rounded-xl border border-hairline bg-card p-5 transition-colors duration-200 hover:border-[#FFC928]/60"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface text-accent-brand">
          <IconByName name={skill.icon} className="h-5 w-5" />
        </div>
        {(skill.proficiency || years !== null) && (
          <span className="text-right text-xs font-medium text-muted tabular-nums">
            {skill.proficiency}
            {skill.proficiency && years !== null && (
              <span className="mx-1.5 opacity-50" aria-hidden="true">·</span>
            )}
            {years !== null && `${years} ${years === 1 ? 'yr' : 'yrs'}`}
          </span>
        )}
      </div>

      <h3 className="mt-4 font-display text-base font-bold text-ink">{skill.name}</h3>
      <p className="mt-1 text-xs font-medium text-accent-brand">{skill.category}</p>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{skill.description}</p>

      {level !== null && (
        <div className="mt-4 border-t border-hairline pt-3">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-muted tabular-nums">
            <span>Proficiency</span>
            <span className="text-ink">{level}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline/70">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: level / 100 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="h-full w-full origin-left rounded-full bg-[#FFC928]"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
