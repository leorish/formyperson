import { useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

interface ShinyTextProps {
  children: ReactNode;
  className?: string;
}

/**
 * Inspired by React Bits ShinyText — a slow, warm editorial light sheen
 * designed for eyebrows, badges, and subtle status labels.
 */
export function ShinyText({ children, className = '' }: ShinyTextProps) {
  const reduced = useReducedMotion();

  return (
    <span className={`${reduced ? '' : 'fmp-shiny-text'} ${className}`}>
      {children}
    </span>
  );
}
