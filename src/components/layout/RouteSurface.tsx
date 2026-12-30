import { animate } from 'animejs';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { EASE_SMOOTH, MOTION_DURATION } from '../../lib/motion';
import { useRouter } from '../../lib/router';

export function RouteSurface({ children }: { children: ReactNode }) {
  const { pathname, search } = useRouter();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const page = ref.current;
    if (!page) return;
    const heading = page.querySelector('h1')?.textContent?.trim();
    const fallback = pathname.split('/')[1]?.replaceAll('-', ' ');
    document.title = heading
      ? `${heading} · ForMyPerson`
      : fallback
        ? `${fallback} · ForMyPerson`
        : 'ForMyPerson — Some feelings deserve more than a text.';

    if (window.location.hash) {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'instant' });
    }
  }, [pathname, search]);

  return (
    <motion.div
      ref={ref}
      key={pathname}
      className="route-surface"
      initial={reduced || pathname === '/' ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATION.page, ease: EASE_SMOOTH }}
      onClickCapture={(e) => {
        if (reduced || !(e.target instanceof Element)) return;
        const btn = e.target.closest('button');
        const heart = btn?.querySelector('svg.lucide-heart');
        if (heart) {
          animate(heart, {
            scale: [0.8, 1.32, 1],
            duration: 420,
            ease: 'outCubic',
          });
        }
      }}
    >
      {children}
    </motion.div>
  );
}
