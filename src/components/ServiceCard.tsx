import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ServiceItem } from '../types/portfolio';
import { IconByName } from './IconByName';

export function ServiceCard({ service, index = 0 }: { service: ServiceItem; index?: number }) {
  const num = String(index + 1).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.05, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col justify-between rounded-2xl border border-hairline bg-card p-6 transition-colors duration-200 hover:border-[#FFC928]/60 sm:p-7"
    >
      <div>
        <div className="flex items-center justify-between gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-accent-brand">
            <IconByName name={service.icon} className="h-5 w-5" />
          </div>
          <span className="font-display text-sm font-semibold text-muted tabular-nums">
            {num}.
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
                <span className="h-1 w-1 shrink-0 rounded-full bg-[#FFC928]" aria-hidden="true" />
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
