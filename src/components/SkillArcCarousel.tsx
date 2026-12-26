import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

interface ArcSkillCard {
  id: string;
  title: string;
  href: string;
}

const CARD_GAP = 26;

const DEFAULT_SKILL_TITLES = [
  'Web Development',
  'App Development',
  'UI/UX Design',
  'Video Editing',
  'Graphic Design',
  'Full-Stack & Cloud',
  'Brand Direction',
  'EdTech & Teaching',
];

export function SkillArcCarousel() {
  const navigate = useNavigate();
  const { services } = usePortfolio();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const scrollTiltRef = useRef(0);
  const mouseTiltXRef = useRef(0);
  const mouseTiltYRef = useRef(0);
  const targetMouseXRef = useRef(0);
  const targetMouseYRef = useRef(0);
  const parallaxYRef = useRef(0);
  const hoveredRef = useRef(false);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const didDragRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const cards = useMemo<ArcSkillCard[]>(() => {
    const seen = new Set<string>();
    const items: ArcSkillCard[] = [];

    DEFAULT_SKILL_TITLES.forEach((title, idx) => {
      const key = title.toLowerCase();
      seen.add(key);
      items.push({ id: `core-${idx}`, title, href: '/skills' });
    });

    services.forEach((svc) => {
      const clean = svc.title.trim();
      const key = clean.toLowerCase();
      if (clean && !seen.has(key) && !key.includes('android application')) {
        seen.add(key);
        items.push({ id: `svc-${svc.id}`, title: clean, href: '/skills' });
      }
    });

    return items;
  }, [services]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;

    const onScroll = () => {
      const nextY = window.scrollY;
      const delta = nextY - lastScrollY;
      lastScrollY = nextY;
      if (!prefersReduced) {
        // Scroll drives dramatic 3D parallax carousel surge + bank tilt
        velocityRef.current += delta * 0.24;
        scrollTiltRef.current = Math.max(-14, Math.min(14, scrollTiltRef.current + delta * 0.14));
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const stageWidth = stage.clientWidth || window.innerWidth;
      const isTiny = stageWidth < 480;
      const isCompact = stageWidth < 640;
      const cardGap = isTiny ? 18 : isCompact ? 22 : CARD_GAP;
      const cardW = isTiny ? 148 : isCompact ? 176 : stageWidth < 1024 ? 244 : 284;
      const cardH = isTiny ? 78 : isCompact ? 92 : stageWidth < 1024 ? 124 : 140;
      const step = cardW + cardGap;
      const totalSpan = step * cards.length;
      const halfSpan = totalSpan / 2;

      // Smoothly interpolate scroll parallax depth & subtle pointer orbit
      smoothScrollY += (lastScrollY - smoothScrollY) * 0.08;
      const scrollRatio = Math.min(1.4, Math.max(0, smoothScrollY / 680));
      parallaxYRef.current = prefersReduced ? 0 : scrollRatio * (isCompact ? -28 : -44);
      const scrollPitch = prefersReduced ? 0 : scrollRatio * 11;

      mouseTiltXRef.current += (targetMouseXRef.current - mouseTiltXRef.current) * 0.07;
      mouseTiltYRef.current += (targetMouseYRef.current - mouseTiltYRef.current) * 0.07;

      if (!draggingRef.current) {
        if (!prefersReduced && !hoveredRef.current) {
          offsetRef.current += 38 * dt;
        }
        offsetRef.current += velocityRef.current;
        velocityRef.current *= 0.91;
        if (Math.abs(velocityRef.current) < 0.04) velocityRef.current = 0;
      }

      scrollTiltRef.current *= 0.9;
      if (Math.abs(scrollTiltRef.current) < 0.04) scrollTiltRef.current = 0;

      const baseOffset = ((offsetRef.current % totalSpan) + totalSpan) % totalSpan;
      const normHalfW = Math.max(isTiny ? 195 : isCompact ? 240 : 360, stageWidth * 0.54);
      const wavePhase = prefersReduced ? 0 : now * 0.0009;

      // Slight stage-wide 3D perspective pitch during scroll & cursor orbit
      const globalRotateX = scrollPitch + mouseTiltYRef.current * -8;
      const globalRotateY = mouseTiltXRef.current * 8;

      for (let i = 0; i < cards.length; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let x = i * step - baseOffset;
        while (x < -halfSpan) x += totalSpan;
        while (x > halfSpan) x -= totalSpan;

        const norm = x / normHalfW;
        const clamped = Math.max(-1.45, Math.min(1.45, norm));
        const absN = Math.abs(clamped);

        // Paradox-style 3D amphitheater depth: outer cards curve forward in Z, bank in Y,
        // and alternate depth planes gently bob out of phase while scrolling
        const depthParity = i % 2 === 0 ? 1 : -1;
        const bobY = prefersReduced ? 0 : Math.sin(wavePhase + i * 1.15) * (isCompact ? 4.5 : 6.5) * depthParity;
        const scrollDriftY = prefersReduced ? 0 : parallaxYRef.current * (0.72 + absN * 0.45);
        const scrollDepthBoost = prefersReduced ? 0 : scrollRatio * Math.pow(absN, 1.3) * (isCompact ? 55 : 95);

        const rotateY = -clamped * 32 + globalRotateY;
        const rotateX = globalRotateX + Math.sin(clamped * Math.PI * 0.6) * 4 * depthParity;
        const rotateZ = Math.max(-10, Math.min(10, clamped * -3.2 + scrollTiltRef.current * 0.32));

        const zCurve = isCompact ? 120 : 185;
        const translateZ = Math.pow(absN, 1.45) * zCurve - (isCompact ? 60 : 95) + depthParity * (isCompact ? 14 : 22) + scrollDepthBoost;
        const translateY = -Math.pow(absN, 1.35) * (isCompact ? 12 : 20) + (isCompact ? 8 : 14) + bobY + scrollDriftY;
        const scale = 0.86 + Math.min(0.24, Math.pow(absN, 1.35) * 0.2);

        const opacity = absN > 1.38 ? 0 : Math.max(0.28, 1 - Math.max(0, absN - 1.06) * 2.4);

        el.style.width = `${cardW}px`;
        el.style.height = `${cardH}px`;
        el.style.marginLeft = `${-cardW / 2}px`;
        el.style.marginTop = `${-cardH / 2}px`;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(10 + absN * 14 + (depthParity > 0 ? 1 : 0)));
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [cards.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    didDragRef.current = false;
    setIsDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (stage && e.pointerType !== 'touch') {
      const rect = stage.getBoundingClientRect();
      targetMouseXRef.current = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      targetMouseYRef.current = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    }

    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) didDragRef.current = true;
    const next = dragStartOffsetRef.current - dx * 1.15;
    velocityRef.current = (next - offsetRef.current) * 0.38;
    offsetRef.current = next;
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        hoveredRef.current = false;
        targetMouseXRef.current = 0;
        targetMouseYRef.current = 0;
      }}
      onPointerCancel={handlePointerUp}
      role="region"
      aria-label="Interactive scrolling skills showcase"
      className={`relative flex h-[142px] w-full touch-pan-y items-center justify-center overflow-hidden [perspective:1100px] [transform-style:preserve-3d] sm:h-[210px] lg:h-[255px] ${
        isDragging ? 'cursor-grabbing select-none' : 'cursor-grab'
      }`}
    >
      {/* Left/right soft edge fade matching active theme canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-30 w-10 bg-gradient-to-r from-[var(--bg)] to-transparent sm:w-28 lg:w-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-30 w-10 bg-gradient-to-l from-[var(--bg)] to-transparent sm:w-28 lg:w-40"
      />

      {cards.map((card, i) => (
        <button
          key={card.id}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          type="button"
          onPointerEnter={() => {
            hoveredRef.current = true;
          }}
          onPointerLeave={() => {
            hoveredRef.current = false;
          }}
          onClick={() => {
            if (!didDragRef.current) {
              navigate(card.href);
            }
          }}
          className="absolute left-1/2 top-1/2 flex items-center justify-center rounded-xl border border-black/10 bg-[#0C0C0C] px-3 text-center text-white shadow-[0_22px_50px_rgba(0,0,0,0.28)] transition-[background-color,color,box-shadow] duration-200 will-change-transform hover:shadow-[0_28px_60px_rgba(0,0,0,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink dark:border-white/15 dark:bg-white dark:text-[#0C0C0C] dark:shadow-[0_22px_55px_rgba(0,0,0,0.65)] dark:hover:shadow-[0_28px_65px_rgba(255,255,255,0.16)] sm:rounded-2xl sm:px-5"
        >
          <span className="font-display text-sm font-black uppercase leading-[1.03] tracking-[-0.025em] sm:text-xl lg:text-[26px]">
            {card.title}
          </span>
        </button>
      ))}
    </div>
  );
}
