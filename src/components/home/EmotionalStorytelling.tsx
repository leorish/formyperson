import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/motion';
import { useEffect, useRef } from 'react';
import { HeartDoodle } from '../ui/HeartMark';

interface StoryScene {
  id: string;
  kicker: string;
  headline: string;
  emphasis: string;
  caption: string;
  note: string;
  image: string;
  alt: string;
  tint: string;
  frameStyle: 'polaroid' | 'strip' | 'postcard' | 'letter';
}

const SCENES: StoryScene[] = [
  {
    id: 'reels',
    kicker: '01 · Everyday closeness',
    headline: 'For the person you send',
    emphasis: 'every reel to.',
    caption: 'A playful stack of the moments, screenshots, and laughs that became your shared language.',
    note: '47 reels later — still us',
    image: '/coffee.jpg',
    alt: 'Two iced coffees beside a film camera and scattered Polaroids',
    tint: 'bg-butter/30',
    frameStyle: 'polaroid',
  },
  {
    id: 'lore',
    kicker: '02 · Unfiltered friendship',
    headline: 'For the one who knows',
    emphasis: 'all your lore.',
    caption: 'Inside jokes nobody else understands, 2 AM voice notes, and blurry frames worth keeping forever.',
    note: 'certified chaos partner',
    image: '/birthday.jpg',
    alt: 'Homemade cherry birthday cake with pastel candles on linen',
    tint: 'bg-powder/40',
    frameStyle: 'strip',
  },
  {
    id: 'photos',
    kicker: '03 · Camera roll archive',
    headline: 'For the person you have',
    emphasis: '8,000 photos with.',
    caption: 'Pull the sweetest ones out of the scroll and give them a calm little room of their own.',
    note: 'aug 2023 · still my favourite laugh',
    image: '/golden.jpg',
    alt: 'Two people laughing warmly on a terrace at golden hour',
    tint: 'bg-peach/35',
    frameStyle: 'polaroid',
  },
  {
    id: 'home',
    kicker: '04 · Softest comfort',
    headline: 'For the one who feels',
    emphasis: 'like home.',
    caption: 'Slow Sunday afternoons, shared headphones, and the quiet comfort of someone knowing your exact order.',
    note: 'you make ordinary days soft',
    image: '/midnight.jpg',
    alt: 'Raindrops and warm amber city lights seen through a car windshield at night',
    tint: 'bg-pistachio/40',
    frameStyle: 'letter',
  },
  {
    id: 'distance',
    kicker: '05 · Miles apart',
    headline: 'For the person 2,000',
    emphasis: 'kilometres away.',
    caption: 'Two cities, one sky, and a postcard-style keepsake they can reopen whenever they miss your voice.',
    note: 'same moon, different timezone',
    image: '/ocean.jpg',
    alt: 'Couple walking barefoot by the ocean at pastel twilight',
    tint: 'bg-lavender/45',
    frameStyle: 'postcard',
  },
  {
    id: 'unsent',
    kicker: '06 · Drafts finally sent',
    headline: 'For the things you never',
    emphasis: 'managed to say.',
    caption: 'Folded cotton stationery, a red velvet ribbon, and every paragraph you typed and deleted three times.',
    note: 'read slowly ♡',
    image: '/flowers.jpg',
    alt: 'Handmade envelope tied with red velvet ribbon surrounded by pressed flowers',
    tint: 'bg-blush/45',
    frameStyle: 'letter',
  },
];

