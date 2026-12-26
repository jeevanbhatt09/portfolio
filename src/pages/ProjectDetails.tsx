import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Github, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeImage } from '../components/SafeImage';
import { LoadingSpinner } from '../components/Loading';
import { PageTransition, Reveal, EDITORIAL_EASE } from '../components/PageTransition';
import { useSEO } from '../hooks/useSEO';
import { sanitizeUrl } from '../utils/urlHelpers';

export function ProjectDetails() {
  const { slug } = useParams<{ slug: string }>();
  const { projects, loading } = usePortfolio();
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const project = projects.find((p) => p.slug === slug);

  useSEO({
    title: project ? project.title : 'Project Details',
    description: project?.shortDescription,
    image: project?.thumbnailUrl,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (loading && !project) {
    return <LoadingSpinner label="Loading project details..." />;
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-28 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Project not found</h1>
        <p className="mt-3 text-base text-muted">
          This project may have been renamed or removed from the portfolio.
        </p>
        <Link
          to="/projects"
          className="contact-gradient-btn mt-7 min-h-[44px] gap-2 px-7 py-2.5 text-xs"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const liveHref = sanitizeUrl(project.liveUrl);
  const githubHref = sanitizeUrl(project.githubUrl);
  const gallery =
    project.galleryUrls && project.galleryUrls.length > 0
      ? project.galleryUrls
      : project.thumbnailUrl
        ? [project.thumbnailUrl]
        : [];

  return (
    <PageTransition className="bg-canvas py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/projects"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Projects
        </Link>

        {/* Header */}
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted">
            <span className="font-medium text-accent-brand">{project.category}</span>
            {project.displayDate && (
              <>
                <span aria-hidden="true">·</span>
                <span>{project.displayDate}</span>
              </>
            )}
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            {project.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted sm:mt-5 sm:text-lg">
            {project.shortDescription}
          </p>

          {(liveHref || githubHref) && (
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              {liveHref && (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-gradient-btn min-h-[44px] gap-2 px-7 py-2.5 text-xs"
                >
                  Live Project
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-hairline bg-card px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  Source Code
                </a>
              )}
            </div>
          )}
        </header>

        {/* Hero Image */}
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_EASE }}
          className="mt-10 overflow-hidden rounded-[24px] border border-hairline bg-card"
        >
          <button
            type="button"
            onClick={() => project.thumbnailUrl && setLightboxImage(project.thumbnailUrl)}
            className="block w-full cursor-zoom-in text-left"
          >
            <SafeImage
              src={project.thumbnailUrl}
              alt={`${project.title} main visual`}
              fallbackTitle={project.title}
              loading="eager"
              className="aspect-[16/9] w-full object-cover transition-transform duration-500 hover:scale-[1.015]"
            />
          </button>
        </motion.div>

        {/* Details Grid */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <Reveal className="space-y-10 lg:col-span-8">
            {project.overview && (
              <section>
                <h2 className="font-display text-2xl font-bold text-ink">Overview</h2>
                <p className="mt-3 text-base leading-relaxed text-muted">{project.overview}</p>
              </section>
            )}

            {project.objectives && (
              <section className="border-t border-hairline pt-8">
                <h2 className="font-display text-2xl font-bold text-ink">Objectives</h2>
                <p className="mt-3 text-base leading-relaxed text-muted">{project.objectives}</p>
              </section>
            )}

            {project.contribution && (
              <section className="border-t border-hairline pt-8">
                <h2 className="font-display text-2xl font-bold text-ink">My Contribution</h2>
                <p className="mt-3 text-base leading-relaxed text-muted">{project.contribution}</p>
              </section>
            )}

            {project.features && project.features.length > 0 && (
              <section className="border-t border-hairline pt-8">
                <h2 className="font-display text-2xl font-bold text-ink">Key Features</h2>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 rounded-xl border border-hairline bg-card p-4 text-sm text-ink/90"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/70" aria-hidden="true" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {project.challenges && (
              <section className="border-t border-hairline pt-8">
                <h2 className="font-display text-2xl font-bold text-ink">Challenges &amp; Learnings</h2>
                <p className="mt-3 text-base leading-relaxed text-muted">{project.challenges}</p>
              </section>
            )}
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-4">
            <div className="sticky top-24 space-y-6 rounded-[24px] border border-hairline bg-card p-6">
              <div>
                <h3 className="text-xs font-medium text-muted">Category</h3>
                <p className="mt-1 font-display text-base font-semibold text-ink">{project.category}</p>
              </div>
              {project.displayDate && (
                <div className="border-t border-hairline pt-4">
                  <h3 className="text-xs font-medium text-muted">Status / Date</h3>
                  <p className="mt-1 text-sm text-ink">{project.displayDate}</p>
                </div>
              )}
              {project.techStack.length > 0 && (
                <div className="border-t border-hairline pt-4">
                  <h3 className="text-xs font-medium text-muted">Technologies</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {project.techStack.join(' · ')}
                  </p>
                </div>
              )}
              <div className="border-t border-hairline pt-4">
                <Link
                  to={`/contact?subject=${encodeURIComponent(`Question about ${project.title}`)}`}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-hairline px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/60 hover:bg-surface"
                >
                  Discuss this project
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Screenshots Gallery */}
        {gallery.length > 1 && (
          <section className="mt-16 border-t border-hairline pt-14">
            <h2 className="font-display text-2xl font-bold text-ink">Screenshots</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setLightboxImage(imgUrl)}
                  className="group overflow-hidden rounded-xl border border-hairline bg-card text-left"
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    fallbackTitle={`${project.title} ${idx + 1}`}
                    className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/90 p-4 backdrop-blur-sm"
            onClick={() => setLightboxImage(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              aria-label="Close preview"
              className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#121316] text-white hover:border-white/70"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="max-h-[90vh] max-w-5xl overflow-hidden rounded-xl border border-white/15"
              onClick={(e) => e.stopPropagation()}
            >
              <SafeImage
                src={lightboxImage}
                alt={`${project.title} full view`}
                className="max-h-[85vh] w-auto object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
