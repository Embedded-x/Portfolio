import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Wraps a card/tile with a subtle cursor-following radial border/surface glow
 * on desktop fine-pointer devices. Disabled on touch and reduced-motion.
 */
export function SpotlightCard({ children, className = '', cursorLabel }) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setIsFinePointer(mq.matches);
    const onChange = (e) => setIsFinePointer(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const interactive = !prefersReducedMotion && isFinePointer;

  const handleMouseMove = (event) => {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor-label={cursorLabel || undefined}
      className={`group/spot relative overflow-hidden ${className}`}
    >
      {interactive ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: pos.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, rgba(52, 211, 153, 0.16), transparent 65%)`,
          }}
        />
      ) : null}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
