import React, { useState } from 'react';
import { musicBox } from '../../utils/musicBox';
import {
  DaisySticker,
  FloralBottomBorder,
  FourPointSparkle,
  HandDrawnHeart,
  MagazineHappyBirthday,
  MiniButterfly,
  PinkButterflyLarge,
  PinkRoseSticker,
  WashiTape,
} from '../ScrapbookAssets';

interface Section01CoverProps {
  recipientName: string;
  replayKey: number;
  onStart?: () => void;
}

const BUTTERFLY_SPOTS = [
  { right: '3%', top: '5%', rot: '16deg' },
  { right: '11%', top: '16%', rot: '-14deg' },
  { right: '6%', top: '56%', rot: '22deg' },
  { right: '4%', top: '8%', rot: '10deg' },
];

export const Section01Cover: React.FC<Section01CoverProps> = ({
  recipientName,
  replayKey,
  onStart,
}) => {
  const [butterflyTaps, setButterflyTaps] = useState(0);

  const spot = BUTTERFLY_SPOTS[butterflyTaps % BUTTERFLY_SPOTS.length];
  const handleButterflyTap = () => {
    const next = butterflyTaps + 1;
    setButterflyTaps(next);
    if (next === 3) {
      musicBox.playCelebrationFanfare();
    } else {
      musicBox.playPop(next);
    }
  };

  const butterflyMessage =
    butterflyTaps === 0
      ? null
      : butterflyTaps === 1
      ? `Hehe! Catch me, ${recipientName}!`
      : butterflyTaps === 2
      ? 'Ooh, almost got me!'
      : `You caught me! Happy Birthday, ${recipientName} ♡`;
  return (
    <section
      id="section-cover"
      aria-label="Happy Birthday Cover"
      className="scrapbook-sheet pink-cardstock paper-grain"
    >
      {/* LAYER 2: LEFT-SIDE VINTAGE PAPER COLLAGE (22-28% width, cropped at left edge) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[30%] sm:w-[27%] z-10 overflow-hidden anim-from-left"
        style={{ '--delay': '120ms' } as React.CSSProperties}
      >
        {/* Torn cream stationery entering from upper-left */}
        <div
          className="absolute -left-[8%] -top-[4%] w-[86%] h-[42%] bg-[#F7EFE6] torn-paper-right p-3 sm:p-5"
          style={{
            transform: 'rotate(-3deg)',
            boxShadow: '2px 4px 10px rgba(112, 54, 73, 0.14)',
          }}
        >
          <p className="font-cormorant italic text-[9px] sm:text-[11px] md:text-[13px] tracking-wide text-[#A76980]/75 leading-tight">
            A Little Collection
          </p>
          <p className="font-allura text-[13px] sm:text-[18px] md:text-[22px] text-[#B86A85]/70 mt-0.5 leading-none">
            for {recipientName}
          </p>
          <div className="mt-2 space-y-1 opacity-35">
            <div className="h-[1px] w-[78%] bg-[#B38695]" />
            <div className="h-[1px] w-[62%] bg-[#B38695]" />
            <div className="h-[1px] w-[70%] bg-[#B38695]" />
          </div>
        </div>

        {/* Faded blush paper rectangle overlapping behind */}
        <div
          className="absolute left-[14%] top-[28%] w-[64%] h-[36%] bg-[#F7D7E0]/90 torn-note-edge"
          style={{
            transform: 'rotate(4deg)',
            boxShadow: '1px 3px 8px rgba(112, 54, 73, 0.12)',
          }}
        />

        {/* Aged vintage newspaper fragment */}
        <div
          className="absolute -left-[6%] top-[44%] w-[72%] h-[34%] bg-[#F2E9DB] p-2 sm:p-3 overflow-hidden"
          style={{
            transform: 'rotate(-5deg)',
            clipPath: 'polygon(0 4%, 95% 0, 100% 94%, 88% 100%, 0 96%)',
            boxShadow: '2px 4px 9px rgba(112, 54, 73, 0.14)',
          }}
        >
          <div className="text-[6px] sm:text-[7.5px] font-cormorant uppercase tracking-widest text-[#8B766C]/70 border-b border-[#CBBBA9] pb-0.5 mb-1">
            The Memory Gazette
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[5.5px] sm:text-[7px] leading-[1.25] text-[#8D7A70]/65 font-cormorant">
            <p>
              Wishing you sunlit mornings, quiet laughter, sweet flowers, and cherished keepsakes.
            </p>
            <p>
              Every tiny note tucked inside these pink pages holds a favourite memory of you.
            </p>
          </div>
        </div>

        {/* Miniature faded floral postcard near bottom-left */}
        <div
          className="absolute left-[4%] bottom-[13%] w-[56%] aspect-[4/3] bg-[#FFFAF7] p-1 sm:p-1.5"
          style={{
            transform: 'rotate(-7deg)',
            boxShadow: '2px 4px 10px rgba(84, 44, 57, 0.18)',
          }}
        >
          <div className="w-full h-full bg-gradient-to-br from-[#F9E3E9] via-[#F5EDF0] to-[#EAE5D8] relative flex items-center justify-center overflow-hidden">
            <PinkRoseSticker className="w-[54%] h-[54%] opacity-90" />
            <DaisySticker className="w-[30%] h-[30%] absolute -bottom-1 -right-1 opacity-85" />
            <span className="absolute top-1 left-1.5 font-cormorant italic text-[6px] sm:text-[8px] text-[#8E3657]/70">
              postale
            </span>
          </div>
          {/* Translucent tape holding the postcard */}
          <WashiTape
            color="cream"
            className="absolute -top-2 left-[28%] w-[44%] h-[14%]"
            style={{ transform: 'rotate(6deg)' }}
          />
        </div>

        {/* Small translucent pink butterfly on left collage */}
        <div
          className="absolute left-[36%] top-[14%] w-[26%] animate-butterfly"
          style={{ '--base-rot': '-18deg' } as React.CSSProperties}
        >
          <MiniButterfly variant="pink" className="w-full h-auto opacity-85" />
        </div>

        {/* Tiny pressed flower accent */}
        <DaisySticker className="absolute left-[56%] top-[53%] w-[16%] h-auto opacity-85 rotate-12" />
        <WashiTape
          color="pink"
          className="absolute left-[6%] top-[36%] w-[36%] h-[4.5%]"
          style={{ transform: 'rotate(-14deg)' }}
        />
      </div>

      {/* LAYER 6: INTERACTIVE PLAYFUL PINK BUTTERFLY (Catch-the-Butterfly surprise!) */}
      <button
        type="button"
        onClick={handleButterflyTap}
        aria-label="Catch the fluttering pink butterfly"
        title="Tap to catch the butterfly!"
        className="absolute w-[19%] sm:w-[17.5%] z-30 cursor-pointer bg-transparent border-0 p-0 transition-all duration-500 ease-out anim-from-right"
        style={
          {
            right: spot.right,
            top: spot.top,
            '--delay': '320ms',
          } as React.CSSProperties
        }
      >
        <div
          className="animate-butterfly hover:scale-108 active:scale-95 transition-transform"
          style={{ '--base-rot': spot.rot } as React.CSSProperties}
        >
          <PinkButterflyLarge className="w-full h-auto" />
        </div>
        {butterflyMessage && (
          <span
            key={butterflyTaps}
            className="mt-1 inline-block px-2.5 py-1 bg-[#FFFAF9]/95 border border-[#E5B3C4] rounded-[2px] font-caveat font-bold text-[13px] sm:text-[15px] text-[#9A3359] shadow-sm animate-ticket-pop whitespace-nowrap"
          >
            {butterflyMessage}
          </span>
        )}
      </button>

      {/* Subtle sparkles floating around the central birthday title */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
        <FourPointSparkle
          className="absolute left-[34%] top-[24%] w-3.5 h-3.5 sm:w-5 sm:h-5 opacity-80"
          color="#FFF3F7"
        />
        <FourPointSparkle
          className="absolute left-[78%] top-[62%] w-3 h-3 sm:w-4 sm:h-4 opacity-75"
          color="#FFEAF0"
        />
        <FourPointSparkle
          className="absolute left-[32%] top-[68%] w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 opacity-70"
          color="#FAD1DD"
        />
        <FourPointSparkle
          className="absolute left-[73%] top-[23%] w-3 h-3 sm:w-4 sm:h-4 opacity-70"
          color="#FFF5F8"
        />
      </div>

      {/* LAYER 7: CENTRAL HANDMADE MAGAZINE-CUTOUT "HAPPY BIRTHDAY" HEADLINE */}
      <div
        className="absolute z-30 flex flex-col items-center justify-center"
        style={{
          left: '57%',
          top: '46%',
          transform: 'translate(-50%, -50%)',
          width: '62%',
        }}
      >
        <p
          className="font-allura text-[#9A3359] text-[clamp(1.75rem,3.4vw,3rem)] leading-none mb-2 anim-drop-down select-none"
          style={{ '--delay': '120ms' } as React.CSSProperties}
        >
          for {recipientName}
        </p>

        <MagazineHappyBirthday size="cover" animate={true} replayKey={replayKey} />

        {/* Interactive Cover Story Trigger */}
        {onStart && (
          <button
            type="button"
            onClick={onStart}
            className="mt-6 sm:mt-8 inline-flex items-center gap-2 px-5 py-2.5 bg-[#FFFAF9]/92 hover:bg-[#FFFAF9] text-[#9A3359] border border-[#E5B3C4] rounded-[2px] cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03] active:scale-95 anim-pop-up whitespace-nowrap"
            style={
              {
                '--delay': '950ms',
                boxShadow: '2px 4px 12px rgba(120, 42, 70, 0.18)',
              } as React.CSSProperties
            }
          >
            <HandDrawnHeart className="w-4 h-4" color="#C85A7C" />
            <span className="font-caveat font-bold text-[19px] sm:text-[22px] leading-none">
              Open Your Birthday Story →
            </span>
          </button>
        )}
      </div>

      {/* LAYER 6: CONTINUOUS UNEVEN FLORAL TRIM ALONG BOTTOM EDGE */}
      <div
        className="absolute inset-x-0 bottom-0 h-[15%] z-20 pointer-events-none anim-pop-up"
        style={{ '--delay': '380ms' } as React.CSSProperties}
      >
        <FloralBottomBorder className="h-full" />
      </div>
    </section>
  );
};
