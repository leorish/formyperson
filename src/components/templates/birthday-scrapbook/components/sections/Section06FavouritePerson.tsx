import React, { useState } from 'react';
import { ROSE_GIFTBOX_ASSET } from '../../config/birthdayConfig';
import { useInView } from '../../hooks/useInView';
import { musicBox } from '../../utils/musicBox';
import {
  DaisySticker,
  FourPointSparkle,
  GoldBinderClip,
  HandDrawnHeart,
  PinkMushroomSticker,
  SatinBow,
  ScrapbookImage,
} from '../ScrapbookAssets';
import { SlideStoryButtons } from '../SlideStoryButtons';

interface Section06FavouritePersonProps {
  message: string;
  scenePhoto?: string;
  onPrev?: () => void;
  onNext?: () => void;
}

export const Section06FavouritePerson: React.FC<Section06FavouritePersonProps> = ({
  message,
  scenePhoto,
  onPrev,
  onNext,
}) => {
  const { ref, inView } = useInView(0.18);
  const activeScene = scenePhoto || ROSE_GIFTBOX_ASSET;
  const isDefaultRose = activeScene === ROSE_GIFTBOX_ASSET;
  const [petalBursts, setPetalBursts] = useState<number[]>([]);
  const [mushroomBooped, setMushroomBooped] = useState(false);

  const handleBouquetTap = () => {
    musicBox.playSparkleChime();
    const id = Date.now() + Math.random();
    setPetalBursts((prev) => [...prev.slice(-4), id]);
    window.setTimeout(() => {
      setPetalBursts((prev) => prev.filter((item) => item !== id));
    }, 1800);
  };

  const handleMushroomBoop = () => {
    musicBox.playPop(4);
    setMushroomBooped(true);
  };

  return (
    <section
      ref={ref}
      id="section-favourite-person"
      aria-label="My Favourite Person"
      className={`scrapbook-sheet mobile-tall ivory-cardstock paper-grain reveal-section ${
        inView ? 'is-visible' : ''
      }`}
    >
      <div className="relative w-full h-full flex flex-col-reverse md:block p-6 sm:p-8 md:p-0 gap-6">
        {/* CENTRE-LEFT 3-LAYER OVERLAPPING STATIONERY STACK + GOLD BINDER CLIP */}
        <div
          className="relative w-full max-w-[430px] mx-auto md:mx-0 md:max-w-none md:absolute md:left-[10.5%] md:top-[14%] md:w-[45.5%] md:h-[74%] z-20 group anim-from-left"
          style={{ '--delay': '140ms' } as React.CSSProperties}
        >
          {/* Back layer: vintage cream botanical paper (-4.5deg) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 bg-[#F3ECD9] torn-note-edge"
            style={{
              transform: 'rotate(-4.5deg)',
              boxShadow: '2px 4px 10px rgba(112, 54, 73, 0.13)',
              backgroundImage:
                'radial-gradient(circle at 18% 22%, rgba(164, 164, 120, 0.14) 2px, transparent 2px), radial-gradient(circle at 80% 74%, rgba(207, 164, 155, 0.18) 2.5px, transparent 2.5px)',
              backgroundSize: '26px 26px',
            }}
          />

          {/* Middle layer: pale floral scrapbook sheet (+3deg) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 bg-[#F9EFEA]"
            style={{
              transform: 'rotate(2.8deg)',
              boxShadow: '2px 4px 9px rgba(112, 54, 73, 0.13)',
              backgroundImage:
                'radial-gradient(circle at 20% 25%, rgba(242, 184, 200, 0.35) 3px, transparent 4px), radial-gradient(circle at 75% 65%, rgba(180, 192, 150, 0.28) 3px, transparent 4px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Front layer: dusty blush matte stationery card (lifts gently on hover) */}
          <div
            className="relative w-full h-full px-7 py-10 sm:px-9 md:px-8 lg:px-10 flex flex-col items-center justify-center text-center transition-transform duration-300 ease-out group-hover:-translate-y-1"
            style={{
              backgroundColor: '#EED3DC',
              backgroundImage:
                'radial-gradient(circle at 28% 20%, rgba(255, 250, 249, 0.35), transparent 62%)',
              boxShadow: '2px 5px 12px rgba(112, 54, 73, 0.16)',
              borderRadius: '1px',
            }}
          >
            <p className="font-caveat font-semibold text-[#8A3253] text-[clamp(1.02rem,1.75vw,1.52rem)] leading-[1.36] whitespace-pre-line">
              {message}
            </p>
            <HandDrawnHeart className="w-4 h-4 mt-3 opacity-85" color="#B5456D" />
          </div>

          {/* Top-center metallic champagne-gold binder clip holding all layers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-7 sm:-top-8 left-1/2 -translate-x-1/2 w-12 sm:w-14 md:w-[15%] z-30"
          >
            <GoldBinderClip className="w-full h-auto" />
            <FourPointSparkle
              className="absolute -left-3 top-2 w-3.5 h-3.5 opacity-80"
              color="#D0B780"
            />
            <FourPointSparkle
              className="absolute -right-2 top-0 w-3 h-3 opacity-75"
              color="#E6CE94"
            />
          </div>

          {/* Bottom-left interactive cottagecore pink mushroom surprise */}
          <button
            type="button"
            onClick={handleMushroomBoop}
            aria-label="Boop the lucky birthday mushroom"
            title="Boop me!"
            className="group absolute -left-8 sm:-left-10 -bottom-6 w-20 sm:w-24 md:w-[27%] z-30 cursor-pointer bg-transparent border-0 p-0 transition-transform duration-200 hover:scale-110 active:scale-90"
            style={{ transform: 'rotate(-6deg)' }}
          >
            <PinkMushroomSticker
              className={`w-full h-auto transition-transform duration-300 ${
                mushroomBooped ? '-translate-y-1' : ''
              }`}
            />
            {mushroomBooped && (
              <span
                className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 bg-[#FFFBF2] border border-[#E6C5D0] rounded-[2px] font-caveat font-bold text-[13px] text-[#8E3657] shadow-xs animate-ticket-pop"
                style={{ transform: 'rotate(6deg)' }}
              >
                Boop! Lucky birthday mushroom ♡
              </span>
            )}
          </button>
          <DaisySticker
            className="pointer-events-none absolute left-[12%] -bottom-3 w-6 h-6 z-30"
            petalColor="#FFF9F4"
            centerColor="#E5A2B5"
          />
        </div>

        {/* UPPER-RIGHT ROMANTIC HANDWRITTEN HEADING: "My Favourite / Person" */}
        <div
          className="relative md:absolute md:right-[6%] md:top-[11%] md:w-[34%] z-30 text-center md:text-center anim-drop-down"
          style={{ '--delay': '240ms' } as React.CSSProperties}
        >
          <h2
            className="font-allura text-[#C87A93] text-[clamp(2.4rem,4.5vw,4.15rem)] leading-[0.95] select-none"
            style={{ transform: 'rotate(-3deg)' }}
          >
            <span className="block">My Favourite</span>
            <span className="block ml-6 sm:ml-10">Person</span>
          </h2>
        </div>

        {/* BOTTOM-RIGHT LUSH PINK ROSE & PEONY OPEN GIFT BOX BOUQUET (Tap for rose petals!) */}
        <button
          type="button"
          onClick={handleBouquetTap}
          aria-label="Tap the pink roses to float petals"
          title="Tap for rose petals"
          className="relative w-[82%] max-w-[340px] mx-auto md:mx-0 md:max-w-none md:absolute md:-right-[2%] md:-bottom-[3%] md:w-[44%] md:h-[58%] z-20 transition-transform duration-500 ease-out hover:-translate-y-1 hover:translate-x-[-3px] anim-from-right cursor-pointer bg-transparent border-0 p-0"
          style={{ '--delay': '340ms' } as React.CSSProperties}
        >
          <div className="relative w-full h-full aspect-[4/3] md:aspect-auto">
            <ScrapbookImage
              src={activeScene}
              alt="Open blush-pink stationery gift box filled with soft pink roses, peonies, and satin ribbons"
              className={
                isDefaultRose
                  ? 'mix-blend-multiply'
                  : 'rounded-2xl border-4 border-[#FFFAF9] shadow-md object-cover'
              }
              objectPosition="center center"
            />
            {/* Delicate layered blush satin bow near lower-right */}
            <SatinBow
              className="pointer-events-none absolute right-[8%] bottom-[6%] w-[24%] h-auto opacity-90 rotate-12"
              color="#F4C3D2"
            />

            {/* Floating pink rose petal bursts on click */}
            {petalBursts.map((burstId) => (
              <div
                key={burstId}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-visible z-30"
              >
                {[
                  { left: '28%', px: '-34px', py: '-160px', pr: '-140deg', c: '#F3B4C8', d: '0ms' },
                  { left: '42%', px: '12px', py: '-190px', pr: '180deg', c: '#FAD4DF', d: '80ms' },
                  { left: '54%', px: '36px', py: '-170px', pr: '150deg', c: '#E691AD', d: '40ms' },
                  { left: '66%', px: '-18px', py: '-150px', pr: '-170deg', c: '#F8C4D4', d: '130ms' },
                  { left: '36%', px: '28px', py: '-205px', pr: '210deg', c: '#F2A9BE', d: '160ms' },
                  { left: '60%', px: '-24px', py: '-185px', pr: '-190deg', c: '#FCE1EA', d: '110ms' },
                ].map((p, idx) => (
                  <svg
                    key={idx}
                    viewBox="0 0 24 24"
                    className="absolute top-[28%] w-4 h-4"
                    style={
                      {
                        left: p.left,
                        '--px': p.px,
                        '--py': p.py,
                        '--pr': p.pr,
                        animation: `petalBurstUp 1.65s ease-out ${p.d} forwards`,
                      } as React.CSSProperties
                    }
                  >
                    <path
                      d="M12 2 C17 5, 20 12, 16 19 C13 23, 8 22, 6 17 C3 11, 7 5, 12 2 Z"
                      fill={p.c}
                    />
                  </svg>
                ))}
              </div>
            ))}
          </div>
        </button>

        {/* Built-in slide story navigation */}
        <div className="relative flex justify-center md:block md:absolute md:left-[18%] md:bottom-[3.5%] z-40">
          <SlideStoryButtons
            onPrev={onPrev}
            onNext={onNext}
            nextLabel="A Letter For You"
          />
        </div>
      </div>
    </section>
  );
};
