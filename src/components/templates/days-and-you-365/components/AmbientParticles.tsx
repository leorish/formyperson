import React, { useEffect, useRef } from 'react';

interface AmbientParticlesProps {
  mode: 'dust' | 'stars' | 'sunrise';
  enabled: boolean;
  embedded?: boolean;
}

export const AmbientParticles: React.FC<AmbientParticlesProps> = ({
  mode,
  enabled,
  embedded = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(48, Math.max(24, Math.floor(width / 32)));
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: ((idx * 173.7) % width),
      y: ((idx * 97.3) % height),
      r: 0.9 + (idx % 4) * 0.55,
      vx: ((idx % 5) - 2) * 0.08,
      vy: mode === 'stars' ? -0.06 : -0.14 - (idx % 3) * 0.05,
      phase: idx * 0.8,
      color:
        mode === 'sunrise'
          ? idx % 2 === 0
            ? '255, 232, 185'
            : '240, 178, 165'
          : idx % 3 === 0
          ? '255, 245, 227'
          : '216, 184, 122',
    }));

    let tick = 0;
    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -8) p.y = height + 8;
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        const alpha = 0.22 + 0.52 * (0.5 + 0.5 * Math.sin(tick + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [mode, enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${embedded ? 'absolute' : 'fixed'} inset-0 pointer-events-none z-0 opacity-85 w-full h-full`}
    />
  );
};
