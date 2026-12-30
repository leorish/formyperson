import { useEffect, useRef, useState } from 'react';

/**
 * Triggers immediately after mount inside an active slide so every slide
 * plays its entrance choreography smoothly on arrival.
 */
export function useInView(_threshold = 0.16, immediate = false) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setInView(true);
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      setInView(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [immediate]);

  return { ref, inView };
}
