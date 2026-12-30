import { motion, useReducedMotion } from 'motion/react';
import { EASE_SMOOTH } from '../../lib/motion';

interface BlurTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  delay?: number;
  wordDelay?: number;
  duration?: number;
  highlightWords?: string[];
  highlightClassName?: string;
  inView?: boolean;
}

/**
 * Inspired by React Bits BlurText — tuned intentionally slow, calm, and warm
 * so headlines softly focus into view instead of snapping abruptly.
 */
export function BlurText({
  text,
  className = '',
  as = 'span',
  delay = 0,
  wordDelay = 0.09,
  duration = 0.95,
  highlightWords = [],
  highlightClassName = 'italic text-cherry',
  inView = false,
}: BlurTextProps) {
  const reduced = useReducedMotion();
  const Tag = as;
  const words = text.split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  if (reduced) {
    return (
      <Tag className={className}>
        {words.map((word, i) => {
          const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
          const isHighlight = highlightSet.has(clean);
          return (
            <span key={`${word}-${i}`} className={isHighlight ? highlightClassName : undefined}>
              {word}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </Tag>
    );
  }

  return (
    <Tag className={className}>
      {words.map((word, i) => {
        const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
        const isHighlight = highlightSet.has(clean);
        return (
          <motion.span
            key={`${word}-${i}`}
            className={`inline-block will-change-[transform,opacity,filter] ${
              isHighlight ? highlightClassName : ''
            }`}
            initial={{ opacity: 0, filter: 'blur(10px)', y: 16 }}
            {...(inView
              ? { whileInView: { opacity: 1, filter: 'blur(0px)', y: 0 }, viewport: { once: true, amount: 'some' } }
              : { animate: { opacity: 1, filter: 'blur(0px)', y: 0 } })}
            transition={{
              duration,
              delay: delay + i * wordDelay,
              ease: EASE_SMOOTH,
            }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        );
      })}
    </Tag>
  );
}
