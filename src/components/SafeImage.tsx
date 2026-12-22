import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { isMediaRef, sanitizeUrl } from '../utils/urlHelpers';
import { resolveMediaUrl } from '../firebase/media';

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: SafeImageProps) {
  const safeSrc = sanitizeUrl(src);
  const needsResolve = isMediaRef(safeSrc);

  const [resolvedSrc, setResolvedSrc] = useState<string>(() => (needsResolve ? '' : safeSrc));
  const [resolving, setResolving] = useState<boolean>(needsResolve);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (!safeSrc) {
      setResolvedSrc('');
      setResolving(false);
      return;
    }
    if (!isMediaRef(safeSrc)) {
      setResolvedSrc(safeSrc);
      setResolving(false);
      return;
    }

    let cancelled = false;
    setResolving(true);
    resolveMediaUrl(safeSrc).then((url) => {
      if (cancelled) return;
      if (url) {
        setResolvedSrc(url);
      } else {
        setResolvedSrc('');
        setFailed(true);
      }
      setResolving(false);
    });
    return () => {
      cancelled = true;
    };
  }, [safeSrc]);

  if (resolving) {
    return (
      <div
        className={`animate-pulse bg-surface ${className}`}
        role="img"
        aria-label={alt}
      />
    );
  }

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface via-card to-surface p-6 text-center text-muted ${className}`}
        role="img"
        aria-label={alt}
      >
        <Layers className="mb-2 h-8 w-8 opacity-40" aria-hidden="true" />
        {fallbackTitle && (
          <span className="max-w-[20ch] font-display text-sm font-semibold text-ink/70">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={loading === 'eager' ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
