import { animate } from 'animejs';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE_SMOOTH, gsap } from '../../lib/motion';
import { ArrowDoodle, HeartDoodle, HeartMark } from '../ui/HeartMark';

interface HeroMemoryCompositionProps {
  onOpenSample: () => void;
}

export function HeroMemoryComposition({ onOpenSample }: HeroMemoryCompositionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const sparksRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [opened, setOpened] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Staged GSAP entrance coordinated with the hero headline (~1.9s total)
  useEffect(() => {
    if (reduced || !rootRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hm-envelope', { y: 36, rotation: -3, opacity: 0, duration: 1.05 }, 0.28)
        .from('.hm-polaroid-1', { x: 24, y: 28, rotation: -12, opacity: 0, duration: 0.95 }, 0.5)
        .from('.hm-polaroid-2', { x: -20, y: 30, rotation: 10, opacity: 0, duration: 0.95 }, 0.62)
        .from('.hm-detail', { y: 16, opacity: 0, scale: 0.94, stagger: 0.09, duration: 0.72 }, 0.78);
    }, rootRef);
    return () => ctx.revert();
  }, [reduced]);

  const handleToggleSeal = () => {
    const next = !opened;
    setOpened(next);
    if (next && !reduced && sparksRef.current) {
      const hearts = Array.from(sparksRef.current.querySelectorAll('.hm-spark'));
      hearts.forEach((el, idx) => {
        const angle = -Math.PI * 0.85 + (idx / Math.max(1, hearts.length - 1)) * Math.PI * 0.7;
        const dist = 85 + (idx % 3) * 38;
        animate(el, {
          x: [0, Math.cos(angle) * dist],
          y: [0, Math.sin(angle) * dist - 24],
          scale: [0.4, 1.05, 0.75],
          opacity: [0, 1, 0],
          rotate: [(idx % 2 === 0 ? -18 : 18), (idx % 2 === 0 ? 14 : -14)],
          duration: 1300 + idx * 80,
          delay: idx * 55,
          ease: 'outCubic',
        });
      });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== 'mouse' || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx, y: ny });
  };

  const px = (factor: number) =>
    reduced ? undefined : `translate3d(${tilt.x * factor}px, ${tilt.y * factor}px, 0)`;

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative mx-auto flex min-h-[430px] w-full max-w-[560px] items-center justify-center select-none sm:min-h-[500px] lg:min-h-[560px]"
    >
      {/* Subtle warm radial light behind composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full opacity-70 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 48% 46%, var(--fmp-blush) 0%, var(--fmp-butter) 38%, transparent 72%)',
        }}
      />

      {/* Hand-drawn heart doodles floating gently */}
      <div
        aria-hidden="true"
        className="hm-detail float-ambient pointer-events-none absolute top-6 right-10 text-cherry/50"
        style={{ ['--r' as string]: '12deg' }}
      >
        <HeartDoodle className="h-6 w-6" />
      </div>
      <div
        aria-hidden="true"
        className="hm-detail float-ambient-delayed pointer-events-none absolute bottom-14 left-4 text-rose/60"
        style={{ ['--r' as string]: '-14deg' }}
      >
        <HeartDoodle className="h-5 w-5" />
      </div>

      {/* Tiny 3-frame photo booth strip tucked left */}
      <div
        className="hm-detail absolute top-10 left-0 z-10 hidden sm:block transition-transform duration-500 ease-out"
        style={{ transform: px(-10) }}
      >
        <div className="w-[74px] -rotate-[11deg] rounded-xs border border-line bg-card p-1.5 pb-3 shadow-md">
          <div className="space-y-1.5">
            <img
              src="/coffee.jpg"
              alt="Cafe iced coffees and Polaroids"
              className="aspect-square w-full object-cover"
            />
            <img
              src="/birthday.jpg"
              alt="Birthday cake with lit candles"
              className="aspect-square w-full object-cover"
            />
            <img
              src="/flowers.jpg"
              alt="Pressed flowers and red velvet ribbon letter"
              className="aspect-square w-full object-cover"
            />
          </div>
          <p className="mt-1.5 text-center font-mono text-[7px] uppercase tracking-widest text-subtle">
            booth · 03
          </p>
        </div>
      </div>

      {/* Polaroid #1 — back left */}
      <motion.div
        className="hm-polaroid-1 absolute top-5 left-6 z-10 sm:top-4 sm:left-16"
        style={{ transform: px(-14) }}
        whileHover={reduced ? undefined : { y: -10, rotate: -2, scale: 1.03 }}
        transition={{ duration: 0.45, ease: EASE_SMOOTH }}
      >
        <div className="relative w-36 -rotate-[6deg] rounded-xs border border-line/80 bg-[#FFFFFF] p-2 pb-7 shadow-[0_14px_34px_-12px_rgba(53,44,41,0.18)] sm:w-44">
          <div className="tape-strip absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 rotate-2" />
          <img
            src="/golden.jpg"
            alt="Couple laughing at golden hour"
            className="aspect-[4/3] w-full object-cover"
          />
          <p className="mt-2 text-center font-[family-name:var(--font-hand)] text-base leading-none text-[#352C29] sm:text-lg">
            golden hour with you
          </p>
        </div>
      </motion.div>

      {/* Polaroid #2 — back right */}
      <motion.div
        className="hm-polaroid-2 absolute top-14 right-2 z-10 sm:top-10 sm:right-4"
        style={{ transform: px(16) }}
        whileHover={reduced ? undefined : { y: -10, rotate: 2, scale: 1.03 }}
        transition={{ duration: 0.45, ease: EASE_SMOOTH }}
      >
        <div className="relative w-32 rotate-[7deg] rounded-xs border border-line/80 bg-[#FFFFFF] p-2 pb-7 shadow-[0_16px_38px_-12px_rgba(53,44,41,0.18)] sm:w-40">
          <div className="tape-strip-blush absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-3" />
          <img
            src="/ocean.jpg"
            alt="Twilight walk by the ocean"
            className="aspect-[4/3] w-full object-cover"
          />
          <p className="mt-2 text-center font-[family-name:var(--font-hand)] text-base leading-none text-[#352C29] sm:text-lg">
            same sky, always
          </p>
        </div>
      </motion.div>

      {/* Vintage Postage Stamp */}
      <div
        className="hm-detail absolute right-3 bottom-12 z-30 sm:right-8 sm:bottom-16 transition-transform duration-500"
        style={{ transform: px(12) }}
        aria-hidden="true"
      >
        <div className="rotate-[8deg] rounded-[2px] border border-dashed border-rose/60 bg-[#FFFDF8] p-1 shadow-md">
          <div className="flex h-16 w-14 flex-col items-center justify-between border border-rose/35 bg-[#FBF2F3] p-1.5 text-center">
            <span className="font-mono text-[7px] uppercase tracking-widest text-[#883F52]">
              AIR MAIL
            </span>
            <HeartMark className="h-5 w-5 text-[#C93E51]" />
            <span className="font-mono text-[8px] font-medium text-[#883F52]">♡ 2026</span>
          </div>
        </div>
      </div>

      {/* Tiny Handwritten Note ("literally us") */}
      <div
        className="hm-detail absolute bottom-6 left-6 z-30 sm:bottom-9 sm:left-14 transition-transform duration-500"
        style={{ transform: px(-12) }}
      >
        <div className="relative -rotate-[5deg] rounded-sm border border-[#E6DAC0] bg-[#FDF6DC] px-4 py-2.5 shadow-md">
          <span
            aria-hidden="true"
            className="absolute -top-2.5 left-3 flex h-5 w-5 items-center justify-center rounded-full border border-[#B0A79E] bg-[#EAE5DF]"
          >
            <span className="h-2.5 w-1 rounded-full border border-[#8E857C]" />
          </span>
          <p className="font-[family-name:var(--font-hand)] text-xl leading-none text-[#352C29]">
            literally us ♡
          </p>
        </div>
      </div>

      {/* Pressed Flower SVG Accent */}
      <svg
        viewBox="0 0 80 120"
        aria-hidden="true"
        className="hm-detail pointer-events-none absolute bottom-16 left-0 z-20 hidden h-28 w-20 -rotate-[18deg] opacity-90 sm:block"
      >
        <path
          d="M42 114 C 40 82, 46 58, 38 28"
          stroke="#7E9374"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        <ellipse cx="32" cy="74" rx="10" ry="4.5" transform="rotate(-28 32 74)" fill="#A8BCA0" />
        <ellipse cx="48" cy="60" rx="9" ry="4" transform="rotate(24 48 60)" fill="#A8BCA0" />
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="38"
            cy="19"
            rx="7"
            ry="11"
            fill="#F3C4CE"
            fillOpacity="0.9"
            transform={`rotate(${deg} 38 28)`}
          />
        ))}
        <circle cx="38" cy="28" r="5" fill="#F8E9AE" />
      </svg>

      {/* Main Interactive Warm Ivory Envelope */}
      <div
        className="hm-envelope relative z-20 mt-24 w-[300px] sm:mt-28 sm:w-[376px]"
        style={{ transform: px(6), perspective: '1000px' }}
      >
        {/* Rising Love Letter Card inside envelope */}
        <motion.div
          initial={false}
          animate={
            opened
              ? { y: -112, rotate: -1, opacity: 1, scale: 1 }
              : { y: 12, rotate: 0, opacity: 0.96, scale: 0.96 }
          }
          transition={{ duration: 0.72, ease: EASE_SMOOTH }}
          className="relative z-10 mx-auto w-[88%] rounded-xl border border-[#E5DACB] bg-[#FFFEFC] px-5 pt-4 pb-10 text-left shadow-[0_14px_38px_-14px_rgba(53,44,41,0.18)] paper-ruled"
        >
          <p className="font-[family-name:var(--font-hand)] text-xl text-[#C93E51]">
            hey you,
          </p>
          <p className="mt-1 font-serif text-lg leading-snug text-[#252322] sm:text-xl">
            I made you a little corner of the internet so you never forget how loved you are.
          </p>
          <AnimatePresence>
            {opened && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.25, duration: 0.4 }}
                className="mt-3 flex items-center justify-between gap-2"
              >
                <span className="font-[family-name:var(--font-hand)] text-lg text-[#756B66]">
                  — always yours
                </span>
                <button
                  type="button"
                  onClick={onOpenSample}
                  className="inline-flex min-h-[36px] items-center rounded-full bg-[#C93E51] px-3.5 text-[11px] font-medium text-white transition-colors hover:bg-[#A82E40]"
                >
                  Open full gift →
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Envelope Body (front layer) */}
        <div className="relative z-20 -mt-20 h-[186px] w-full rounded-2xl border border-[#E0D3C3] bg-[#F5EDE2] shadow-[0_24px_60px_-20px_rgba(53,44,41,0.25)] sm:h-[212px]">
          {/* Subtle silk ribbon across lower corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-5 h-2.5 w-full bg-gradient-to-r from-[#F8E2E6] via-[#E7A8B5]/60 to-[#F8E2E6]"
          />

          {/* Envelope bottom triangle fold lines */}
          <svg
            viewBox="0 0 380 212"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl"
            aria-hidden="true"
          >
            <path
              d="M0 212 L190 96 L380 212"
              fill="#EFE5D8"
              stroke="#DDD0BE"
              strokeWidth="1.2"
            />
            <path d="M0 0 L190 112 L380 0" fill="none" stroke="#DDD0BE" strokeWidth="1" />
          </svg>

          {/* Rotating Top Flap */}
          <motion.div
            initial={false}
            animate={{ rotateX: opened ? 175 : 0 }}
            transition={{ duration: 0.72, ease: EASE_SMOOTH }}
            style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[116px] sm:h-[130px]"
          >
            <svg viewBox="0 0 380 130" preserveAspectRatio="none" className="h-full w-full">
              <path
                d="M4 0 L376 0 Q380 0 376 6 L190 124 Q190 128 190 124 L4 6 Q0 0 4 0 Z"
                fill="#FAF3E9"
                stroke="#DDD0BE"
                strokeWidth="1.2"
              />
            </svg>
          </motion.div>

          {/* Cherry-Red Wax Heart Seal Button */}
          <div className="absolute top-[74px] left-1/2 z-30 -translate-x-1/2 sm:top-[84px]">
            <motion.button
              type="button"
              onClick={handleToggleSeal}
              aria-label={opened ? 'Close envelope' : 'Tap the heart seal to open the envelope'}
              aria-expanded={opened}
              whileHover={reduced ? undefined : { scale: 1.07 }}
              whileTap={reduced ? undefined : { scale: 0.94 }}
              transition={{ duration: 0.28, ease: EASE_SMOOTH }}
              className="group relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#D94A5C] via-[#C2394B] to-[#982838] text-white shadow-[0_8px_22px_-4px_rgba(168,46,64,0.55),inset_0_2px_4px_rgba(255,255,255,0.28)] ring-4 ring-[#B83246]/15 sm:h-[70px] sm:w-[70px]"
            >
              <HeartMark className="h-7 w-7 transition-transform duration-300 group-hover:scale-110" />
            </motion.button>

            {/* Anime.js Floating Heart Sparks */}
            <div ref={sparksRef} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  className="hm-spark absolute -top-2 -left-2 text-cherry opacity-0"
                >
                  <HeartMark className={i % 2 === 0 ? 'h-4 w-4' : 'h-3 w-3'} />
                </span>
              ))}
            </div>
          </div>

          {/* Envelope bottom caption */}
          <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-[family-name:var(--font-hand)] text-lg text-[#756B66]">
            {opened ? 'tap heart to seal again' : 'for someone special'}
          </p>
        </div>

        {/* Handwritten hint outside envelope */}
        <div className="hm-detail mt-4 flex items-center justify-center gap-1.5 text-cherry">
          <ArrowDoodle className="h-5 w-8 -rotate-[125deg] -scale-x-100" />
          <span className="font-[family-name:var(--font-hand)] text-2xl">
            {opened ? 'now open the full gift ↑' : 'psst... tap the heart'}
          </span>
        </div>
      </div>
    </div>
  );
}
