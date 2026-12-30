import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { EASE_SMOOTH } from '../../lib/motion';

interface TiltedCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Inspired by React Bits TiltedCard — slow, silky 3D perspective tilt with
 * a delicate warm specular highlight on mouse hover.
 */
export function TiltedCard({ children, className = '', maxTilt = 5 }: TiltedCardProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: '1000px' }} className={className}>
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse' || !ref.current) return;
          const rect = ref.current.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          setState({
            rx: (0.5 - py) * maxTilt * 2,
            ry: (px - 0.5) * maxTilt * 2,
            gx: px * 100,
            gy: py * 100,
            hovering: true,
          });
        }}
        onPointerLeave={() => setState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false })}
        animate={{
          rotateX: state.rx,
          rotateY: state.ry,
          scale: state.hovering ? 1.012 : 1,
        }}
        transition={{ duration: 0.42, ease: EASE_SMOOTH }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative h-full w-full"
      >
        {children}
        {/* Subtle warm light reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-500"
          style={{
            opacity: state.hovering ? 0.35 : 0,
            background: `radial-gradient(280px circle at ${state.gx}% ${state.gy}%, rgba(255,254,252,0.55), transparent 65%)`,
          }}
        />
      </motion.div>
    </div>
  );
}
