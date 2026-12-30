import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { EASE_SMOOTH } from '../../lib/motion';

interface MagnetProps {
  children: ReactNode;
  className?: string;
  padding?: number;
  strength?: number;
}

/**
 * Inspired by React Bits Magnet — gentle, restrained magnetic pull for
 * key CTA buttons on pointer devices. Disabled on touch and reduced motion.
 */
export function Magnet({
  children,
  className = '',
  strength = 0.22,
}: MagnetProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={`inline-flex ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) * strength;
        const relY = (e.clientY - (rect.top + rect.height / 2)) * strength;
        const clamp = (v: number) => Math.max(-8, Math.min(8, v));
        setOffset({ x: clamp(relX), y: clamp(relY) });
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
    >
      <motion.div
        animate={{ x: offset.x, y: offset.y }}
        transition={{ duration: 0.45, ease: EASE_SMOOTH }}
        className="w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
