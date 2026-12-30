import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE_SMOOTH } from '../../lib/motion';

interface ScrollRevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Inspired by React Bits ScrollReveal — gentle soft-focus rise on scroll.
 */
export function ScrollRevealText({
  children,
  className = '',
  delay = 0,
}: ScrollRevealTextProps) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.95, delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