export function EmotionalStorytelling() {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !containerRef.current) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.story-scene');
      cards.forEach((card) => {
        const text = card.querySelector('.story-text');
        const media = card.querySelector('.story-media');
        if (text) {
          gsap.from(text, {
            y: 34,
            opacity: 0,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 80%',
              once: true,
            },
          });
        }
        if (media) {
          gsap.from(media, {
            y: 44,
            opacity: 0,
            scale: 0.96,
            duration: 1.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 82%',
              once: true,
            },
          });
        }
      });
    }, containerRef);

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      aria-label="Stories you can create"
      className="relative border-t border-line/70 bg-ivory py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry sm:text-3xl">
            every kind of love has its own chapter
          </p>
          <h2 className="display-section mt-2 text-espresso">
            Made for the moments <em className="italic text-cherry">too small</em> for a card and too big for a text.
          </h2>
        </div>

        <div className="mt-16 space-y-20 lg:mt-24 lg:space-y-32">
          {SCENES.map((scene, idx) => {
            const reversed = idx % 2 === 1;
            return (
              <div
                key={scene.id}
                className={`story-scene grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16 ${
                  reversed ? 'lg:[&>*:first-child]:order-2' : ''
                }`}
              >
                {/* Copy */}
                <div className="story-text lg:col-span-5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">
                    {scene.kicker}
                  </p>
                  <h3 className="mt-3 font-serif text-4xl leading-[1.06] tracking-[-0.02em] text-espresso sm:text-5xl">
                    {scene.headline}{' '}
                    <em className="italic text-cherry">{scene.emphasis}</em>
                  </h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-muted sm:text-[17px]">
                    {scene.caption}
                  </p>
                  <div className="mt-5 inline-flex items-center gap-2 text-cherry/80">
                    <HeartDoodle className="h-4 w-4" />
                    <span className="font-[family-name:var(--font-hand)] text-xl">
                      {scene.note}
                    </span>
                  </div>
                </div>

                {/* Curated Memory Object */}
                <div className="story-media lg:col-span-7">
                  <div className={`relative rounded-[28px] p-6 sm:p-10 ${scene.tint}`}>
                    {scene.frameStyle === 'polaroid' && (
                      <div
                        className={`relative mx-auto max-w-md rounded-xs border border-line bg-[#FFFFFF] p-3 pb-10 soft-shadow transition-transform duration-500 hover:rotate-0 ${
                          reversed ? 'rotate-[2deg]' : '-rotate-[2deg]'
                        }`}
                      >
                        <div className="tape-strip absolute -top-3 left-1/2 h-5 w-16 -translate-x-1/2 rotate-1" />
                        <img
                          src={scene.image}
                          alt={scene.alt}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <p className="mt-3.5 text-center font-[family-name:var(--font-hand)] text-2xl text-[#352C29]">
                          {scene.note}
                        </p>
                      </div>
                    )}

                    {scene.frameStyle === 'strip' && (
                      <div className="mx-auto flex max-w-md items-center justify-center gap-4">
                        <div className="w-full rounded-xl bg-[#252322] p-3 soft-shadow">
                          <div className="film-sprockets mb-2 h-2.5 w-full opacity-70" />
                          <img
                            src={scene.image}
                            alt={scene.alt}
                            loading="lazy"
                            className="aspect-[4/3] w-full rounded-xs object-cover"
                          />
                          <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] text-[#E8E1D9]">
                            <span>FRAME 04A</span>
                            <span>KODAK GOLD 200</span>
                          </div>
                          <div className="film-sprockets mt-2 h-2.5 w-full opacity-70" />
                        </div>
                      </div>
                    )}

                    {scene.frameStyle === 'postcard' && (
                      <div className="relative mx-auto max-w-lg overflow-hidden rounded-2xl border border-line bg-[#FFFEFC] p-3 soft-shadow">
                        <img
                          src={scene.image}
                          alt={scene.alt}
                          loading="lazy"
                          className="aspect-[16/10] w-full rounded-xl object-cover"
                        />
                        <div className="mt-3 flex items-center justify-between border-t border-dashed border-line pt-3 px-1">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-widest text-subtle">
                              Air Mail · Postcard
                            </p>
                            <p className="font-[family-name:var(--font-hand)] text-xl text-cherry">
                              wish you were right here
                            </p>
                          </div>
                          {/* Delicate dashed travel path */}
                          <svg
                            viewBox="0 0 110 34"
                            className="h-8 w-24 text-cherry/65"
                            fill="none"
                            aria-hidden="true"
                          >
                            <circle cx="8" cy="24" r="3.5" fill="currentColor" />
                            <path
                              d="M12 22 C 36 2, 74 2, 98 22"
                              stroke="currentColor"
                              strokeWidth="1.4"
                              strokeDasharray="3 4"
                            />
                            <circle cx="102" cy="24" r="3.5" fill="currentColor" />
                          </svg>
                        </div>
                      </div>
                    )}

                    {scene.frameStyle === 'letter' && (
                      <div className="relative mx-auto max-w-lg rounded-2xl border border-line bg-[#FFFEFC] p-3 soft-shadow">
                        <div className="tape-strip-sage absolute -top-2.5 right-10 h-5 w-16 rotate-3" />
                        <img
                          src={scene.image}
                          alt={scene.alt}
                          loading="lazy"
                          className="aspect-[4/3] w-full rounded-xl object-cover"
                        />
                        <p className="mt-3 px-2 font-[family-name:var(--font-hand)] text-2xl text-[#352C29]">
                          “{scene.note}”
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
