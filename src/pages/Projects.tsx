import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { ProjectCard } from '../components/ProjectCard';
import { CardSkeletonGrid } from '../components/Loading';
import { PageTransition } from '../components/PageTransition';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';

export function Projects() {
  useSEO({
    title: 'Projects',
    description:
      'Explore Jeevan Bhatt’s projects including Novica Labs, Android apps, Nova Clips, web development, graphic design, and video editing.',
  });

  const { projects, loading } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCategory = selectedCategory === 'All' || project.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <PageTransition className="bg-canvas py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Portfolio"
          title="Projects &amp; Case Studies"
          description="Web platforms, Android apps, brand identities, and video editing projects — searchable and filterable by discipline."
        />

        {/* Controls Bar */}
        <div className="mt-8 flex flex-col gap-4 border-y border-hairline py-4 sm:mt-10 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Interactive Category Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter projects by category">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative min-h-[42px] shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    active ? 'text-canvas' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-cat-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-ink"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects or tech..."
              aria-label="Search projects"
              className="min-h-[42px] w-full rounded-full border border-hairline bg-card pl-10 pr-9 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Results Count */}
        <p className="mt-6 text-xs text-muted tabular-nums">
          Showing {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </p>

        {/* Project Grid */}
        <div className="mt-6">
          {loading ? (
            <CardSkeletonGrid count={6} />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-card px-6 py-16 text-center">
              <p className="font-display text-lg font-semibold text-ink">No matching projects</p>
              <p className="mt-2 text-sm text-muted">
                Try clearing your search term or selecting a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 rounded-lg border border-hairline px-4 py-2 text-sm font-medium text-ink hover:bg-surface"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((project, idx) => (
                  <ProjectCard key={project.id} project={project} index={idx} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
