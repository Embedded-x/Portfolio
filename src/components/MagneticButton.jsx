import { useEffect, useRef, useState } from 'react';

/**
 * Magnetic pull toward cursor on desktop fine-pointer devices + click ripple/press feedback.
 * Uses pure GPU CSS transforms so mobile viewports incur zero Framer Motion overhead.
 */
export function MagneticButton({ children, className = '', strength = 0.18 }) {
  const ref = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripple, setRipple] = useState(null);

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

  useEffect(() => {
    if (!ripple) return;
    const timer = setTimeout(() => setRipple(null), 540);
    return () => clearTimeout(timer);
  }, [ripple]);

  const handlePointerDown = (event) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    setRipple({
      key: Date.now(),
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      size,
    });
  };

  const canPull = !prefersReducedMotion && isFinePointer;

  const handleMouseMove = (event) => {
    if (!canPull || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-6, Math.min(6, relX * strength)),
      y: Math.max(-5, Math.min(5, relY * strength)),
    });
  };

  const handleMouseLeave = () => {
    if (canPull) setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
      style={
        canPull
          ? {
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
              transition: 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
            }
          : undefined
      }
      className={`relative inline-block overflow-hidden rounded-lg active:scale-[0.98] ${className}`}
    >
      {children}
      {ripple ? (
        <span
          key={ripple.key}
          aria-hidden="true"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
          className="animate-ripple pointer-events-none absolute rounded-full bg-white/35 dark:bg-emerald-200/30"
        />
      ) : null}
    </div>
  );
}
