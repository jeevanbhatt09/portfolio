import { useMemo, useState } from 'react';
import { SectionTitle } from '../components/SectionTitle';
import { SkillCard } from '../components/SkillCard';
import { SkillProficiencyChart } from '../components/SkillProficiencyChart';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';
import type { SkillCategory } from '../types/portfolio';

const CATEGORIES: ('All' | SkillCategory)[] = [
  'All',
  'Development',
  'Design',
  'Video and Content',
  'Professional',
];

const EXPERIENCE_FILTERS = [
  { label: 'All Years', min: 0 },
  { label: '1+ yr', min: 1 },
  { label: '2+ yrs', min: 2 },
  { label: '3+ yrs', min: 3 },
  { label: '4+ yrs', min: 4 },
];

export function Skills() {
  useSEO({
    title: 'Skills & Expertise',
    description:
      'Explore Jeevan Bhatt’s skills in development, UI/UX & graphic design, video editing, content creation, and teaching.',
  });

  const { skills } = usePortfolio();
  const [selected, setSelected] = useState<'All' | SkillCategory>('All');
  const [minYears, setMinYears] = useState<number>(0);

  const yearsFiltered = useMemo(() => {
    if (minYears <= 0) return skills;
    return skills.filter((s) => (typeof s.experienceYears === 'number' ? s.experienceYears : 1) >= minYears);
  }, [skills, minYears]);

  const filtered = useMemo(() => {
    if (selected === 'All') return yearsFiltered;
    return yearsFiltered.filter((s) => s.category === selected);
  }, [yearsFiltered, selected]);

  const resetFilters = () => {
    setSelected('All');
    setMinYears(0);
  };

  return (
    <div className="bg-canvas py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Capabilities"
          title="Skills &amp; Expertise"
          description="Grouped across engineering, visual design, video storytelling, and core professional strengths — filter by discipline or years of hands-on experience."
        />

        {/* Category & Experience Year Filters */}
        <div className="mt-10 flex flex-col gap-4 border-y border-hairline py-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter skills by category"
          >
            {CATEGORIES.map((category) => {
              const active = selected === category;
              const count =
                category === 'All'
                  ? yearsFiltered.length
                  : yearsFiltered.filter((s) => s.category === category).length;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelected(category)}
                  className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#FFC928] text-[#0B0D10]'
                      : 'bg-surface text-muted hover:text-ink'
                  }`}
                >
                  {category}
                  <span className={`ml-2 text-xs tabular-nums ${active ? 'text-[#0B0D10]/70' : 'text-muted/70'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter skills by minimum years of experience"
          >
            <span className="mr-1.5 text-xs font-medium text-muted">Experience:</span>
            {EXPERIENCE_FILTERS.map((opt) => {
              const active = minYears === opt.min;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setMinYears(opt.min)}
                  className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                    active
                      ? 'border-[#FFC928] bg-[#FFC928]/15 text-accent-brand'
                      : 'border-hairline bg-card text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Proficiency Breakdown Chart */}
        <SkillProficiencyChart
          skills={filtered}
          allSkills={skills}
          selectedCategory={selected}
          onSelectCategory={setSelected}
          minYears={minYears}
        />

        {/* Grid Header */}
        <div className="mt-14 flex items-end justify-between gap-4 border-b border-hairline pb-4">
          <h2 className="font-display text-xl font-bold tracking-tight text-ink">
            {selected === 'All' ? 'All Matching Skills' : selected}
          </h2>
          <span className="text-xs font-medium text-muted tabular-nums">
            Showing {filtered.length} of {skills.length}
          </span>
        </div>

        {/* Grid */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((skill, idx) => (
            <SkillCard key={skill.id} skill={skill} index={idx} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="mt-10 rounded-2xl border border-hairline bg-card p-12 text-center">
            <p className="text-sm text-muted">
              No skills match the selected category and experience filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-hairline bg-surface px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-[#FFC928]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
