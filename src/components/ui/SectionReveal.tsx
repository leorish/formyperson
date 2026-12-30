import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE_SMOOTH, MOTION_DURATION } from '../../lib/motion';

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function SectionReveal({ children, className = '', delay = 0, y = 20 }: SectionRevealProps) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: MOTION_DURATION.section, delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
