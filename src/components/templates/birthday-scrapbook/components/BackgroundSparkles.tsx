import React, { useEffect, useMemo, useState } from 'react';
import { FourPointSparkle, HandDrawnHeart } from './ScrapbookAssets';

interface ParticleSpec {
  id: number;
  left: number;
  top: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  driftX: number;
  color: string;
  kind: 'dot' | 'star' | 'heart' | 'blur';
}

interface TrailSparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}

const COLORS = ['#FAD1DD', '#F7B5CC', '#FFDCE7', '#FFEAF0'];

export const BackgroundSparkles: React.FC = () => {
  const [trail, setTrail] = useState<TrailSparkle[]>([]);

  // Deterministic pseudo-random particle field behind scrapbook sheets
  const particles = useMemo<ParticleSpec[]>(() => {
    const items: ParticleSpec[] = [];
    for (let i = 0; i < 64; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 1.5) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 39.425 + 4.2) * 43758.5453;
      const r3 = s3 - Math.floor(s3);

      const kind: ParticleSpec['kind'] =
        i % 9 === 0 ? 'heart' : i % 3 === 0 ? 'star' : i % 4 === 0 ? 'blur' : 'dot';

      const size =
        kind === 'dot'
          ? 2 + r1 * 2.5
          : kind === 'blur'
          ? 5 + r1 * 5
          : kind === 'heart'
          ? 8 + r1 * 4
          : 7 + r1 * 7;

      items.push({
        id: i,
        left: r1 * 98,
        top: r2 * 98,
        size,
        opacity: 0.14 + r3 * 0.34,
        duration: 8 + r2 * 14,
        delay: -(r1 * 18),
        driftX: (r3 - 0.5) * 32,
        color: COLORS[i % COLORS.length],
        kind,
      });
    }
    return items;
  }, []);

  // Subtle desktop cursor sparkle trail (disabled on touch devices & reduced-motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) return;

    let lastTime = 0;
    let nextId = 0;

    const handleMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastTime < 85) return;
      lastTime = now;

      const id = ++nextId;
      const item: TrailSparkle = {
        id,
        x: e.clientX,
        y: e.clientY,
        size: 7 + (id % 5),
        color: COLORS[id % COLORS.length],
      };

      setTrail((prev) => [...prev.slice(-10), item]);
      window.setTimeout(() => {
        setTrail((prev) => prev.filter((t) => t.id !== id));
      }, 650);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <>
      {/* Ambient floating sparkles behind the scrapbook pages */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      >
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute"
            style={
              {
                left: `${p.left}%`,
                top: `${p.top}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--sparkle-opacity': p.opacity,
                '--drift-x': `${p.driftX}px`,
                animation: `floatSparkle ${p.duration}s ease-in-out ${p.delay}s infinite`,
              } as React.CSSProperties
            }
          >
            {p.kind === 'star' && (
              <FourPointSparkle className="w-full h-full" color={p.color} />
            )}
            {p.kind === 'heart' && (
              <HandDrawnHeart className="w-full h-full" color={p.color} />
            )}
            {p.kind === 'dot' && (
              <span
                className="block w-full h-full rounded-full"
                style={{ backgroundColor: p.color }}
              />
            )}
            {p.kind === 'blur' && (
              <span
                className="block w-full h-full rounded-full blur-[1.5px]"
                style={{ backgroundColor: p.color }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Subtle desktop pointer sparkles */}
      {trail.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-50"
        >
          {trail.map((s) => (
            <div
              key={s.id}
              className="fixed"
              style={{
                left: `${s.x}px`,
                top: `${s.y}px`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                animation: 'cursorTrailFade 620ms ease-out forwards',
              }}
            >
              <FourPointSparkle className="w-full h-full" color={s.color} />
            </div>
          ))}
        </div>
      )}
    </>
  );
};
