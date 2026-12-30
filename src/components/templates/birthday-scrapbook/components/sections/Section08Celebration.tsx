import React, { useEffect, useState } from 'react';
import { useInView } from '../../hooks/useInView';
import { musicBox } from '../../utils/musicBox';
import {
  DaisySticker,
  FloralBottomBorder,
  FourPointSparkle,
  HandDrawnHeart,
  HangingCornerRibbon,
  MagazineHappyBirthday,
  MiniButterfly,
  PartyPopper,
  WashiTape,
} from '../ScrapbookAssets';

interface ConfettiPiece {
  id: number;
  left: number;
  top: number;
  cx: number;
  cy: number;
  cr: number;
  color: string;
  shape: 'rect' | 'heart' | 'sparkle' | 'dot';
  delay: number;
  duration: number;
}

const CONFETTI_COLORS = ['#F2B8C8', '#F2D991', '#B8DCD3', '#B8D9E8', '#D77D98', '#FAD1DD', '#E68BA8'];

function buildConfetti(seedOffset = 0): ConfettiPiece[] {
  return Array.from({ length: 44 }, (_, i) => {
    const n = i + seedOffset * 13;
    const s1 = Math.sin(n * 19.31 + 1.1) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(n * 41.73 + 2.7) * 43758.5453;
    const r2 = s2 - Math.floor(s2);
    return {
      id: i,
      left: 10 + r1 * 80,
      top: 6 + r2 * 34,
      cx: (r1 - 0.5) * 180,
      cy: 180 + r2 * 210,
      cr: (r2 - 0.5) * 620,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      shape: i % 4 === 0 ? 'heart' : i % 5 === 0 ? 'sparkle' : i % 3 === 0 ? 'dot' : 'rect',
      delay: r1 * 480,
      duration: 1900 + r2 * 1200,
    };
  });
}

function getFunnyFortunes(name: string): string[] {
  return [
    `Official Birthday Law: ${name} is 100% allowed to eat cake for breakfast today.`,
    `Age update: Still effortlessly cool, still zero flaws detected.`,
    `Warning: Dangerous levels of main-character energy detected around ${name} all year.`,
    `Birthday superpower unlocked: Everyone has to agree with ${name} for the next 24 hours.`,
    `Fun fact: Cake calories officially do not count on your birthday. Science said so.`,
    `Breaking news: The moon itself is jealous of how bright ${name} shines today.`,
  ];
}

function getHugMilestone(count: number, name: string): string {
  if (count === 0) return `Tap to send ${name} a birthday hug`;
  if (count === 1) return `1 birthday hug sent — warm & cozy!`;
  if (count < 5) return `${count} hugs sent — keep 'em coming!`;
  if (count < 10) return `${count} hugs sent — careful, extreme sweetness!`;
  if (count < 18) return `${count} hugs — certified favourite human status!`;
  return `${count} hugs — maximum birthday love overload!`;
}

interface Section08CelebrationProps {
  recipientName: string;
  finalWish: string;
  senderName: string;
  replayKey: number;
  onPrev?: () => void;
  onReplay: () => void;
  onSaveKeepsake?: () => void;
}

