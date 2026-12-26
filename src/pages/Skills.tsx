import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SectionTitle } from '../components/SectionTitle';
import { SkillCard } from '../components/SkillCard';
import { PageTransition } from '../components/PageTransition';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';
import { getDisplaySkills } from '../utils/skillDisplay';
import type { SkillCategory } from '../types/portfolio';

const CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'Development',
  'Design',
  'Video and Content',
  'Professional',
];

export function Skills() {
  useSEO({
    title: 'Skills & Expertise',
    description:
      'Explore Jeevan Bhatt’s core disciplines across web development, app development, UI/UX & graphic design, video editing, and education.',
  });

  const { skills } = usePortfolio();
  const [selected, setSelected] = useState<'All' | SkillCategory>('All');

  const curatedSkills = useMemo(() => getDisplaySkills(skills), [skills]);

  const filtered = useMemo(() => {
    if (selected === 'All') return curatedSkills;
    return curatedSkills.filter((s) => s.category === selected);
  }, [curatedSkills, selected]);

  return (
    <PageTransition className="bg-canvas py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Capabilities"
          title="Skills &amp; Expertise"
          description="Focused core disciplines across development, visual design, video storytelling, and product strategy."
        />

        {/* Animated Category Filter Bar */}
        <div
          className="mt-8 flex flex-wrap items-center gap-2 border-y border-hairline py-4 sm:mt-10"
          role="group"
          aria-label="Filter skills by category"
        >
          {CATEGORIES.map((category) => {
            const active = selected === category;
            const count =
              category === 'All'
                ? curatedSkills.length
                : curatedSkills.filter((s) => s.category === category).length;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelected(category)}
                className={`relative min-h-[42px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active ? 'text-canvas' : 'text-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skills-cat-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative z-10 inline-flex items-center">
                  {category}
                  <span
                    className={`ml-2 text-xs tabular-nums ${
                      active ? 'text-canvas/70' : 'text-muted/70'
                    }`}
                  >
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid Header */}
        <div className="mt-12 flex items-end justify-between gap-4 border-b border-hairline pb-4">
          <h2 className="font-display text-xl font-bold tracking-tight text-ink">
            {selected === 'All' ? 'Core Disciplines' : selected}
          </h2>
          <span className="text-xs font-medium text-muted tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'discipline' : 'disciplines'}
          </span>
        </div>

        {/* Animated Discipline Grid */}
        <motion.div
          layout
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((skill, idx) => (
              <SkillCard key={skill.id} skill={skill} index={idx} />
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="mt-10 rounded-2xl border border-hairline bg-card p-12 text-center">
            <p className="text-sm text-muted">
              No disciplines found in this category.
            </p>
            <button
              type="button"
              onClick={() => setSelected('All')}
              className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-full border border-hairline bg-surface px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink/60"
            >
              Show All
            </button>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
