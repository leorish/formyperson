import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Shared ForMyPerson motion language:
 * Calm, smooth, soft, luxurious — never abrupt or chaotic.
 */
export const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_GENTLE: [number, number, number, number] = [0.65, 0, 0.35, 1];

export const MOTION_DURATION = {
  press: 0.15,
  hover: 0.32,
  cardHover: 0.45,
  dropdown: 0.36,
  drawer: 0.46,
  modal: 0.5,
  page: 0.48,
  section: 0.85,
  image: 1.15,
  hero: 1.55,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export { gsap, ScrollTrigger };
