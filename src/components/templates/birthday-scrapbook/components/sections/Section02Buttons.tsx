import React, { useState } from 'react';
import { useInView } from '../../hooks/useInView';
import { musicBox } from '../../utils/musicBox';
import {
  DaisySticker,
  FourPointSparkle,
  HandDrawnHeart,
  WashiTape,
} from '../ScrapbookAssets';
import { SlideStoryButtons } from '../SlideStoryButtons';

interface ButtonSpec {
  id: number;
  x: number; // % inside left paper
  y: number; // % inside left paper
  size: number; // % width relative to left panel
  color: string;
  rim: string;
  holes: 2 | 4 | 'flower' | 'sequin' | 'heart';
  rot: number;
  thread?: string;
  translucent?: boolean;
}

const VINTAGE_BUTTONS: ButtonSpec[] = [
  // Dominant large turquoise-blue button (~13% of left paper)
  { id: 1, x: 35, y: 54, size: 15.5, color: '#4A89B8', rim: '#326791', holes: 4, rot: 14, thread: '#F3EDDF' },
  // Surrounding assorted vintage buttons (36 total, organically scattered & some edge-cropped)
  { id: 2, x: 8, y: 9, size: 10.5, color: '#D49A6A', rim: '#A36D40', holes: 4, rot: -18 },
  { id: 3, x: 26, y: 7, size: 8.2, color: '#83C4D8', rim: '#5A9BB0', holes: 2, rot: 22 },
  { id: 4, x: 44, y: 12, size: 9.2, color: '#E8A4B8', rim: '#BD738B', holes: 4, rot: -12, thread: '#FFF8F5' },
  { id: 5, x: 60, y: 5, size: 7.5, color: '#6E7F52', rim: '#4E5C38', holes: 4, rot: 30 },
  { id: 6, x: 78, y: 9, size: 11.8, color: '#9D88B8', rim: '#745E91', holes: 4, rot: -25, translucent: true },
  { id: 7, x: 95, y: 7, size: 9.5, color: '#E57A6E', rim: '#B85046', holes: 2, rot: 12 },
  { id: 8, x: 11, y: 26, size: 8.5, color: '#F2E7D3', rim: '#CFC0A5', holes: 4, rot: 8 },
  { id: 9, x: 28, y: 24, size: 11.4, color: '#C83B5E', rim: '#94213F', holes: 4, rot: -9, thread: '#FAD1DD' },
  { id: 10, x: 47, y: 29, size: 9.6, color: '#59423B', rim: '#3A2A25', holes: 4, rot: 19 },
  { id: 11, x: 63, y: 21, size: 7.2, color: '#B43E4B', rim: '#852732', holes: 2, rot: -32 },
  { id: 12, x: 74, y: 27, size: 10.2, color: '#DFC57B', rim: '#B5984C', holes: 4, rot: 6 },
  { id: 13, x: 91, y: 25, size: 10.8, color: '#3E484D', rim: '#23292D', holes: 4, rot: -15 },
  { id: 14, x: 4, y: 42, size: 9.8, color: '#E07AA1', rim: '#B44F77', holes: 2, rot: 25 },
  { id: 15, x: 19, y: 41, size: 10.6, color: '#B7D8C5', rim: '#84AE96', holes: 4, rot: -20 },
  { id: 16, x: 54, y: 43, size: 8.8, color: '#E9C66B', rim: '#BE9B3F', holes: 'flower', rot: 12 },
  { id: 17, x: 68, y: 44, size: 12.2, color: '#D2924E', rim: '#9F662B', holes: 4, rot: -11 },
  { id: 18, x: 88, y: 41, size: 8.2, color: '#B9D6E6', rim: '#87ACC2', holes: 2, rot: 28 },
  { id: 19, x: 98, y: 51, size: 9.4, color: '#C8A8C9', rim: '#987799', holes: 4, rot: -6 },
  { id: 20, x: 9, y: 60, size: 11.2, color: '#F5EDE2', rim: '#D3C5B4', holes: 4, rot: 15 },
  { id: 21, x: 21, y: 66, size: 7.4, color: '#DF647D', rim: '#AF3C55', holes: 'heart', rot: -14 },
  { id: 22, x: 54, y: 62, size: 8.5, color: '#9CC589', rim: '#6E995C', holes: 4, rot: 21 },
  { id: 23, x: 67, y: 60, size: 7.6, color: '#F4C5D3', rim: '#CC91A3', holes: 'sequin', rot: 0 },
  { id: 24, x: 82, y: 59, size: 10.6, color: '#E4896B', rim: '#B55E42', holes: 4, rot: -22 },
  { id: 25, x: 4, y: 78, size: 8.6, color: '#DE5D83', rim: '#AC365A', holes: 2, rot: 18 },
  { id: 26, x: 18, y: 81, size: 11.5, color: '#D6AA4F', rim: '#A57E2B', holes: 4, rot: -8, thread: '#8E3657' },
  { id: 27, x: 35, y: 77, size: 9.4, color: '#E9DDD0', rim: '#C2B1A0', holes: 4, rot: 11 },
  { id: 28, x: 49, y: 75, size: 8.2, color: '#8F84C2', rim: '#645A96', holes: 2, rot: -27, translucent: true },
  { id: 29, x: 64, y: 77, size: 11.8, color: '#E9B9C8', rim: '#BF889A', holes: 4, rot: 16 },
  { id: 30, x: 81, y: 76, size: 8.6, color: '#6E504B', rim: '#4B332F', holes: 4, rot: -13 },
  { id: 31, x: 96, y: 72, size: 9.6, color: '#A5C79B', rim: '#789C6D', holes: 'flower', rot: 24 },
  { id: 32, x: 9, y: 94, size: 10.2, color: '#8E5346', rim: '#63352B', holes: 4, rot: -19 },
  { id: 33, x: 27, y: 94, size: 8.4, color: '#F3D87D', rim: '#C9AC4E', holes: 2, rot: 7 },
  { id: 34, x: 44, y: 92, size: 11.2, color: '#F0DF8A', rim: '#C4B15B', holes: 4, rot: -15 },
  { id: 35, x: 61, y: 93, size: 8.8, color: '#B79BC6', rim: '#8C6F9C', holes: 4, rot: 20 },
  { id: 36, x: 78, y: 92, size: 9.8, color: '#C15574', rim: '#8F334E', holes: 4, rot: -5, thread: '#FFFAF9' },
  { id: 37, x: 95, y: 93, size: 12.2, color: '#9D344C', rim: '#6F1C30', holes: 4, rot: 12 },
];

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
}

