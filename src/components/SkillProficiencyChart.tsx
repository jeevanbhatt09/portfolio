import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { SkillCategory, SkillItem } from '../types/portfolio';

interface SkillProficiencyChartProps {
  skills: SkillItem[];
  allSkills: SkillItem[];
  selectedCategory: 'All' | SkillCategory;
  onSelectCategory: (category: 'All' | SkillCategory) => void;
  minYears: number;
}

const CATEGORY_ORDER: SkillCategory[] = [
  'Development',
  'Design',
  'Video and Content',
  'Professional',
];

function inferProficiency(skill: SkillItem): number {
  if (typeof skill.proficiencyLevel === 'number' && !Number.isNaN(skill.proficiencyLevel)) {
    return Math.max(0, Math.min(100, Math.round(skill.proficiencyLevel)));
  }
  const label = (skill.proficiency || '').toLowerCase();
  if (label.includes('expert') || label.includes('core')) return 90;
  if (label.includes('strong') || label.includes('advanced')) return 84;
  if (label.includes('intermediate')) return 72;
  if (label.includes('explor') || label.includes('beginner')) return 56;
  return 75;
}

function inferYears(skill: SkillItem): number {
  if (typeof skill.experienceYears === 'number' && !Number.isNaN(skill.experienceYears)) {
    return Math.max(0, skill.experienceYears);
  }
  return 1;
}

