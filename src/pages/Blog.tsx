import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X, BookOpen } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { SafeImage } from '../components/SafeImage';
import { CardSkeletonGrid } from '../components/Loading';
import { PageTransition, EDITORIAL_EASE, SAFE_VIEWPORT } from '../components/PageTransition';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';

export function Blog() {
  useSEO({
    title: 'Blog & Articles',
    description:
      'Articles, engineering notes, and design lessons written by Jeevan Bhatt on web development, Android, education, and creative technology.',
  });

  const { articles, loading } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.published),
    [articles],
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedArticles.map((a) => a.category).filter(Boolean)));
    return ['All', ...unique];
  }, [publishedArticles]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedArticles.filter((article) => {
      const matchesCat = selectedCategory === 'All' || article.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [publishedArticles, selectedCategory, searchQuery]);

  return (
    <PageTransition className="bg-canvas py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Writing"
          title="Blog &amp; Articles"
          description="Practical notes on software engineering, Android development, product design, and lessons from building Novica Labs."
        />

        {/* Filters & Search */}
        <div className="mt-8 flex flex-col gap-4 border-y border-hairline py-4 sm:mt-10 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter articles by category">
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
                      layoutId="blog-cat-pill"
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

          <div className="relative w-full lg:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles or tags..."
              aria-label="Search articles"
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

        {/* Articles Grid */}
        <div className="mt-10">
          {loading ? (
            <CardSkeletonGrid count={3} />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-hairline bg-card px-6 py-20 text-center">
              <BookOpen className="mx-auto mb-3 h-9 w-9 text-muted/60" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-ink">No articles found</h2>
              <p className="mt-2 text-sm text-muted">
                {publishedArticles.length === 0
                  ? 'New articles will be published here soon.'
                  : 'Try clearing your search or switching categories.'}
              </p>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
              {filtered.map((article, idx) => (
                <motion.article
                  layout
                  key={article.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  viewport={SAFE_VIEWPORT}
                  transition={{ duration: 0.44, delay: Math.min(idx * 0.05, 0.24), ease: EDITORIAL_EASE }}
                  className={`group flex flex-col overflow-hidden rounded-[24px] border border-hairline bg-card transition-all duration-300 hover:-translate-y-1 hover:border-ink/55 ${
                    idx === 0 && filtered.length >= 2 && selectedCategory === 'All' && !searchQuery
                      ? 'md:col-span-2 md:grid md:grid-cols-12'
                      : ''
                  }`}
                >
                  <Link
                    to={`/blog/${article.slug}`}
                    className={`block overflow-hidden bg-surface ${
                      idx === 0 && filtered.length >= 2 && selectedCategory === 'All' && !searchQuery
                        ? 'aspect-[16/9] md:col-span-6 md:aspect-auto md:h-full'
                        : 'aspect-[16/10]'
                    }`}
                  >
                    <SafeImage
                      src={article.coverImageUrl}
                      alt={article.title}
                      fallbackTitle={article.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div
                    className={`flex flex-1 flex-col justify-between p-6 ${
                      idx === 0 && filtered.length >= 2 && selectedCategory === 'All' && !searchQuery
                        ? 'md:col-span-6 md:p-8'
                        : ''
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted">
                        <span className="text-accent-brand">{article.category}</span>
                        {article.displayDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{article.displayDate}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{article.readTimeMinutes || 1} min read</span>
                      </div>

                      <h2
                        className={`mt-3 font-display font-bold tracking-tight text-ink ${
                          idx === 0 && filtered.length >= 2 && selectedCategory === 'All' && !searchQuery
                            ? 'text-2xl lg:text-3xl'
                            : 'text-xl'
                        }`}
                      >
                        <Link
                          to={`/blog/${article.slug}`}
                          className="transition-colors hover:text-accent-brand"
                        >
                          {article.title}
                        </Link>
                      </h2>

                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
                        {article.excerpt}
                      </p>

                      {article.tags.length > 0 && (
                        <p className="mt-4 text-xs text-muted">{article.tags.slice(0, 4).join(' · ')}</p>
                      )}
                    </div>

                    <div className="mt-6 border-t border-hairline pt-4">
                      <Link
                        to={`/blog/${article.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors group-hover:text-accent-brand"
                      >
                        Read Article
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
