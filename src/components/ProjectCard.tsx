import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { SafeImage } from './SafeImage';
import { EDITORIAL_EASE, SAFE_VIEWPORT } from './PageTransition';

interface ProjectCardProps {
  project: ProjectItem;
  index?: number;
  featuredWide?: boolean;
}

export function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={SAFE_VIEWPORT}
      transition={{ duration: 0.44, delay: Math.min(index * 0.04, 0.2), ease: EDITORIAL_EASE }}
      className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-hairline bg-card transition-all duration-300 hover:-translate-y-1 hover:border-ink/55"
    >
      <Link
        to={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-surface"
      >
        <SafeImage
          src={project.thumbnailUrl}
          alt={`${project.title} preview`}
          fallbackTitle={project.title}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-[0.06em] text-muted">
          <span className="text-ink">{project.category}</span>
          {project.displayDate && (
            <>
              <span className="mx-1.5 opacity-50" aria-hidden="true">·</span>
              <span>{project.displayDate}</span>
            </>
          )}
        </p>

        <h3 className="mt-2 font-display text-lg font-bold leading-snug tracking-[-0.01em] text-ink">
          <Link
            to={`/projects/${project.slug}`}
            className="transition-opacity hover:opacity-75"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-2 flex-1 text-sm font-light leading-relaxed text-muted">
          {project.shortDescription}
        </p>

        <div className="mt-4 border-t border-hairline pt-3.5">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-ink transition-opacity group-hover:opacity-75"
          >
            View Project
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