export const Section08Celebration: React.FC<Section08CelebrationProps> = ({
  recipientName,
  finalWish,
  senderName,
  replayKey,
  onPrev,
  onReplay,
  onSaveKeepsake,
}) => {
  const { ref, inView } = useInView(0.28);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [hasAutoPlayed, setHasAutoPlayed] = useState(false);
  const [fortuneIndex, setFortuneIndex] = useState<number | null>(null);
  const [hugCount, setHugCount] = useState(0);
  const [hugBursts, setHugBursts] = useState<number[]>([]);

  const fortunes = getFunnyFortunes(recipientName);

  // Trigger a gentle pastel confetti celebration once when reaching the final page
  useEffect(() => {
    if (inView && !hasAutoPlayed) {
      setHasAutoPlayed(true);
      setConfettiTrigger((c) => c + 1);
    }
  }, [inView, hasAutoPlayed]);

  // Reset auto-celebration when user replays from the top
  useEffect(() => {
    if (replayKey > 0) {
      setHasAutoPlayed(false);
    }
  }, [replayKey]);

  const handlePopConfetti = () => {
    setConfettiTrigger((c) => c + 1);
    musicBox.playCelebrationFanfare();
  };

  const handleDrawFortune = () => {
    const nextIdx = fortuneIndex === null ? 0 : (fortuneIndex + 1) % fortunes.length;
    setFortuneIndex(nextIdx);
    setConfettiTrigger((c) => c + 1);
    musicBox.playPop(nextIdx);
  };

  const handleSendHug = () => {
    const nextCount = hugCount + 1;
    setHugCount(nextCount);
    const id = Date.now() + Math.random();
    setHugBursts((prev) => [...prev.slice(-5), id]);
    if (nextCount % 5 === 0) {
      musicBox.playCelebrationFanfare();
      setConfettiTrigger((c) => c + 1);
    } else {
      musicBox.playHeartDing();
    }
    window.setTimeout(() => {
      setHugBursts((prev) => prev.filter((item) => item !== id));
    }, 1500);
  };

  const confettiPieces = confettiTrigger > 0 ? buildConfetti(confettiTrigger) : [];

  return (
    <section
      ref={ref}
      id="section-celebration"
      aria-label="Final Happy Birthday Celebration"
      className={`scrapbook-sheet mobile-tall ivory-cardstock paper-grain reveal-section ${
        inView ? 'is-visible' : ''
      }`}
    >
      {/* TOP-LEFT LONG BLUSH HANGING SATIN RIBBON BOW */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[1%] -top-[1%] w-[14%] sm:w-[11.5%] z-20 anim-drop-down"
        style={{ '--delay': '100ms' } as React.CSSProperties}
      >
        <div className="animate-ribbon-sway">
          <HangingCornerRibbon className="w-full h-auto" />
        </div>
      </div>

      {/* TOP-RIGHT CURVED CASCADE OF MUTED GREEN BUTTERFLIES & TINY FLOWERS */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[2%] top-[4%] w-[18%] h-[68%] z-20 anim-from-right"
        style={{ '--delay': '220ms' } as React.CSSProperties}
      >
        <div
          className="absolute right-[18%] top-[2%] w-[36%] animate-butterfly"
          style={{ '--base-rot': '-15deg' } as React.CSSProperties}
        >
          <MiniButterfly variant="sage" className="w-full h-auto" />
        </div>
        <DaisySticker
          className="absolute right-[44%] top-[16%] w-5 h-5 sm:w-6 sm:h-6 opacity-90"
          petalColor="#F6E5A6"
          centerColor="#D8B364"
        />
        <div
          className="absolute right-[8%] top-[28%] w-[32%] animate-butterfly"
          style={{ '--base-rot': '18deg' } as React.CSSProperties}
        >
          <MiniButterfly variant="cream" className="w-full h-auto" />
        </div>
        <DaisySticker
          className="absolute right-[26%] top-[48%] w-5 h-5 opacity-85"
          petalColor="#E2E9CC"
          centerColor="#D9B467"
        />
        <div
          className="absolute right-[6%] top-[62%] w-[28%] animate-butterfly"
          style={{ '--base-rot': '-12deg' } as React.CSSProperties}
        >
          <MiniButterfly variant="sage" className="w-full h-auto opacity-85" />
        </div>
        <FourPointSparkle
          className="absolute right-[38%] top-[36%] w-3.5 h-3.5 opacity-70"
          color="#D0B780"
        />
      </div>

      {/* LOWER-LEFT INTERACTIVE PARTY POPPER (Wiggles playfully & launches confetti!) */}
      <button
        type="button"
        onClick={handlePopConfetti}
        aria-label="Pop pastel celebration confetti"
        title="Tap for confetti"
        className="group absolute left-[4%] sm:left-[7%] bottom-[13%] w-[26%] sm:w-[22%] md:w-[22%] z-30 cursor-pointer bg-transparent border-0 p-0 transition-transform duration-300 hover:scale-108 active:scale-92 anim-from-left"
        style={{ '--delay': '180ms' } as React.CSSProperties}
      >
        <div className="animate-popper-wiggle">
          <PartyPopper className="w-full h-auto" />
        </div>
        <span className="inline-block -mt-2 px-2.5 py-0.5 bg-[#FFFAF9]/95 border border-[#E6B8C8] rounded-[2px] font-caveat font-bold text-[13px] sm:text-[15px] text-[#A4385D] shadow-xs group-hover:bg-[#FCE8ED] transition-colors">
          Pop me! ✨
        </span>
      </button>

      {/* MAIN ENHANCED CELEBRATION SHOWCASE (Headline, Wish Card, Funny Interactive Surprises & Controls) */}
      <div className="relative z-30 w-full h-full flex flex-col items-center justify-center px-5 py-16 md:p-0">
        <div className="relative md:absolute md:left-[57%] md:top-[45%] md:-translate-x-1/2 md:-translate-y-1/2 flex flex-col items-center text-center w-full max-w-[560px] md:w-[58%]">
          {/* Twinkling sparkles around headline */}
          <FourPointSparkle
            className="pointer-events-none hidden sm:block absolute -left-4 top-2 w-5 h-5 opacity-80"
            color="#E8A2B8"
          />
          <FourPointSparkle
            className="pointer-events-none hidden sm:block absolute -right-2 top-6 w-4 h-4 opacity-75"
            color="#E5C67B"
          />

          {/* Romantic Personalized Dedication */}
          <p
            className="font-allura text-[#C86688] text-[clamp(1.7rem,3vw,2.6rem)] leading-none mb-1.5 anim-drop-down select-none"
            style={{ '--delay': '110ms' } as React.CSSProperties}
          >
            Cheers to you, {recipientName}
          </p>

          <MagazineHappyBirthday size="finale" animate={inView} replayKey={replayKey} />

          {/* Hand-taped Blush Celebration Stationery Card */}
          <div
            className="relative mt-4 sm:mt-5 w-full max-w-[470px] bg-[#FDF1F5]/92 border border-[#ECC3D1] px-5 py-4 sm:px-6 sm:py-4.5 torn-note-edge anim-pop-up"
            style={
              {
                '--delay': '340ms',
                boxShadow: '2px 5px 14px rgba(112, 54, 73, 0.13)',
              } as React.CSSProperties
            }
          >
            <WashiTape
              color="pink"
              className="absolute -top-2.5 left-[38%] w-[24%] h-4"
              style={{ transform: 'rotate(-2deg)' }}
            />

            <p className="font-caveat font-semibold text-[#8E3255] text-[clamp(1.05rem,1.65vw,1.42rem)] leading-snug">
              {finalWish}
            </p>
            <span className="block font-allura text-[#C56787] text-[clamp(1.3rem,1.9vw,1.7rem)] mt-0.5 leading-tight">
              — {senderName}
            </span>

            {/* Funny & Engaging Interactive Buttons Row */}
            <div className="mt-3.5 pt-3 border-t border-[#EED3DC]/80 flex flex-wrap items-center justify-center gap-2.5">
              {/* Interactive Funny Birthday Fortune Button */}
              <button
                type="button"
                onClick={handleDrawFortune}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FFFAF9] hover:bg-[#FCE8ED] text-[#9A2F57] border border-[#E4B0C2] rounded-[2px] font-caveat font-bold text-[16px] sm:text-[17px] leading-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
                style={{ boxShadow: '1px 2px 6px rgba(112, 54, 73, 0.11)' }}
              >
                <FourPointSparkle className="w-3.5 h-3.5" color="#D9A84E" />
                <span>{fortuneIndex === null ? 'Pull Funny Birthday Fortune' : 'Another Funny Fortune'}</span>
              </button>

              {/* Interactive Birthday Hug Counter Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={handleSendHug}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#FCE8ED] hover:bg-[#F5CAD5] text-[#9A2F57] border border-[#E2A8BC] rounded-[2px] font-caveat font-bold text-[16px] sm:text-[17px] leading-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:scale-92 whitespace-nowrap"
                  style={{ boxShadow: '1px 2px 6px rgba(112, 54, 73, 0.12)' }}
                >
                  <HandDrawnHeart className="w-3.5 h-3.5" color="#C43B64" />
                  <span>Send a Hug {hugCount > 0 ? `(${hugCount})` : ''}</span>
                </button>

                {/* Rising mini hearts bursting from hug button */}
                {hugBursts.map((burstId) => (
                  <div
                    key={burstId}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-visible z-40"
                  >
                    {[
                      { left: '20%', hx: '-18px', d: '0ms', c: '#C43B64' },
                      { left: '50%', hx: '8px', d: '70ms', c: '#E683A4' },
                      { left: '78%', hx: '20px', d: '120ms', c: '#B51E56' },
                    ].map((h, i) => (
                      <div
                        key={i}
                        className="absolute -top-2 w-4 h-4"
                        style={
                          {
                            left: h.left,
                            '--hx': h.hx,
                            animation: `heartFloatUp 1.35s ease-out ${h.d} forwards`,
                          } as React.CSSProperties
                        }
                      >
                        <HandDrawnHeart className="w-full h-full" color={h.c} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Funny Birthday Fortune Raffle Ticket Reveal */}
            {fortuneIndex !== null && (
              <div
                key={fortuneIndex}
                className="mt-3 px-4 py-2.5 bg-[#FFFBF2] border border-dashed border-[#D8B480] rounded-[2px] animate-ticket-pop"
                style={{ boxShadow: '1px 3px 7px rgba(124, 76, 48, 0.1)' }}
              >
                <p className="font-caveat font-semibold text-[#8A3454] text-[17px] sm:text-[18px] leading-snug">
                  “{fortunes[fortuneIndex]}”
                </p>
              </div>
            )}

            {/* Playful Hug Milestone Reaction */}
            <p className="mt-2 font-cormorant italic text-[13px] text-[#9A526D]">
              {getHugMilestone(hugCount, recipientName)}
            </p>
          </div>

          {/* Handwritten Back, Replay & Save Keepsake Controls */}
          <div
            className="mt-4 flex flex-wrap items-center justify-center gap-2.5 anim-pop-up"
            style={{ '--delay': '480ms' } as React.CSSProperties}
          >
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 font-caveat font-semibold text-[16px] sm:text-[18px] text-[#8E3657] bg-[#FFFAF9] hover:bg-[#FCE8ED] border border-[#E6B3C3] rounded-[2px] cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                style={{ boxShadow: '1px 2px 6px rgba(112, 54, 73, 0.1)' }}
              >
                <span>← Back</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 font-caveat font-semibold text-[16px] sm:text-[18px] text-[#A93961] bg-[#FCE8ED]/90 hover:bg-[#F8DCE3] border border-[#E6B3C3] rounded-[2px] cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
              style={{ boxShadow: '1px 2px 6px rgba(112, 54, 73, 0.12)' }}
            >
              <span>Let&apos;s do it again</span>
              <HandDrawnHeart className="w-3.5 h-3.5" color="#C43B64" />
            </button>

            {onSaveKeepsake && (
              <button
                type="button"
                onClick={onSaveKeepsake}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 font-caveat font-semibold text-[16px] sm:text-[18px] text-[#8E3657] bg-[#FFFAF9] hover:bg-[#FCE8ED] border border-[#E6B3C3] rounded-[2px] cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
                style={{ boxShadow: '1px 2px 6px rgba(112, 54, 73, 0.1)' }}
              >
                <span>Save Wish Note</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* GENTLE PASTEL CONFETTI CELEBRATION BURST */}
      {confettiTrigger > 0 && (
        <div
          key={confettiTrigger}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-40"
        >
          {confettiPieces.map((p) => (
            <div
              key={p.id}
              className="absolute"
              style={
                {
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  '--cx': `${p.cx}px`,
                  '--cy': `${p.cy}px`,
                  '--cr': `${p.cr}deg`,
                  animation: `confettiFall ${p.duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${p.delay}ms forwards`,
                } as React.CSSProperties
              }
            >
              {p.shape === 'heart' && <HandDrawnHeart className="w-3.5 h-3.5" color={p.color} />}
              {p.shape === 'sparkle' && <FourPointSparkle className="w-3.5 h-3.5" color={p.color} />}
              {p.shape === 'dot' && (
                <span
                  className="block w-2 h-2 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
              )}
              {p.shape === 'rect' && (
                <span
                  className="block w-2.5 h-1.5 rounded-[1px]"
                  style={{ backgroundColor: p.color }}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* FULLER CONTINUOUS FLORAL BOTTOM TRIM */}
      <div className="absolute inset-x-0 bottom-0 h-[15%] z-20 pointer-events-none">
        <FloralBottomBorder fuller={true} className="h-full" />
      </div>
    </section>
  );
};
