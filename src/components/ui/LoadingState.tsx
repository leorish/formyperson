import { motion } from 'motion/react';
import { HeartMark } from './HeartMark';

export function LoadingState({ label = 'Preparing something lovely...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[45vh] flex-col items-center justify-center px-6 py-16 text-center"
    >
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.75, 1, 0.75] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-cherry-soft text-cherry"
      >
        <HeartMark className="h-5 w-5" />
      </motion.div>
      <p className="mt-4 font-[family-name:var(--font-hand)] text-2xl text-muted">{label}</p>
    </div>
  );
}

export function CardSkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-3xl border border-line bg-card p-3 card-shadow"
        >
          <div className="aspect-[4/3] w-full animate-pulse rounded-2xl bg-porcelain" />
          <div className="space-y-2.5 p-4">
            <div className="h-3 w-24 animate-pulse rounded-full bg-porcelain" />
            <div className="h-6 w-2/3 animate-pulse rounded-full bg-porcelain" />
            <div className="h-3.5 w-full animate-pulse rounded-full bg-porcelain" />
          </div>
        </div>
      ))}
    </div>
  );
}
