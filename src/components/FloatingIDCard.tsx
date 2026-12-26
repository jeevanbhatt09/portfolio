import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { usePortfolio } from '../context/PortfolioContext';
import { SafeImage } from './SafeImage';

interface RibbonMetrics {
  restLength: number;
  baseWidth: number;
  claspWidth: number;
  claspHeight: number;
  claspLoopToRing: number;
  claspTopOffset: number;
}

function getMetricsForWidth(viewportWidth: number): RibbonMetrics {
  if (viewportWidth < 640) {
    const claspHeight = 36;
    return {
      restLength: 56,
      baseWidth: 18,
      claspHeight,
      claspWidth: (49 / 60) * claspHeight,
      claspLoopToRing: ((70 - 11) / 78) * claspHeight,
      claspTopOffset: (11 / 78) * claspHeight,
    };
  }
  if (viewportWidth < 1024) {
    const claspHeight = 50;
    return {
      restLength: 88,
      baseWidth: 25,
      claspHeight,
      claspWidth: (49 / 60) * claspHeight,
      claspLoopToRing: ((70 - 11) / 78) * claspHeight,
      claspTopOffset: (11 / 78) * claspHeight,
    };
  }
  const claspHeight = 60;
  return {
    restLength: 108,
    baseWidth: 30,
    claspHeight,
    claspWidth: 49,
    claspLoopToRing: ((70 - 11) / 78) * claspHeight,
    claspTopOffset: (11 / 78) * claspHeight,
  };
}

function buildRibbonGeometry(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  metrics: RibbonMetrics,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.max(1, Math.hypot(dx, dy));
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  // Authentic rubber-band necking: thins cleanly under long stretch, stays crisp & readable
  const stretchRatio = metrics.restLength / Math.max(40, len);
  const minW = Math.max(6, metrics.baseWidth * 0.33);
  const maxW = metrics.baseWidth * 1.14;
  const w = Math.max(minW, Math.min(maxW, metrics.baseWidth * Math.pow(stretchRatio, 0.36)));
  const hw = w / 2;

  const p1x = ax - nx * hw;
  const p1y = ay - ny * hw;
  const p2x = ax + nx * hw;
  const p2y = ay + ny * hw;
  const p3x = bx + nx * hw;
  const p3y = by + ny * hw;
  const p4x = bx - nx * hw;
  const p4y = by - ny * hw;

  return {
    dx,
    dy,
    len,
    ux,
    uy,
    nx,
    ny,
    w,
    points: `${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)} ${p4x.toFixed(1)},${p4y.toFixed(1)}`,
    leftEdge: { x1: p1x, y1: p1y, x2: p4x, y2: p4y },
    rightEdge: { x1: p2x, y1: p2y, x2: p3x, y2: p3y },
    rx: bx + ux * metrics.claspLoopToRing,
    ry: by + uy * metrics.claspLoopToRing,
    angleDeg: (-Math.atan2(dx, dy) * 180) / Math.PI,
  };
}

