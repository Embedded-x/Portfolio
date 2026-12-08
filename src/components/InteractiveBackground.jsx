import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

function ParallaxOrbs() {
  const { scrollY } = useScroll();
  const orb1Y = useTransform(scrollY, [0, 3000], [0, -110]);
  const orb2Y = useTransform(scrollY, [0, 3000], [0, 90]);
  const orb3Y = useTransform(scrollY, [0, 3000], [0, -65]);

  return (
    <>
      <motion.div
        style={{ y: orb1Y }}
        className="animate-orb-1 absolute -left-40 -top-36 h-[560px] w-[560px] rounded-full opacity-[0.08] dark:opacity-[0.16]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 184, 166, 0.72) 0%, rgba(20, 184, 166, 0.28) 32%, transparent 70%)',
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: orb2Y }}
        className="animate-orb-2 absolute -right-44 top-[28%] h-[600px] w-[600px] rounded-full opacity-[0.07] dark:opacity-[0.14]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.65) 0%, rgba(52, 211, 153, 0.22) 34%, transparent 70%)',
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: orb3Y }}
        className="animate-orb-3 absolute bottom-[-160px] left-[22%] h-[540px] w-[540px] rounded-full opacity-[0.06] dark:opacity-[0.15]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(15, 118, 110, 0.65) 0%, rgba(30, 58, 138, 0.28) 36%, transparent 72%)',
          }}
        />
      </motion.div>
    </>
  );
}

function StaticOrbs() {
  return (
    <>
      <div className="animate-orb-1 absolute -left-40 -top-36 h-[560px] w-[560px] rounded-full opacity-[0.08] dark:opacity-[0.16]">
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(20, 184, 166, 0.72) 0%, rgba(20, 184, 166, 0.28) 32%, transparent 70%)',
          }}
        />
      </div>
      <div className="animate-orb-2 absolute -right-44 top-[28%] h-[600px] w-[600px] rounded-full opacity-[0.07] dark:opacity-[0.14]">
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(52, 211, 153, 0.65) 0%, rgba(52, 211, 153, 0.22) 34%, transparent 70%)',
          }}
        />
      </div>
    </>
  );
}

/**
 * Layered developer-workspace background:
 * 1) Lightweight <canvas> dot grid on desktop fine pointers (28px spacing, DPR <= 2,
 *    stops when idle, pauses when hidden); zero-JS CSS dot pattern on touch / reduced-motion.
 * 2) Blurred radial gradient orbs (with scroll parallax on desktop).
 */
export function InteractiveBackground({ enabled = true, theme }) {
  const canvasRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const pointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsFinePointer(pointerMq.matches);
    setPrefersReducedMotion(motionMq.matches);
    const onPointerChange = (e) => setIsFinePointer(e.matches);
    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);
    pointerMq.addEventListener('change', onPointerChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      pointerMq.removeEventListener('change', onPointerChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const interactiveCanvas = enabled && !prefersReducedMotion && isFinePointer;

  useEffect(() => {
    if (!interactiveCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const spacing = 28;
    const influenceRadius = 115;
    const maxPush = 6;
    const isDark = theme === 'dark';

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots = [];
    let pointerX = -9999;
    let pointerY = -9999;
    let rafId = null;
    let initTimer = null;
    let needsDraw = true;
    let isHidden = typeof document !== 'undefined' ? document.hidden : false;

    const buildGrid = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const baseX = c * spacing;
          const baseY = r * spacing;
          dots.push({
            baseX,
            baseY,
            x: baseX,
            y: baseY,
            alpha: isDark ? 0.14 : 0.11,
          });
        }
      }
      needsDraw = true;
    };

    const renderFrame = () => {
      rafId = null;
      if (isHidden) return;

      ctx.clearRect(0, 0, width, height);
      const baseAlpha = isDark ? 0.15 : 0.11;
      let stillSettling = false;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.baseX - pointerX;
        const dy = d.baseY - pointerY;
        const distSq = dx * dx + dy * dy;

        let targetX = d.baseX;
        let targetY = d.baseY;
        let targetAlpha = baseAlpha;

        if (distSq < influenceRadius * influenceRadius && distSq > 0.001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / influenceRadius;
          const push = falloff * maxPush;
          targetX = d.baseX + (dx / dist) * push;
          targetY = d.baseY + (dy / dist) * push;
          targetAlpha = baseAlpha + falloff * (isDark ? 0.36 : 0.25);
        }

        d.x += (targetX - d.x) * 0.16;
        d.y += (targetY - d.y) * 0.16;
        d.alpha += (targetAlpha - d.alpha) * 0.16;

        if (
          Math.abs(targetX - d.x) > 0.05 ||
          Math.abs(targetY - d.y) > 0.05 ||
          Math.abs(targetAlpha - d.alpha) > 0.004
        ) {
          stillSettling = true;
        }

        const highlightRatio = Math.max(0, Math.min(1, (d.alpha - baseAlpha) / 0.25));
        if (highlightRatio > 0.05) {
          ctx.fillStyle = isDark
            ? `rgba(52, 211, 153, ${d.alpha.toFixed(3)})`
            : `rgba(15, 118, 110, ${d.alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(232, 236, 241, ${d.alpha.toFixed(3)})`
            : `rgba(20, 24, 31, ${d.alpha.toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.05 + highlightRatio * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      if (stillSettling || needsDraw) {
        needsDraw = false;
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const scheduleFrame = () => {
      if (isHidden || rafId !== null) return;
      rafId = requestAnimationFrame(renderFrame);
    };

    const onPointerMove = (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      needsDraw = true;
      scheduleFrame();
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      needsDraw = true;
      scheduleFrame();
    };

    const onVisibilityChange = () => {
      isHidden = document.hidden;
      if (isHidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!isHidden) {
        needsDraw = true;
        scheduleFrame();
      }
    };

    const onResize = () => {
      buildGrid();
      scheduleFrame();
    };

    initTimer = setTimeout(() => {
      buildGrid();
      scheduleFrame();
    }, 60);

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (initTimer !== null) clearTimeout(initTimer);
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [interactiveCanvas, theme]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {interactiveCanvas ? (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      ) : (
        <div
          className="absolute inset-0 h-full w-full"
          style={{
            backgroundImage:
              theme === 'dark'
                ? 'radial-gradient(rgba(232, 236, 241, 0.14) 1px, transparent 1px)'
                : 'radial-gradient(rgba(20, 24, 31, 0.11) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      )}

      {interactiveCanvas ? <ParallaxOrbs /> : <StaticOrbs />}
    </div>
  );
}