export function SkillProficiencyChart({
  skills,
  allSkills,
  selectedCategory,
  onSelectCategory,
  minYears,
}: SkillProficiencyChartProps) {
  const [viewMode, setViewMode] = useState<'category' | 'skill'>('category');
  const [sortBy, setSortBy] = useState<'proficiency' | 'experience'>('proficiency');
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null);

  const enrichedSkills = useMemo(
    () =>
      skills.map((skill) => ({
        ...skill,
        level: inferProficiency(skill),
        years: inferYears(skill),
      })),
    [skills],
  );

  const categoryBreakdown = useMemo(() => {
    const filteredByYears = allSkills.filter((s) => inferYears(s) >= minYears);
    return CATEGORY_ORDER.map((category) => {
      const items = filteredByYears.filter((s) => s.category === category);
      const avgLevel =
        items.length > 0
          ? Math.round(items.reduce((acc, item) => acc + inferProficiency(item), 0) / items.length)
          : 0;
      const maxYears =
        items.length > 0 ? Math.max(...items.map((item) => inferYears(item))) : 0;
      const avgYears =
        items.length > 0
          ? Math.round((items.reduce((acc, item) => acc + inferYears(item), 0) / items.length) * 10) / 10
          : 0;
      return {
        category,
        count: items.length,
        avgLevel,
        maxYears,
        avgYears,
      };
    });
  }, [allSkills, minYears]);

  const sortedSkills = useMemo(() => {
    const copy = [...enrichedSkills];
    if (sortBy === 'experience') {
      copy.sort((a, b) => b.years - a.years || b.level - a.level);
    } else {
      copy.sort((a, b) => b.level - a.level || b.years - a.years);
    }
    return copy;
  }, [enrichedSkills, sortBy]);

  const summary = useMemo(() => {
    if (enrichedSkills.length === 0) {
      return { count: 0, avgLevel: 0, maxYears: 0, activeCategories: 0 };
    }
    const avgLevel = Math.round(
      enrichedSkills.reduce((acc, item) => acc + item.level, 0) / enrichedSkills.length,
    );
    const maxYears = Math.max(...enrichedSkills.map((item) => item.years));
    const activeCategories = new Set(enrichedSkills.map((item) => item.category)).size;
    return {
      count: enrichedSkills.length,
      avgLevel,
      maxYears,
      activeCategories,
    };
  }, [enrichedSkills]);

  const activeSkill = useMemo(() => {
    if (!hoveredSkillId) return sortedSkills[0] || null;
    return sortedSkills.find((s) => s.id === hoveredSkillId) || sortedSkills[0] || null;
  }, [hoveredSkillId, sortedSkills]);

  return (
    <section
      aria-label="Skill proficiency breakdown chart"
      className="mt-10 rounded-2xl border border-hairline bg-card p-6 sm:p-8"
    >
      {/* Header & Controls */}
      <div className="flex flex-col gap-5 border-b border-hairline pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-brand">
            Proficiency Breakdown
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-[-0.02em] text-ink sm:text-[1.75rem]">
            Interactive capability distribution
          </h2>
          <p className="mt-1 text-sm text-muted">
            {viewMode === 'category'
              ? 'Select any category bar to cross-filter the skills below.'
              : 'Hover or focus a bar to inspect proficiency and years of hands-on experience.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {viewMode === 'skill' && (
            <div
              role="group"
              aria-label="Sort skills chart"
              className="flex items-center gap-1 rounded-lg border border-hairline bg-surface p-1"
            >
              <button
                type="button"
                onClick={() => setSortBy('proficiency')}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
                  sortBy === 'proficiency'
                    ? 'bg-card text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                By Level
              </button>
              <button
                type="button"
                onClick={() => setSortBy('experience')}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium transition-colors ${
                  sortBy === 'experience'
                    ? 'bg-card text-ink'
                    : 'text-muted hover:text-ink'
                }`}
              >
                By Years
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="Chart view mode"
            className="flex items-center gap-1 rounded-lg border border-hairline bg-surface p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('category')}
              className={`min-h-[34px] rounded-md px-3.5 text-xs font-semibold transition-colors ${
                viewMode === 'category'
                  ? 'bg-[#FFC928] text-[#0B0D10]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              By Category
            </button>
            <button
              type="button"
              onClick={() => setViewMode('skill')}
              className={`min-h-[34px] rounded-md px-3.5 text-xs font-semibold transition-colors ${
                viewMode === 'skill'
                  ? 'bg-[#FFC928] text-[#0B0D10]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              By Skill
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Row */}
      <dl className="grid grid-cols-2 gap-6 border-b border-hairline py-6 sm:grid-cols-4">
        <div>
          <dt className="text-xs font-medium text-muted">Skills Shown</dt>
          <dd className="mt-1 font-display text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-3xl">
            {summary.count}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted">Avg. Proficiency</dt>
          <dd className="mt-1 font-display text-2xl font-bold tracking-tight text-accent-brand tabular-nums sm:text-3xl">
            {summary.avgLevel}%
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted">Peak Experience</dt>
          <dd className="mt-1 font-display text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-3xl">
            {summary.maxYears} {summary.maxYears === 1 ? 'yr' : 'yrs'}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted">Active Domains</dt>
          <dd className="mt-1 font-display text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-3xl">
            {summary.activeCategories}
          </dd>
        </div>
      </dl>

      {/* Chart Body */}
      <div className="mt-6">
        {viewMode === 'category' ? (
          <div className="space-y-4">
            {categoryBreakdown.map((row, idx) => {
              const isSelected = selectedCategory === row.category;
              const isDimmed = selectedCategory !== 'All' && !isSelected;

              return (
                <button
                  key={row.category}
                  type="button"
                  onClick={() => onSelectCategory(isSelected ? 'All' : row.category)}
                  aria-pressed={isSelected}
                  className={`group block w-full rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? 'border-[#FFC928] bg-surface'
                      : 'border-hairline bg-surface/50 hover:border-[#FFC928]/60 hover:bg-surface'
                  } ${isDimmed ? 'opacity-55 hover:opacity-100' : ''}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-base font-bold text-ink">
                        {row.category}
                      </span>
                      <span className="text-xs text-muted tabular-nums">
                        {row.count} {row.count === 1 ? 'skill' : 'skills'}
                        {row.count > 0 && (
                          <>
                            <span className="mx-1.5 opacity-50" aria-hidden="true">·</span>
                            <span>avg {row.avgYears} yrs</span>
                          </>
                        )}
                      </span>
                    </div>
                    <span className="font-display text-lg font-bold text-ink tabular-nums">
                      {row.avgLevel}%
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-hairline/70">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: row.avgLevel / 100 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`h-full w-full origin-left rounded-full ${
                        isSelected || selectedCategory === 'All'
                          ? 'bg-[#FFC928]'
                          : 'bg-ink/40'
                      }`}
                    />
                  </div>
                </button>
              );
            })}

            {/* Scale Axis */}
            <div className="flex justify-between px-1 pt-1 text-[11px] font-medium text-muted tabular-nums">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Active readout bar */}
            {activeSkill && (
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-hairline bg-surface px-5 py-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-accent-brand">
                    {activeSkill.category}
                    {activeSkill.proficiency ? ` · ${activeSkill.proficiency}` : ''}
                  </p>
                  <h3 className="mt-0.5 truncate font-display text-lg font-bold text-ink">
                    {activeSkill.name}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-muted">{activeSkill.description}</p>
                </div>
                <div className="flex shrink-0 items-baseline gap-5">
                  <div className="text-right">
                    <p className="text-[11px] font-medium text-muted">Proficiency</p>
                    <p className="font-display text-2xl font-bold text-accent-brand tabular-nums">
                      {activeSkill.level}%
                    </p>
                  </div>
                  <div className="border-l border-hairline pl-5 text-right">
                    <p className="text-[11px] font-medium text-muted">Experience</p>
                    <p className="font-display text-2xl font-bold text-ink tabular-nums">
                      {activeSkill.years} {activeSkill.years === 1 ? 'yr' : 'yrs'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Horizontal Ranked Skill Bars */}
            {sortedSkills.length > 0 ? (
              <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                {sortedSkills.map((skill, idx) => {
                  const isFocused = activeSkill?.id === skill.id;
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onMouseEnter={() => setHoveredSkillId(skill.id)}
                      onFocus={() => setHoveredSkillId(skill.id)}
                      onClick={() => setHoveredSkillId(skill.id)}
                      className={`group grid w-full grid-cols-12 items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                        isFocused ? 'bg-surface' : 'hover:bg-surface/60'
                      }`}
                    >
                      <span className="col-span-5 truncate text-sm font-medium text-ink sm:col-span-3">
                        {skill.name}
                      </span>

                      <div className="col-span-4 h-2.5 overflow-hidden rounded-full bg-hairline/70 sm:col-span-6">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: skill.level / 100 }}
                          transition={{
                            duration: 0.45,
                            delay: Math.min(idx * 0.02, 0.25),
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className={`h-full w-full origin-left rounded-full transition-opacity ${
                            isFocused ? 'bg-[#FFC928]' : 'bg-[#FFC928]/70 group-hover:bg-[#FFC928]'
                          }`}
                        />
                      </div>

                      <span className="col-span-3 text-right text-xs font-medium text-muted tabular-nums">
                        <span className="font-semibold text-ink">{skill.level}%</span>
                        <span className="mx-1 opacity-50" aria-hidden="true">·</span>
                        <span>{skill.years}y</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted">
                No skills match the selected experience and category filters.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