export function FloatingIDCard() {
  const { profile, settings } = usePortfolio();
  const overlayRef = useRef<HTMLDivElement>(null);

  const [swirlCount, setSwirlCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [anchor, setAnchor] = useState({ ax: 1120, ay: 0, width: 1280 });
  const [entered, setEntered] = useState(false);

  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    basePullX: number;
    basePullY: number;
    moved: number;
  } | null>(null);

  const animXRef = useRef<ReturnType<typeof animate> | null>(null);
  const animYRef = useRef<ReturnType<typeof animate> | null>(null);

  // Pull displacement of the clasp upper loop (bx, by) relative to resting hang position
  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);

  // Live idle sway offset applied to the exact same clasp point so ribbon stays welded during idle motion
  const swayX = useMotionValue(0);
  const swayY = useMotionValue(0);

  // Track anchor position cleanly across viewport resizes (mobile, tablet, desktop)
  useEffect(() => {
    const updateAnchor = () => {
      const el = overlayRef.current;
      if (!el) return;
      const w = el.clientWidth || window.innerWidth;
      const rightPad =
        w < 640
          ? Math.max(66, Math.round(w * 0.175))
          : w >= 1280
            ? 156
            : w >= 1024
              ? 136
              : 112;
      setAnchor({
        ax: Math.max(68, w - rightPad),
        ay: 0,
        width: w,
      });
    };

    updateAnchor();
    const ro = new ResizeObserver(updateAnchor);
    if (overlayRef.current) ro.observe(overlayRef.current);
    window.addEventListener('resize', updateAnchor, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateAnchor);
    };
  }, []);

  const metrics = getMetricsForWidth(anchor.width);
  const isCompact = anchor.width < 640;

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Signature top-to-right entrance drop + swirl on mount
  useEffect(() => {
    if (reducedMotion) {
      setEntered(true);
      return;
    }
    const mobile = window.innerWidth < 640;
    pullX.set(mobile ? 48 : 95);
    pullY.set(mobile ? -210 : -340);
    const tx = animate(pullX, 0, {
      type: 'spring',
      stiffness: 60,
      damping: 10.5,
      mass: 1.15,
      delay: 0.2,
    });
    const ty = animate(pullY, 0, {
      type: 'spring',
      stiffness: 58,
      damping: 10.5,
      mass: 1.2,
      delay: 0.2,
      onComplete: () => setEntered(true),
    });
    animXRef.current = tx;
    animYRef.current = ty;
    return () => {
      tx.stop();
      ty.stop();
    };
  }, [reducedMotion, pullX, pullY]);

  // Continuous gentle breeze pendulum sway when idle (paused while dragging/hovered)
  useEffect(() => {
    if (reducedMotion || isDragging || isHovered || !entered) {
      const s1 = animate(swayX, 0, { duration: 0.35, ease: 'easeOut' });
      const s2 = animate(swayY, 0, { duration: 0.35, ease: 'easeOut' });
      return () => {
        s1.stop();
        s2.stop();
      };
    }

    let raf = 0;
    const start = performance.now();
    const amplitude = anchor.width < 640 ? 5.5 : 9;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const sx = Math.sin(t * 0.95) * amplitude;
      swayX.set(sx);
      swayY.set(-Math.abs(sx) * 0.14);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [reducedMotion, isDragging, isHovered, entered, anchor.width, swayX, swayY]);

  // Direct DOM refs for zero-lag, pixel-sharp vector SVG ribbon + welded clasp/card geometry
  const polygonRef = useRef<SVGPolygonElement>(null);
  const leftEdgeRef = useRef<SVGLineElement>(null);
  const rightEdgeRef = useRef<SVGLineElement>(null);
  const stitchRef = useRef<SVGLineElement>(null);
  const claspLayerRef = useRef<HTMLDivElement>(null);
  const cardLayerRef = useRef<HTMLDivElement>(null);

  // Sync ribbon SVG polygon, clasp eyelet, AND card punch slot in one exact RAF frame
  useEffect(() => {
    const syncGeometry = () => {
      const ax = anchor.ax;
      const ay = anchor.ay;
      const currentMetrics = getMetricsForWidth(anchor.width);
      const bx = ax + pullX.get() + swayX.get();
      const by = Math.max(12, ay + currentMetrics.restLength + pullY.get() + swayY.get());
      const g = buildRibbonGeometry(ax, ay, bx, by, currentMetrics);

      if (polygonRef.current) {
        polygonRef.current.setAttribute('points', g.points);
      }
      if (leftEdgeRef.current) {
        leftEdgeRef.current.setAttribute('x1', g.leftEdge.x1.toFixed(1));
        leftEdgeRef.current.setAttribute('y1', g.leftEdge.y1.toFixed(1));
        leftEdgeRef.current.setAttribute('x2', g.leftEdge.x2.toFixed(1));
        leftEdgeRef.current.setAttribute('y2', g.leftEdge.y2.toFixed(1));
      }
      if (rightEdgeRef.current) {
        rightEdgeRef.current.setAttribute('x1', g.rightEdge.x1.toFixed(1));
        rightEdgeRef.current.setAttribute('y1', g.rightEdge.y1.toFixed(1));
        rightEdgeRef.current.setAttribute('x2', g.rightEdge.x2.toFixed(1));
        rightEdgeRef.current.setAttribute('y2', g.rightEdge.y2.toFixed(1));
      }
      if (stitchRef.current) {
        stitchRef.current.setAttribute('x1', ax.toFixed(1));
        stitchRef.current.setAttribute('y1', ay.toFixed(1));
        stitchRef.current.setAttribute('x2', bx.toFixed(1));
        stitchRef.current.setAttribute('y2', by.toFixed(1));
      }

      // Clasp upper metal loop center welded EXACTLY to (bx, by)
      if (claspLayerRef.current) {
        claspLayerRef.current.style.transform = `translate3d(${(bx - currentMetrics.claspWidth / 2).toFixed(1)}px, ${(by - currentMetrics.claspTopOffset).toFixed(1)}px, 0) rotate(${g.angleDeg.toFixed(2)}deg)`;
      }

      // ID card top punch slot welded EXACTLY to clasp lower ring (rx, ry)
      const cardAngle = Math.max(-28, Math.min(28, g.angleDeg * 0.42));
      if (cardLayerRef.current) {
        cardLayerRef.current.style.transform = `translate3d(${g.rx.toFixed(1)}px, ${g.ry.toFixed(1)}px, 0) translateX(-50%) rotate(${cardAngle.toFixed(2)}deg)`;
      }
    };

    syncGeometry();
    const unsub1 = pullX.on('change', syncGeometry);
    const unsub2 = pullY.on('change', syncGeometry);
    const unsub3 = swayX.on('change', syncGeometry);
    const unsub4 = swayY.on('change', syncGeometry);
    return () => {
      unsub1();
      unsub2();
      unsub3();
      unsub4();
    };
  }, [anchor, pullX, pullY, swayX, swayY]);

  // Global window pointer listeners while stretching so dragging fast to ANY corner never drops tracking
  useEffect(() => {
    if (!isDragging) return;

    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const deltaX = e.clientX - drag.startClientX;
      const deltaY = e.clientY - drag.startClientY;
      drag.moved = Math.max(drag.moved, Math.hypot(deltaX, deltaY));

      // Reach ANY point/corner of the home page with subtle silky rubber tension
      const targetX = drag.basePullX + deltaX;
      const targetY = drag.basePullY + deltaY;
      const minX = -(anchor.ax - (anchor.width < 640 ? 28 : 44));
      const maxX = anchor.width - anchor.ax - (anchor.width < 640 ? 28 : 44);

      pullX.set(Math.max(minX, Math.min(maxX, targetX)));
      pullY.set(Math.max(anchor.width < 640 ? -48 : -96, targetY));
    };

    const onUp = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const wasClick = drag.moved < 8;
      dragRef.current = null;
      setIsDragging(false);

      if (wasClick) {
        setSwirlCount((c) => c + 1);
      }

      // Silky elastic/rubber snap-back with smooth decaying rebound
      animXRef.current?.stop();
      animYRef.current?.stop();
      animXRef.current = animate(pullX, 0, {
        type: 'spring',
        stiffness: 155,
        damping: 9.2,
        mass: 0.95,
        restDelta: 0.2,
      });
      animYRef.current = animate(pullY, 0, {
        type: 'spring',
        stiffness: 170,
        damping: 9.8,
        mass: 0.95,
        restDelta: 0.2,
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [isDragging, anchor, pullX, pullY]);

  // Subtle 3D hover tilt (disabled while stretching)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), {
    stiffness: 180,
    damping: 18,
  });
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 180,
    damping: 18,
  });

  const handleCardPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    animXRef.current?.stop();
    animYRef.current?.stop();
    mouseX.set(0);
    mouseY.set(0);
    setEntered(true);
    setIsDragging(true);

    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      basePullX: pullX.get(),
      basePullY: pullY.get(),
      moved: 0,
    };
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || isDragging || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleCardPointerLeave = () => {
    if (!isDragging) {
      setIsHovered(false);
      mouseX.set(0);
      mouseY.set(0);
    }
  };

  const email = settings.email || profile.email || 'hello@jeevanbhatt.com.np';
  const fullName = (profile.name || 'Jeevan Bhatt').toUpperCase();
  const year = new Date().getFullYear();

  return (
    <div
      ref={overlayRef}
      aria-label={`${profile.name || 'Jeevan Bhatt'} interactive ID card`}
      className="pointer-events-none absolute inset-0 z-40 overflow-visible"
    >
      {/* Razor-Sharp Infinite Vector Woven Elastic Ribbon Overlay (Zero Pixelation at Any Angle or Length) */}
      <svg
        aria-hidden="true"
        style={{ filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.34))' }}
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          {/* Crisp vector woven fabric pattern in userSpaceOnUse so it NEVER stretches or pixelates */}
          <pattern
            id="lanyardWeavePattern"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <rect width="10" height="10" fill="#f1f3f6" />
            <path d="M0 10 L10 0 M-2 2 L2 -2 M8 12 L12 8" stroke="rgba(12,12,12,0.065)" strokeWidth="1.2" />
            <path d="M0 0 L10 10 M8 -2 L12 2 M-2 8 L2 12" stroke="rgba(12,12,12,0.045)" strokeWidth="1.2" />
          </pattern>
        </defs>

        {/* Top mounting anchor bracket */}
        <g transform={`translate(${anchor.ax}, ${anchor.ay}) scale(${isCompact ? 0.65 : 1})`}>
          <rect
            x="-20"
            y="-4"
            width="40"
            height="12"
            rx="4"
            fill="#d7dee8"
            stroke="rgba(12,12,12,0.3)"
            strokeWidth="1"
          />
          <circle cx="-11" cy="2" r="1.8" fill="#525a66" />
          <circle cx="11" cy="2" r="1.8" fill="#525a66" />
        </g>

        {/* Stretchy woven vector ribbon polygon welded from (ax, ay) to (bx, by) */}
        <g>
          <polygon
            ref={polygonRef}
            points={`${anchor.ax - metrics.baseWidth / 2},0 ${anchor.ax + metrics.baseWidth / 2},0 ${anchor.ax + metrics.baseWidth / 2},${metrics.restLength} ${anchor.ax - metrics.baseWidth / 2},${metrics.restLength}`}
            fill="url(#lanyardWeavePattern)"
          />
          <line ref={leftEdgeRef} stroke="rgba(12,12,12,0.22)" strokeWidth="1.4" strokeLinecap="round" />
          <line ref={rightEdgeRef} stroke="rgba(12,12,12,0.22)" strokeWidth="1.4" strokeLinecap="round" />
          <line
            ref={stitchRef}
            stroke="rgba(12,12,12,0.16)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {/* Metallic Lobster Clasp — Upper Metal Loop Mathematically Locked to Ribbon Tip (bx, by) */}
      <div
        ref={claspLayerRef}
        aria-hidden="true"
        style={{
          width: `${metrics.claspWidth}px`,
          height: `${metrics.claspHeight}px`,
          transformOrigin: `center ${metrics.claspTopOffset}px`,
        }}
        className="pointer-events-none absolute left-0 top-0 will-change-transform"
      >
        <svg
          viewBox="0 0 64 78"
          className="h-full w-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
        >
          <defs>
            <linearGradient id="claspMetalElastic" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="28%" stopColor="#b8c0cc" />
              <stop offset="55%" stopColor="#6c7482" />
              <stop offset="82%" stopColor="#d7dee8" />
              <stop offset="100%" stopColor="#4f5663" />
            </linearGradient>
            <linearGradient id="claspInnerElastic" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#eef2f6" />
              <stop offset="100%" stopColor="#7b8391" />
            </linearGradient>
          </defs>
          {/* Upper metal loop attached directly to ribbon tip */}
          <rect
            x="17"
            y="4"
            width="30"
            height="14"
            rx="7"
            fill="none"
            stroke="url(#claspMetalElastic)"
            strokeWidth="5.5"
          />
          {/* Swivel collar */}
          <rect x="24" y="16" width="16" height="9" rx="3" fill="url(#claspMetalElastic)" />
          <circle cx="32" cy="20.5" r="2.2" fill="#4b5260" />
          {/* Lobster hook body */}
          <path
            d="M27 25 C22 36, 15 47, 17 59 C19 69, 25 73, 32 73 C39 73, 45 68, 46 57 C47 47, 42 36, 37 25 Z"
            fill="none"
            stroke="url(#claspMetalElastic)"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          {/* Trigger lever */}
          <path d="M40 37 L50 42 L48 47 L38 43 Z" fill="url(#claspInnerElastic)" />
          {/* Lower clasp ring hooking into card slot */}
          <ellipse
            cx="32"
            cy="70"
            rx="11"
            ry="6"
            fill="none"
            stroke="url(#claspMetalElastic)"
            strokeWidth="3.5"
          />
        </svg>
      </div>

      {/* ID Card — Top Slot Mathematically Locked to Clasp Lower Ring (rx, ry) */}
      <div
        ref={cardLayerRef}
        style={{ transformOrigin: 'top center' }}
        className="pointer-events-none absolute left-0 top-0 [perspective:1200px] will-change-transform"
      >
        <motion.button
          type="button"
          onPointerDown={handleCardPointerDown}
          onPointerMove={handleCardPointerMove}
          onPointerUp={() => {}}
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={handleCardPointerLeave}
          onKeyDown={(e) => {
            if (!reducedMotion && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              setSwirlCount((c) => c + 1);
            }
          }}
          aria-label="Drag to stretch ID card anywhere on the page or tap to swirl"
          title="Drag anywhere · Click to spin"
          initial={reducedMotion ? { rotateY: 0 } : { rotateY: 540, scale: 0.9 }}
          animate={
            reducedMotion
              ? { rotateY: 0, scale: 1 }
              : {
                  rotateY: swirlCount * 360,
                  scale: isDragging ? 1.04 : isHovered ? 1.035 : 1,
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.2 }
              : {
                  rotateY: {
                    type: 'spring',
                    stiffness: 48,
                    damping: 12,
                    mass: 1.15,
                  },
                  scale: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                }
          }
          className={`pointer-events-auto -mt-[8px] touch-none select-none border-0 bg-transparent p-0 text-left [transform-style:preserve-3d] focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink sm:-mt-[11px] md:-mt-[13px] lg:-mt-[15px] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <motion.div
            style={reducedMotion ? undefined : { rotateX: tiltX, rotateY: tiltY }}
            className="relative w-[106px] rounded-[13px] border border-white/55 bg-gradient-to-br from-white/32 via-white/14 to-white/24 p-[5px] shadow-[0_20px_50px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.75)] backdrop-blur-md sm:w-[152px] sm:rounded-[16px] sm:p-[8px] md:w-[178px] md:rounded-[18px] md:p-[9px] lg:w-[214px] lg:rounded-[20px] lg:p-[11px] xl:w-[228px]"
          >
            {/* Plastic sleeve top punch holes & lanyard slot */}
            <div className="mb-1 flex items-center justify-center gap-1.5 px-1 pt-0.5 sm:mb-2 sm:gap-3 sm:px-2 lg:mb-2.5 lg:gap-4">
              <span className="h-1.5 w-1.5 rounded-full border border-white/70 bg-black/25 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45)] sm:h-2.5 sm:w-2.5 md:h-3 md:w-3 lg:h-3.5 lg:w-3.5" />
              <span className="h-1.5 w-6 rounded-full border border-white/75 bg-black/25 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45)] sm:h-2.5 sm:w-8 md:h-3 md:w-10 lg:h-3.5 lg:w-12" />
              <span className="h-1.5 w-1.5 rounded-full border border-white/70 bg-black/25 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45)] sm:h-2.5 sm:w-2.5 md:h-3 md:w-3 lg:h-3.5 lg:w-3.5" />
            </div>

            {/* Crisp White Printed Card Insert */}
            <div className="relative overflow-hidden rounded-[8px] bg-[#f7f8fa] px-2 pb-2 pt-2 text-[#0c0c0c] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] sm:rounded-[11px] sm:px-3 sm:pb-3.5 sm:pt-3 md:rounded-[12px] md:px-3.5 md:pb-4 md:pt-3.5 lg:rounded-[14px] lg:px-4 lg:pb-5 lg:pt-4">
              {/* Top Title + Year */}
              <div className="flex items-start justify-between gap-1 sm:gap-2">
                <div className="font-display text-[0.68rem] font-black uppercase leading-[0.88] tracking-[-0.03em] text-[#0c0c0c] sm:text-[1rem] md:text-[1.15rem] lg:text-[1.42rem]">
                  <span className="block">Creator</span>
                  <span className="block">Card</span>
                </div>
                <span className="mt-0.5 font-display text-[7px] font-bold tracking-[0.04em] text-[#0c0c0c] tabular-nums sm:mt-1 sm:text-[9px] md:text-[10px] lg:text-[11px]">
                  {year}
                </span>
              </div>

              {/* Divider + Role */}
              <div className="mt-1 border-t border-[#0c0c0c] pt-0.5 sm:mt-2 sm:pt-1.5">
                <p className="truncate font-display text-[5px] font-semibold uppercase tracking-[0.06em] text-[#0c0c0c]/85 sm:text-[7px] md:text-[7.5px] lg:text-[8.5px]">
                  Developer // Designer
                </p>
              </div>

              {/* Portrait inside badge */}
              <div className="mx-auto my-1.5 w-[70%] overflow-hidden rounded-md bg-[#e5e8ec] shadow-[0_2px_8px_rgba(0,0,0,0.12)] sm:my-2.5 sm:w-[68%] sm:rounded-lg lg:my-3.5">
                <div className="aspect-[4/5] w-full">
                  <SafeImage
                    src={profile.photoUrl}
                    alt={`${profile.name} ID photo`}
                    fallbackTitle={profile.name}
                    loading="eager"
                    className="pointer-events-none h-full w-full select-none object-cover object-top"
                  />
                </div>
              </div>

              {/* Dotted metadata rows */}
              <dl className="space-y-0.5 font-display text-[5px] uppercase tracking-[0.04em] text-[#0c0c0c] sm:space-y-1 sm:text-[6.5px] md:space-y-1.5 md:text-[7px] lg:text-[8px]">
                <div className="flex items-baseline justify-between gap-1 border-b border-dotted border-[#0c0c0c]/45 pb-0.5 sm:gap-2 sm:pb-1">
                  <dt className="shrink-0 font-bold">Name</dt>
                  <dd className="truncate text-right font-medium text-[#0c0c0c]/85">{fullName}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-1 border-b border-dotted border-[#0c0c0c]/45 pb-0.5 sm:gap-2 sm:pb-1">
                  <dt className="shrink-0 font-bold">Focus</dt>
                  <dd className="truncate text-right font-medium text-[#0c0c0c]/85">Web &amp; Design</dd>
                </div>
                <div className="hidden items-baseline justify-between gap-2 border-b border-dotted border-[#0c0c0c]/45 pb-1 sm:flex">
                  <dt className="shrink-0 font-bold">Venture</dt>
                  <dd className="truncate text-right font-medium text-[#0c0c0c]/85">Novica Labs</dd>
                </div>
                <div className="hidden items-baseline justify-between gap-2 border-b border-dotted border-[#0c0c0c]/45 pb-1 sm:flex">
                  <dt className="shrink-0 font-bold">Email</dt>
                  <dd className="max-w-[90px] truncate text-right font-medium lowercase text-[#0c0c0c]/85 md:max-w-[100px] lg:max-w-[125px]">
                    {email}
                  </dd>
                </div>
              </dl>

              {/* Specular glossy plastic glint overlay */}
              <motion.div
                aria-hidden="true"
                initial={reducedMotion ? false : { x: '-140%' }}
                animate={reducedMotion ? undefined : { x: ['-140%', '220%'] }}
                transition={
                  reducedMotion
                    ? undefined
                    : {
                        duration: 3.4,
                        repeat: Infinity,
                        repeatDelay: 4.5,
                        ease: 'easeInOut',
                      }
                }
                className="pointer-events-none absolute inset-y-0 -left-8 w-16 -skew-x-[22deg] bg-gradient-to-r from-transparent via-white/55 to-transparent"
              />
            </div>

            {/* Subtle clear sleeve diagonal reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[13px] bg-gradient-to-tr from-transparent via-white/[0.12] to-transparent sm:rounded-[16px] md:rounded-[18px] lg:rounded-[20px]"
            />
          </motion.div>
        </motion.button>
      </div>
    </div>
  );
}
