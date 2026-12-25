import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';
import { PageTransition } from '../components/PageTransition';

export function NotFound() {
  useSEO({
    title: 'Page Not Found',
    noIndex: true,
  });

  return (
    <PageTransition className="flex min-h-[70vh] items-center justify-center bg-canvas px-6 py-24">
      <div className="max-w-md text-center">
        <p className="font-display text-sm font-semibold tracking-wider text-accent-brand tabular-nums">
          404 Error
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="contact-gradient-btn mt-8 min-h-[44px] gap-2 px-7 py-2.5 text-xs"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return Home
        </Link>
      </div>
    </PageTransition>
  );
}
