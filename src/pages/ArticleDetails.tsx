import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Link2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useToast } from '../context/ToastContext';
import { SafeImage } from '../components/SafeImage';
import { LoadingSpinner } from '../components/Loading';
import { PageTransition, Reveal, EDITORIAL_EASE } from '../components/PageTransition';
import { useSEO } from '../hooks/useSEO';

/**
 * Safely renders structured plain-text / markdown-lite content into React JSX nodes
 * without ever injecting raw HTML. Supports ## headings, ### subheadings, - bullet lists,
 * > blockquotes, and blank-line paragraphs.
 */
function ArticleBody({ content }: { content: string }) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6 text-base leading-[1.78] text-ink/90 sm:text-[17px]">
      {blocks.map((block, i) => {
        if (block.startsWith('### ')) {
          return (
            <h3 key={i} className="pt-3 font-display text-xl font-bold tracking-tight text-ink">
              {block.slice(4)}
            </h3>
          );
        }
        if (block.startsWith('## ')) {
          return (
            <h2 key={i} className="pt-5 font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
              {block.slice(3)}
            </h2>
          );
        }
        if (block.startsWith('> ')) {
          return (
            <blockquote
              key={i}
              className="rounded-xl border border-hairline bg-surface px-6 py-5 font-display text-lg font-medium leading-relaxed text-ink"
            >
              {block.replace(/^>\s?/gm, '')}
            </blockquote>
          );
        }
        const lines = block.split('\n');
        if (lines.every((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))) {
          return (
            <ul key={i} className="space-y-2.5 pl-1">
              {lines.map((line, li) => (
                <li key={li} className="flex items-start gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/70" aria-hidden="true" />
                  <span>{line.trim().slice(2)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{block}</p>;
      })}
    </div>
  );
}

export function ArticleDetails() {
  const { slug } = useParams<{ slug: string }>();
  const { articles, loading, profile } = usePortfolio();
  const { showToast } = useToast();
  const [copiedLink, setCopiedLink] = useState(false);

  const article = articles.find((a) => a.slug === slug && a.published);

  useSEO({
    title: article ? article.title : 'Article',
    description: article?.excerpt,
    type: 'article',
    image: article?.coverImageUrl,
  });

  if (loading && !article) {
    return <LoadingSpinner label="Loading article..." />;
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Article not found</h1>
        <p className="mt-3 text-base text-muted">
          This article may have been unpublished, renamed, or removed.
        </p>
        <Link
          to="/blog"
          className="contact-gradient-btn mt-7 min-h-[44px] gap-2 px-7 py-2.5 text-xs"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Blog
        </Link>
      </div>
    );
  }

  const related = articles
    .filter((a) => a.published && a.id !== article.id)
    .slice(0, 2);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast('Article link copied to clipboard.', 'success');
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('Copy the URL from your browser address bar.', 'info');
    }
  };

  return (
    <PageTransition className="bg-canvas py-10 sm:py-14 lg:py-20">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/blog"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Articles
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
            <span className="font-medium text-accent-brand">{article.category}</span>
            {article.displayDate && (
              <>
                <span aria-hidden="true">·</span>
                <span>{article.displayDate}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readTimeMinutes || 1} min read</span>
          </div>

          <h1 className="mt-3 font-display text-2xl font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl">
            {article.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-muted sm:mt-5 sm:text-lg">{article.excerpt}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-hairline py-4 text-sm">
            <span className="text-muted">
              By <span className="font-medium text-ink">{profile.name}</span>
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline bg-card px-4 text-xs font-medium text-ink transition-colors hover:border-ink/60"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5" />}
              {copiedLink ? 'Link Copied' : 'Copy Link'}
            </button>
          </div>
        </header>

        {article.coverImageUrl && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_EASE }}
            className="mt-9 overflow-hidden rounded-[24px] border border-hairline bg-card"
          >
            <SafeImage
              src={article.coverImageUrl}
              alt={article.title}
              fallbackTitle={article.title}
              loading="eager"
              className="aspect-[16/9] w-full object-cover"
            />
          </motion.div>
        )}

        <Reveal className="mt-12">
          <ArticleBody content={article.content} />
        </Reveal>

        {article.tags.length > 0 && (
          <div className="mt-12 border-t border-hairline pt-6 text-sm text-muted">
            <span className="font-medium text-ink">Topics: </span>
            {article.tags.join(' · ')}
          </div>
        )}

        {related.length > 0 && (
          <section className="mt-16 border-t border-hairline pt-12">
            <h2 className="font-display text-2xl font-bold text-ink">More Articles</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/blog/${item.slug}`}
                  className="group rounded-[24px] border border-hairline bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/55"
                >
                  <p className="text-xs font-medium text-accent-brand">
                    {item.category}
                    <span className="mx-2 text-muted/60" aria-hidden="true">·</span>
                    <span className="text-muted tabular-nums">{item.readTimeMinutes || 1} min read</span>
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-muted">{item.excerpt}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PageTransition>
  );
}
