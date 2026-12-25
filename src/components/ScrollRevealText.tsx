import { useEffect, useMemo, useRef } from 'react';

interface ScrollRevealTextProps {
  text: string;
  className?: string;
}

export function ScrollRevealText({ text, className = '' }: ScrollRevealTextProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);

  const words = useMemo(() => {
    const rawWords = text.trim().split(/\s+/).filter(Boolean);
    let globalIdx = 0;
    return rawWords.map((word) => {
      const chars = Array.from(word).map((ch) => ({
        char: ch,
        index: globalIdx++,
      }));
      // Count space gap in reveal progression for natural reading cadence
      globalIdx += 1;
      return { word, chars };
    });
  }, [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const charNodes = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal-char]'));
    if (charNodes.length === 0) return;

    if (prefersReduced) {
      charNodes.forEach((node) => {
        node.style.opacity = '1';
      });
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight;
      const start = viewH * 0.85;
      const end = viewH * 0.22;
      const totalHeight = rect.height + (start - end);
      const scrolled = start - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / Math.max(1, totalHeight)));
      const total = charNodes.length;

      for (let i = 0; i < total; i += 1) {
        const charProgress = i / total;
        const charStart = Math.max(0, charProgress - 0.1);
        const charEnd = Math.min(1, charProgress + 0.05);
        let opacity = 0.2;
        if (progress >= charEnd) {
          opacity = 1;
        } else if (progress > charStart) {
          opacity = 0.2 + (0.8 * (progress - charStart)) / (charEnd - charStart);
        }
        charNodes[i].style.opacity = opacity.toFixed(3);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [text]);

  return (
    <p ref={containerRef} className={className} aria-label={text}>
      {words.map((item, wIdx) => (
        <span key={`${wIdx}-${item.word}`} className="inline-flex whitespace-nowrap" aria-hidden="true">
          {item.chars.map(({ char, index }) => (
            <span
              key={index}
              data-reveal-char
              style={{ opacity: 0.2 }}
              className="inline-block transition-opacity duration-75"
            >
              {char}
            </span>
          ))}
          {wIdx < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </p>
  );
}
