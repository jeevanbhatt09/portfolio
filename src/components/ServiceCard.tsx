import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ServiceItem } from '../types/portfolio';
import { IconByName } from './IconByName';
import { EDITORIAL_EASE } from './PageTransition';

export function ServiceCard({ service, index = 0 }: { service: ServiceItem; index?: number }) {
  const num = String(index + 1).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.44, delay: Math.min(index * 0.05, 0.25), ease: EDITORIAL_EASE }}
      className="group flex flex-col justify-between rounded-[24px] border border-hairline bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/55 sm:p-7"
    >
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-transform duration-300 group-hover:scale-105 group-hover:border-ink/40">
            <IconByName name={service.icon} className="h-5 w-5" />
          </div>
          <span className="font-display text-xs font-medium tracking-[0.14em] text-muted tabular-nums">
            {num}
          </span>
        </div>

        <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink">
          {service.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          {service.description}
        </p>

        {service.deliverables && service.deliverables.length > 0 && (
          <ul className="mt-5 space-y-1.5 border-t border-hairline pt-4 text-xs text-muted">
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1 w-1 shrink-0 rounded-full bg-ink/70" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 pt-2">
        <Link
          to={`/contact?subject=${encodeURIComponent(`Inquiry: ${service.title}`)}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition-colors hover:text-accent-brand"
        >
          Start a Conversation
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </motion.div>
  );
}
