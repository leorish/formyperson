import React, { useMemo } from 'react';
import { FourPointSparkle } from './ScrapbookAssets';

interface PetalItem {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  opacity: number;
  kind: 'petal' | 'sparkle';
  color: string;
}

const PETAL_COLORS = ['#F6C2D2', '#FADCE6', '#F1ADC2', '#F8E3EA'];
const SPARKLE_COLORS = ['#FFE7EF', '#F3D792', '#FAD0DE'];

export const AmbientPetals: React.FC = () => {
  const items = useMemo<PetalItem[]>(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const s1 = Math.sin(i * 15.73 + 2.3) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 47.19 + 0.8) * 43758.5453;
      const r2 = s2 - Math.floor(s2);
      const kind: PetalItem['kind'] = i % 3 === 0 ? 'sparkle' : 'petal';
      return {
        id: i,
        left: 3 + r1 * 94,
        size: kind === 'petal' ? 10 + r2 * 9 : 7 + r2 * 6,
        delay: -(r1 * 18),
        duration: 11 + r2 * 11,
        sway: (r1 - 0.5) * 90,
        opacity: kind === 'petal' ? 0.34 + r2 * 0.28 : 0.38 + r2 * 0.32,
        kind,
        color:
          kind === 'petal'
            ? PETAL_COLORS[i % PETAL_COLORS.length]
            : SPARKLE_COLORS[i % SPARKLE_COLORS.length],
      };
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-30"
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute -top-6"
          style={
            {
              left: `${item.left}%`,
              width: `${item.size}px`,
              height: `${item.size}px`,
              '--petal-sway': `${item.sway}px`,
              '--petal-opacity': item.opacity,
              animation: `petalDrift ${item.duration}s linear ${item.delay}s infinite`,
            } as React.CSSProperties
          }
        >
          {item.kind === 'petal' ? (
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
              <path
                d="M12 2 C17 5, 20 12, 16 19 C13 23, 8 22, 6 17 C3 11, 7 5, 12 2 Z"
                fill={item.color}
              />
            </svg>
          ) : (
            <FourPointSparkle className="w-full h-full" color={item.color} />
          )}
        </div>
      ))}
    </div>
  );
};