interface Section02ButtonsProps {
  message: string;
  onPrev?: () => void;
  onNext?: () => void;
}

export const Section02Buttons: React.FC<Section02ButtonsProps> = ({
  message,
  onPrev,
  onNext,
}) => {
  const { ref, inView } = useInView(0.15);
  const [bursts, setBursts] = useState<SparkleBurst[]>([]);
  const [tappedIds, setTappedIds] = useState<number[]>([]);

  const handleButtonTap = (btn: ButtonSpec) => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-6), { id, x: btn.x, y: btn.y }]);
    const alreadyTapped = tappedIds.includes(btn.id);
    const nextCount = alreadyTapped ? tappedIds.length : tappedIds.length + 1;
    if (!alreadyTapped) {
      setTappedIds((prev) => [...prev, btn.id]);
    }
    if (!alreadyTapped && (nextCount === 3 || nextCount === 7)) {
      musicBox.playCelebrationFanfare();
    } else {
      musicBox.playPop(btn.id);
    }
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 680);
  };

  const secretUnlocked = tappedIds.length >= 3;
  const championUnlocked = tappedIds.length >= 7;

  return (
    <section
      ref={ref}
      id="section-buttons"
      aria-label="Colourful Buttons and Birthday Letter"
      className={`scrapbook-sheet mobile-tall paper-grain reveal-section ${
        inView ? 'is-visible' : ''
      }`}
      style={{ backgroundColor: '#F3BDCC' }}
    >
      <div className="relative w-full h-full flex flex-col md:block">
        {/* LEFT HALF: VINTAGE BUTTON COLLECTION ON IVORY/GINGHAM SCRAPBOOK SHEET */}
        <div
          className="relative w-full h-[270px] sm:h-[330px] md:h-full md:w-[50%] md:absolute md:left-0 md:top-0 overflow-hidden"
          style={{
            backgroundColor: '#FAF5EE',
            backgroundImage:
              'linear-gradient(90deg, rgba(242, 184, 200, 0.13) 50%, transparent 50%), linear-gradient(rgba(242, 184, 200, 0.13) 50%, transparent 50%)',
            backgroundSize: '34px 34px',
            boxShadow: '3px 0 10px rgba(112, 54, 73, 0.12)',
          }}
        >
          {VINTAGE_BUTTONS.map((btn, idx) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => handleButtonTap(btn)}
              aria-label={`Vintage decorative button ${btn.id}`}
              className="absolute cursor-pointer hover:z-20 focus-visible:z-30 rounded-full p-0 border-0 bg-transparent anim-button-pop"
              style={
                {
                  left: `${btn.x}%`,
                  top: `${btn.y}%`,
                  width: `${btn.size}%`,
                  aspectRatio: '1 / 1',
                  '--btn-rot': `${btn.rot}deg`,
                  '--delay': `${80 + (idx % 12) * 45}ms`,
                } as React.CSSProperties
              }
            >
              <span className="block w-full h-full transition-transform duration-200 ease-out hover:scale-115 hover:rotate-6 active:scale-95">
                <VintageButtonSVG spec={btn} />
              </span>
            </button>
          ))}

          {/* Interactive sparkle bursts when buttons are tapped */}
          {bursts.map((b) => (
            <div
              key={b.id}
              aria-hidden="true"
              className="pointer-events-none absolute z-30"
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
            >
              {[
                { tx: '-22px', ty: '-20px', c: '#FFEAF0' },
                { tx: '22px', ty: '-18px', c: '#F2D991' },
                { tx: '-16px', ty: '20px', c: '#B8D9E8' },
                { tx: '20px', ty: '18px', c: '#F2B8C8' },
                { tx: '0px', ty: '-28px', c: '#FFFAF9' },
              ].map((sp, i) => (
                <div
                  key={i}
                  className="absolute -left-2 -top-2 w-4 h-4"
                  style={
                    {
                      '--tx': sp.tx,
                      '--ty': sp.ty,
                      animation: 'sparkleBurst 620ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                    } as React.CSSProperties
                  }
                >
                  <FourPointSparkle className="w-full h-full" color={sp.c} />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* RIGHT HALF: PALE BLUSH BIRTHDAY MESSAGE STATIONERY */}
        <div className="relative w-full py-10 px-6 md:p-0 md:static flex items-center justify-center">
          {/* Botanical & newspaper backing scraps underneath */}
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute bg-[#EEE5D6] opacity-90"
            style={{
              left: '58%',
              top: '9%',
              width: '36%',
              height: '80%',
              transform: 'rotate(3.5deg)',
              clipPath: 'polygon(2% 1%, 98% 0%, 100% 97%, 0% 99%)',
              boxShadow: '2px 4px 9px rgba(112, 54, 73, 0.14)',
            }}
          >
            {/* Faint vintage botanical print lines */}
            <div className="absolute bottom-2 left-3 right-3 border-t border-[#C9B7A6]/60 pt-1 text-[7px] font-cormorant italic text-[#8D766D]/70">
              pressed blooms · sweet wishes · handmade stationery
            </div>
          </div>

          {/* Positioned pale blush rough-edged stationery sheet */}
          <div
            className="relative w-full max-w-[400px] md:max-w-none md:absolute md:left-[55%] md:top-[13%] md:w-[40%] md:h-[74%] z-20 anim-from-right"
            style={
              {
                filter: 'drop-shadow(2px 5px 10px rgba(112, 54, 73, 0.16))',
                '--delay': '240ms',
              } as React.CSSProperties
            }
          >
            {/* Decorative translucent tape along top */}
            <WashiTape
              color="mint"
              className="absolute -top-3 left-[36%] w-[28%] h-5 z-30"
              style={{ transform: 'rotate(-3deg)' }}
            />
            <WashiTape
              color="cream"
              className="absolute -top-2 right-[12%] w-[18%] h-4 z-30"
              style={{ transform: 'rotate(11deg)' }}
            />

            {/* Pale blush paper surface */}
            <div
              className="w-full h-full torn-note-edge px-6 py-8 sm:px-8 md:px-6 lg:px-9 flex flex-col items-center justify-center text-center"
              style={{
                backgroundColor: '#FBF0F2',
                backgroundImage:
                  'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.6), transparent 60%)',
              }}
            >
              <p className="font-caveat font-semibold text-[#A43A61] text-[clamp(1.05rem,1.85vw,1.58rem)] leading-[1.35] whitespace-pre-line">
                {message}
              </p>
              <HandDrawnHeart className="w-5 h-5 mt-3 opacity-85" color="#C85A7C" />

              {/* Interactive Button Secret Discovery */}
              <div className="mt-3.5 pt-2.5 border-t border-[#EED3DC]/75 w-full max-w-[270px]">
                {championUnlocked ? (
                  <p className="font-cormorant italic font-semibold text-[#B51E56] text-[13px] sm:text-[14px] leading-snug animate-ticket-pop">
                    Button Pop Champion ({tappedIds.length} popped)! Certified cute fidget master ♡
                  </p>
                ) : secretUnlocked ? (
                  <p className="font-cormorant italic font-semibold text-[#B51E56] text-[13px] sm:text-[14px] leading-snug animate-ticket-pop">
                    Secret found: You are loved more than words could ever hold! (Pop {7 - tappedIds.length} more for a funny badge)
                  </p>
                ) : (
                  <p className="font-cormorant italic text-[#A76980] text-[12px] sm:text-[13px]">
                    Tap {3 - tappedIds.length} more vintage {3 - tappedIds.length === 1 ? 'button' : 'buttons'} to reveal a secret
                  </p>
                )}
              </div>
            </div>

            {/* Right-edge craft embellishments (matching reference) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-3 top-[16%] w-8 h-8 sm:w-10 sm:h-10 z-30"
            >
              <DaisySticker className="w-full h-full" petalColor="#D5E3A8" centerColor="#F3C969" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-2.5 top-[42%] w-6 h-6 sm:w-7 sm:h-7 z-30"
            >
              <VintageButtonSVG
                spec={{
                  id: 99,
                  x: 0,
                  y: 0,
                  size: 100,
                  color: '#E78FAD',
                  rim: '#BC6181',
                  holes: 4,
                  rot: 15,
                }}
              />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-2 bottom-[14%] w-5 h-5 rounded-full bg-[#DFD6CE] border border-[#FFFAF9] shadow-sm z-30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 bottom-[12%] w-6 h-6 z-30 opacity-85"
            >
              <DaisySticker className="w-full h-full" petalColor="#FFF8F3" centerColor="#E8A5B8" />
            </div>
          </div>

          {/* Built-in slide story navigation */}
          <div className="mt-6 md:mt-0 md:absolute md:right-[5%] md:bottom-[3.5%] z-40">
            <SlideStoryButtons
              onPrev={onPrev}
              onNext={onNext}
              nextLabel="Your Special Date"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   REALISTIC 3D VINTAGE SEWING BUTTON SVG
   ============================================================================ */
const VintageButtonSVG: React.FC<{ spec: ButtonSpec }> = ({ spec }) => {
  const { color, rim, holes, thread, translucent } = spec;
  const gradId = `btn-g-${spec.id}`;

  if (holes === 'heart') {
    return (
      <svg viewBox="0 0 48 48" className="w-full h-full" style={{ filter: 'drop-shadow(1px 2px 3px rgba(84,44,57,0.22))' }}>
        <path
          d="M24 41 C20 37, 6 27, 6 16 C6 9, 12 6, 17.5 8 C20.5 9, 22.8 11.5, 24 14 C25.2 11.5, 27.5 9, 30.5 8 C36 6, 42 9, 42 16 C42 27, 28 37, 24 41 Z"
          fill={color}
          stroke={rim}
          strokeWidth="2.2"
        />
        <ellipse cx="16" cy="14" rx="4" ry="2.2" transform="rotate(-25 16 14)" fill="#FFFFFF" fillOpacity="0.45" />
      </svg>
    );
  }

  if (holes === 'flower') {
    return (
      <svg viewBox="0 0 56 56" className="w-full h-full" style={{ filter: 'drop-shadow(1px 2px 3px rgba(84,44,57,0.22))' }}>
        {[0, 72, 144, 216, 288].map((deg) => (
          <circle
            key={deg}
            cx="28"
            cy="15"
            r="10"
            fill={color}
            stroke={rim}
            strokeWidth="1.5"
            transform={`rotate(${deg} 28 28)`}
          />
        ))}
        <circle cx="28" cy="28" r="10" fill={color} />
        <circle cx="24.5" cy="28" r="2.2" fill="#4A353B" fillOpacity="0.7" />
        <circle cx="31.5" cy="28" r="2.2" fill="#4A353B" fillOpacity="0.7" />
        <circle cx="22" cy="17" r="3" fill="#FFFFFF" fillOpacity="0.35" />
      </svg>
    );
  }

  if (holes === 'sequin') {
    return (
      <svg viewBox="0 0 44 44" className="w-full h-full" style={{ filter: 'drop-shadow(0 2px 3px rgba(84,44,57,0.18))' }}>
        <circle cx="22" cy="22" r="18" fill={color} fillOpacity="0.75" stroke={rim} strokeWidth="1.4" />
        <polygon points="22,6 35,14 35,30 22,38 9,30 9,14" fill="#FFFFFF" fillOpacity="0.28" />
        <circle cx="22" cy="22" r="3" fill="#FAF5EE" stroke={rim} strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 60 60"
      className="w-full h-full"
      style={{ filter: 'drop-shadow(1.5px 2.5px 4px rgba(84, 44, 57, 0.24))' }}
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={translucent ? '0.62' : '0.42'} />
          <stop offset="42%" stopColor={color} stopOpacity={translucent ? '0.78' : '1'} />
          <stop offset="100%" stopColor={rim} stopOpacity={translucent ? '0.88' : '1'} />
        </radialGradient>
      </defs>
      {/* Outer bevelled disc */}
      <circle cx="30" cy="30" r="27" fill={color} fillOpacity={translucent ? 0.8 : 1} stroke={rim} strokeWidth="2" />
      <circle cx="30" cy="30" r="27" fill={`url(#${gradId})`} />
      {/* Inner recessed ring */}
      <circle
        cx="30"
        cy="30"
        r="19.5"
        fill="none"
        stroke={rim}
        strokeWidth="1.8"
        strokeOpacity="0.55"
      />
      <circle
        cx="30"
        cy="30"
        r="18"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      {/* Specular glossy arc */}
      <path
        d="M15 20 A18 18 0 0 1 34 11"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.48"
        fill="none"
      />
      {/* Button holes */}
      {holes === 4 ? (
        <>
          <circle cx="24.5" cy="24.5" r="2.7" fill="#3D2A31" fillOpacity="0.72" />
          <circle cx="35.5" cy="24.5" r="2.7" fill="#3D2A31" fillOpacity="0.72" />
          <circle cx="24.5" cy="35.5" r="2.7" fill="#3D2A31" fillOpacity="0.72" />
          <circle cx="35.5" cy="35.5" r="2.7" fill="#3D2A31" fillOpacity="0.72" />
          {thread && (
            <g stroke={thread} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.92">
              <line x1="24.5" y1="24.5" x2="35.5" y2="35.5" />
              <line x1="35.5" y1="24.5" x2="24.5" y2="35.5" />
            </g>
          )}
        </>
      ) : (
        <>
          <circle cx="24" cy="30" r="2.9" fill="#3D2A31" fillOpacity="0.72" />
          <circle cx="36" cy="30" r="2.9" fill="#3D2A31" fillOpacity="0.72" />
          {thread && (
            <line
              x1="24"
              y1="30"
              x2="36"
              y2="30"
              stroke={thread}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}
        </>
      )}
    </svg>
  );
};
