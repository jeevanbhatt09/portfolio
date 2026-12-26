import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, ExternalLink, X } from 'lucide-react';
import { SectionTitle } from '../components/SectionTitle';
import { SafeImage } from '../components/SafeImage';
import { LoadingSpinner } from '../components/Loading';
import { PageTransition, EDITORIAL_EASE, SAFE_VIEWPORT } from '../components/PageTransition';
import { usePortfolio } from '../context/PortfolioContext';
import { useSEO } from '../hooks/useSEO';
import { sanitizeUrl } from '../utils/urlHelpers';
import type { AchievementItem } from '../types/portfolio';

export function Achievements() {
  useSEO({
    title: 'Certificates & Achievements',
    description:
      'Verified certificates, milestones, and achievements published by Jeevan Bhatt.',
  });

  const { achievements, loading } = usePortfolio();
  const [selected, setSelected] = useState<AchievementItem | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <PageTransition className="bg-canvas py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionTitle
          as="h1"
          eyebrow="Recognition"
          title="Certificates &amp; Achievements"
          description="Verified certificates, courses, and key milestones."
        />

        {loading ? (
          <LoadingSpinner label="Loading achievements..." />
        ) : achievements.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-hairline bg-card px-6 py-20 text-center">
            <Award className="mx-auto mb-4 h-10 w-10 text-muted/60" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-ink">
              Certificates coming soon
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Verified certificates and recognition milestones will appear here as they are published.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {achievements.map((item, idx) => {
              const credentialHref = sanitizeUrl(item.credentialUrl);
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={SAFE_VIEWPORT}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.24), ease: EDITORIAL_EASE }}
                  className="group flex flex-col overflow-hidden rounded-[24px] border border-hairline bg-card transition-all duration-300 hover:-translate-y-1 hover:border-ink/55"
                >
                  {item.imageUrl && (
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="block w-full overflow-hidden bg-surface"
                    >
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </button>
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-medium text-muted">
                        <span className="text-accent-brand">{item.issuer}</span>
                        {item.date && (
                          <>
                            <span className="mx-2 opacity-50" aria-hidden="true">·</span>
                            <span>{item.date}</span>
                          </>
                        )}
                      </p>
                      <h2 className="mt-2 font-display text-xl font-bold text-ink">{item.title}</h2>
                      {item.description && (
                        <p className="mt-2.5 text-sm leading-relaxed text-muted">
                          {item.description}
                        </p>
                      )}
                    </div>
                    {credentialHref && (
                      <div className="mt-5 border-t border-hairline pt-4">
                        <a
                          href={credentialHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent-brand"
                        >
                          View Credential
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Certificate Lightbox */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close certificate preview"
              className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#121316] text-white hover:border-white/70"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#191D23]"
            >
              <SafeImage
                src={selected.imageUrl}
                alt={selected.title}
                className="max-h-[75vh] w-auto object-contain"
              />
              <div className="border-t border-white/10 p-5 text-white">
                <p className="text-xs text-[#D7E2EA]/80">
                  {selected.issuer}
                  {selected.date ? ` · ${selected.date}` : ''}
                </p>
                <h3 className="mt-1 font-display text-lg font-bold">{selected.title}</h3>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
