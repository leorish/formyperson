import React, { useEffect, useRef, useState } from 'react';
import { ScrapbookPhoto } from '../../config/birthdayConfig';
import { useInView } from '../../hooks/useInView';
import { musicBox } from '../../utils/musicBox';
import {
  DiscoBall,
  FourPointSparkle,
  GiftBoxesCluster,
  HandDrawnHeart,
  MiniCutoutWord,
  PinkRoseSticker,
  SatinBow,
  ScrapbookImage,
  StarSticker,
  StripedPartyHat,
} from '../ScrapbookAssets';
import { SlideStoryButtons } from '../SlideStoryButtons';

interface Section05ThingsILoveProps {
  photo: ScrapbookPhoto;
  appreciationLines: string[];
  onPrev?: () => void;
  onNext?: () => void;
}

export const Section05ThingsILove: React.FC<Section05ThingsILoveProps> = ({
  photo,
  appreciationLines,
  onPrev,
  onNext,
}) => {
  const { ref, inView } = useInView(0.18);
  const [heartBursts, setHeartBursts] = useState<number[]>([]);
  const [discoActive, setDiscoActive] = useState(false);
  const discoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (discoTimerRef.current !== null) {
        window.clearTimeout(discoTimerRef.current);
      }
    };
  }, []);

  const handleDiscoTap = () => {
    setDiscoActive(true);
    musicBox.playCelebrationFanfare();
    if (discoTimerRef.current !== null) {
      window.clearTimeout(discoTimerRef.current);
    }
    discoTimerRef.current = window.setTimeout(() => {
      setDiscoActive(false);
      discoTimerRef.current = null;
    }, 4200);
  };

  const handleHeartTap = () => {
    musicBox.playHeartDing();
    const id = Date.now() + Math.random();
    setHeartBursts((prev) => [...prev.slice(-4), id]);
    window.setTimeout(() => {
      setHeartBursts((prev) => prev.filter((item) => item !== id));
    }, 1700);
  };

  return (
    <section
      ref={ref}
      id="section-things-i-love"
      aria-label="Things I Love About You"
      className={`scrapbook-sheet mobile-tall ivory-cardstock paper-grain reveal-section ${
        inView ? 'is-visible' : ''
      }`}
    >
      {/* Soft pastel disco spotlight overlay when Birthday Disco Mode is active */}
      {discoActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle at 22% 38%, rgba(255, 224, 150, 0.28), transparent 42%), radial-gradient(circle at 72% 28%, rgba(242, 168, 200, 0.28), transparent 44%), radial-gradient(circle at 52% 76%, rgba(182, 220, 238, 0.26), transparent 46%)',
          }}
        />
      )}

      <div className="relative w-full h-full flex flex-col md:block p-6 sm:p-8 md:p-0 gap-6">
        {/* TOP HANDWRITTEN HEADING: "Things I Love About You" */}
        <div
          className="relative md:absolute md:right-[6%] md:top-[5%] md:w-[54%] z-30 text-center md:text-center anim-drop-down"
          style={{ '--delay': '100ms' } as React.CSSProperties}
        >
          <h2
            className="font-allura text-[#CF7B96] text-[clamp(2.35rem,4.7vw,4.35rem)] leading-[1.02] tracking-normal select-none"
            style={{ transform: 'rotate(-1.8deg)' }}
          >
            Things I Love About You
          </h2>
        </div>

        {/* LEFT-SIDE PERSONALISED BIRTHDAY PORTRAIT COLLAGE */}
        <div
          className="relative w-full max-w-[330px] mx-auto md:mx-0 md:max-w-none md:absolute md:left-[5%] md:top-[15%] md:w-[39%] md:h-[78%] flex flex-col items-center justify-center z-20 anim-from-left"
          style={{ '--delay': '180ms' } as React.CSSProperties}
        >
          <div className="relative w-[225px] sm:w-[255px] md:w-[76%] aspect-[4/4.6] flex items-center justify-center">
            {/* Interactive mirrored silver disco ball behind left side of portrait */}
            <button
              type="button"
              onClick={handleDiscoTap}
              aria-label="Spin the birthday disco ball"
              title="Tap for Birthday Disco Mode"
              className="group absolute -left-[16%] top-[18%] w-[36%] z-25 cursor-pointer bg-transparent border-0 p-0 transition-transform duration-300 hover:scale-110 active:scale-95"
            >
              <div className={discoActive ? 'animate-spin' : 'transition-transform duration-500 group-hover:rotate-12'}>
                <DiscoBall className="w-full h-auto" />
              </div>
              {discoActive && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 bg-[#FFFBF2] border border-[#E5C67B] rounded-[2px] font-caveat font-bold text-[13px] text-[#9A3A5C] shadow-xs animate-ticket-pop">
                  Birthday Disco Mode!
                </span>
              )}
            </button>

            {/* Striped cone birthday party hat perched above head */}
            <div
              className="pointer-events-none absolute left-[44%] -top-[10%] w-[28%] z-30"
              style={{ transform: 'rotate(11deg)' }}
            >
              <StripedPartyHat className="w-full h-auto" />
            </div>

            {/* Pink satin bow near upper-right */}
            <div
              className="pointer-events-none absolute -right-[8%] top-[18%] w-[30%] z-30"
              style={{ transform: 'rotate(14deg)' }}
            >
              <SatinBow className="w-full h-auto" color="#F3AEC3" />
            </div>

            {/* Cutout-style portrait with crisp white die-cut sticker border */}
            <div
              className="relative w-[78%] h-[82%] z-20 bg-[#FFFAF9] p-1.5 overflow-hidden"
              style={{
                borderRadius: '46% 48% 36% 40% / 44% 46% 32% 34%',
                boxShadow:
                  '0 0 0 3px #FFFAF9, 3px 6px 14px rgba(105, 43, 65, 0.2)',
                transform: 'rotate(-2deg)',
              }}
            >
              <div
                className="w-full h-full overflow-hidden bg-[#FFFAF9]"
                style={{
                  borderRadius: '44% 46% 34% 38% / 42% 44% 30% 32%',
                }}
              >
                <ScrapbookImage
                  src={photo.src}
                  alt={photo.alt}
                  objectPosition={photo.objectPosition}
                />
              </div>
            </div>

            {/* Pink roses & raspberry star stickers around collage */}
            <PinkRoseSticker className="pointer-events-none absolute -right-[10%] bottom-[16%] w-[28%] h-auto z-30 rotate-12" />
            <StarSticker
              className="pointer-events-none absolute -left-[8%] bottom-[22%] w-[16%] h-auto z-30 -rotate-12"
              color="#D94E7A"
            />
            <StarSticker
              className="pointer-events-none absolute right-[6%] top-[44%] w-[12%] h-auto z-30 rotate-12"
              color="#F29CB7"
            />
            <StarSticker
              className="pointer-events-none absolute left-[8%] top-[10%] w-[11%] h-auto z-30 rotate-6"
              color="#E26D92"
            />
            <FourPointSparkle
              className="pointer-events-none absolute right-[16%] top-[6%] w-4 h-4 z-30"
              color="#D77D98"
            />
          </div>

          {/* Bold magazine cutout typography "BIRTHDAY" below portrait */}
          <div className="relative -mt-5 sm:-mt-6 z-30">
            <MiniCutoutWord
              word="BIRTHDAY"
              palette="silver"
              className="text-[clamp(1.05rem,2.35vw,1.95rem)]"
            />
          </div>
        </div>

        {/* RIGHT-SIDE OVERSIZED SOFT PINK PAPER HEART WITH APPRECIATION LIST */}
        <div
          className="relative w-full max-w-[440px] mx-auto md:mx-0 md:max-w-none md:absolute md:right-[5.5%] md:top-[16%] md:w-[50%] md:h-[78%] flex items-center justify-center z-20 anim-pop-up"
          style={{ '--delay': '260ms' } as React.CSSProperties}
        >
          <button
            type="button"
            onClick={handleHeartTap}
            aria-label="Send floating hearts"
            className="relative w-full aspect-[1.06/1] md:aspect-auto md:h-full flex items-center justify-center animate-heart-breathe cursor-pointer bg-transparent border-0 p-0 text-center"
          >
            {/* Precision SVG paper heart with slight handmade softness */}
            <svg
              viewBox="0 0 420 385"
              fill="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full"
              style={{
                filter: 'drop-shadow(2px 6px 14px rgba(142, 54, 87, 0.14))',
              }}
            >
              <defs>
                <radialGradient id="paperHeartGrad" cx="42%" cy="32%" r="72%">
                  <stop offset="0%" stopColor="#F9CEDB" />
                  <stop offset="65%" stopColor="#F2B8C9" />
                  <stop offset="100%" stopColor="#E9A5BA" />
                </radialGradient>
              </defs>
              <path
                d="M210 368 C196 355, 22 248, 16 132 C12 58, 68 14, 132 18 C172 20, 196 46, 210 72 C224 46, 248 20, 288 18 C352 14, 408 58, 404 132 C398 248, 224 355, 210 368 Z"
                fill="url(#paperHeartGrad)"
              />
            </svg>

            {/* Appreciation text carefully fitted within heart curves */}
            <div className="relative z-10 w-[72%] sm:w-[68%] -mt-6 sm:-mt-8 text-center flex flex-col items-center gap-1.5 sm:gap-2 md:gap-2.5">
              {appreciationLines.map((line, i) => (
                <p
                  key={i}
                  className="font-caveat font-semibold text-[#7E2949] text-[clamp(0.92rem,1.45vw,1.32rem)] leading-[1.24] transition-all duration-700 ease-out"
                  style={{
                    opacity: inView ? 1 : 0,
                    transform: inView ? 'translateY(0)' : 'translateY(10px)',
                    transitionDelay: `${180 + i * 110}ms`,
                  }}
                >
                  {line}
                </p>
              ))}
              <span className="mt-1 font-cormorant italic text-[11px] sm:text-[12px] text-[#9A4062]/80">
                Tap the heart ♡
              </span>
            </div>

            {/* Floating mini heart bursts on tap */}
            {heartBursts.map((burstId) => (
              <div
                key={burstId}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-visible z-30"
              >
                {[
                  { left: '26%', top: '34%', hx: '-26px', delay: '0ms', color: '#D44C7A' },
                  { left: '46%', top: '26%', hx: '12px', delay: '90ms', color: '#FFFAF9' },
                  { left: '66%', top: '36%', hx: '28px', delay: '150ms', color: '#C85A7C' },
                  { left: '38%', top: '48%', hx: '-14px', delay: '210ms', color: '#E883A4' },
                  { left: '58%', top: '46%', hx: '18px', delay: '60ms', color: '#B51E56' },
                ].map((h, idx) => (
                  <div
                    key={idx}
                    className="absolute w-5 h-5"
                    style={
                      {
                        left: h.left,
                        top: h.top,
                        '--hx': h.hx,
                        animation: `heartFloatUp 1.5s ease-out ${h.delay} forwards`,
                      } as React.CSSProperties
                    }
                  >
                    <HandDrawnHeart className="w-full h-full" color={h.color} />
                  </div>
                ))}
              </div>
            ))}
          </button>
        </div>

        {/* BOTTOM-RIGHT WRAPPED GIFT BOXES CLUSTER OVERLAPPING HEART */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute -right-[2%] -bottom-[3%] w-[24%] md:w-[21%] z-30 anim-from-right"
          style={{ '--delay': '440ms' } as React.CSSProperties}
        >
          <GiftBoxesCluster className="w-full h-auto" />
        </div>

        {/* Built-in slide story navigation */}
        <div className="relative flex justify-center md:block md:absolute md:left-[6%] md:bottom-[3.5%] z-40">
          <SlideStoryButtons
            onPrev={onPrev}
            onNext={onNext}
            nextLabel="My Favourite Person"
          />
        </div>
      </div>
    </section>
  );
};
