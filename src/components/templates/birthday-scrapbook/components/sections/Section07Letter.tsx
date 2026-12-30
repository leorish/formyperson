import React from 'react';
import { ScrapbookPhoto } from '../../config/birthdayConfig';
import { useInView } from '../../hooks/useInView';
import {
  HandDrawnHeart,
  MiniButterfly,
  PinkRoseSticker,
  SatinBow,
  ScrapbookImage,
  StarSticker,
  WashiTape,
} from '../ScrapbookAssets';
import { SlideStoryButtons } from '../SlideStoryButtons';

interface Section07LetterProps {
  photo: ScrapbookPhoto;
  letterText: string;
  senderName: string;
  isLetterOpen: boolean;
  onOpenLetter: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export const Section07Letter: React.FC<Section07LetterProps> = ({
  photo,
  letterText,
  senderName,
  isLetterOpen,
  onOpenLetter,
  onPrev,
  onNext,
}) => {
  const { ref, inView } = useInView(0.18);

  // First few lines previewed on the tilted card peeking out of the envelope
  const previewText = letterText.length > 155 ? `${letterText.slice(0, 152).trim()}…` : letterText;

  return (
    <section
      ref={ref}
      id="section-letter"
      aria-label="A Letter For You"
      className={`scrapbook-sheet mobile-tall pink-cardstock paper-grain reveal-section ${
        inView ? 'is-visible' : ''
      }`}
    >
      <div className="relative w-full h-full flex flex-col md:block items-center justify-center p-6 sm:p-8 md:p-0 gap-8">
        {/* LEFT-SIDE SENTIMENTAL PORTRAIT IN HANDMADE SCRAPBOOK FRAME */}
        <div
          className="relative w-[72%] max-w-[260px] md:max-w-none md:absolute md:left-[12%] md:top-[17%] md:w-[27.5%] md:h-[64%] z-20 anim-from-left"
          style={{ '--delay': '140ms' } as React.CSSProperties}
        >
          {/* Pastel blue backing strip frame */}
          <div
            className="relative w-full h-full bg-[#C6DFEC] p-2 sm:p-2.5"
            style={{
              transform: 'rotate(-2deg)',
              boxShadow: '3px 6px 14px rgba(84, 44, 57, 0.2)',
              borderRadius: '2px',
            }}
          >
            {/* White printed photograph frame */}
            <div className="w-full h-full bg-[#FFFAF8] p-1.5 pb-6 sm:p-2 sm:pb-7 flex flex-col">
              <div className="w-full aspect-[3/4] md:aspect-auto md:flex-1 overflow-hidden bg-[#F5E4E9]">
                <ScrapbookImage
                  src={photo.src}
                  alt={photo.alt}
                  objectPosition={photo.objectPosition}
                />
              </div>
            </div>

            {/* Translucent pink tape at top */}
            <WashiTape
              color="pink"
              className="absolute -top-2.5 left-[24%] w-[42%] h-4 sm:h-5 z-20"
              style={{ transform: 'rotate(-6deg)' }}
            />

            {/* Delicate satin bow near upper-right corner */}
            <SatinBow
              className="pointer-events-none absolute -top-5 -right-6 w-14 sm:w-16 h-auto z-30 rotate-12"
              color="#F3B8C8"
            />

            {/* Lower-left craft buttons (pink + turquoise) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -left-3 flex items-center gap-0.5 z-30"
            >
              <svg viewBox="0 0 36 36" className="w-7 h-7 drop-shadow-sm">
                <circle cx="18" cy="18" r="15" fill="#E891AE" stroke="#BF6584" strokeWidth="1.8" />
                <circle cx="18" cy="18" r="10.5" fill="none" stroke="#FFFAF9" strokeOpacity="0.45" />
                <circle cx="15" cy="18" r="1.8" fill="#5D2D3E" />
                <circle cx="21" cy="18" r="1.8" fill="#5D2D3E" />
              </svg>
              <svg viewBox="0 0 32 32" className="w-5 h-5 -ml-2 mt-3 drop-shadow-sm">
                <circle cx="16" cy="16" r="13" fill="#77B9D4" stroke="#4F8EA8" strokeWidth="1.6" />
                <circle cx="13.5" cy="16" r="1.5" fill="#2D4A58" />
                <circle cx="18.5" cy="16" r="1.5" fill="#2D4A58" />
              </svg>
            </div>

            {/* Lower-right tiny blue star & dark embellishment */}
            <StarSticker
              className="pointer-events-none absolute -bottom-2.5 -right-2 w-6 h-6 z-30 -rotate-12"
              color="#7CB5D2"
            />
            <PinkRoseSticker className="pointer-events-none absolute -left-4 top-[14%] w-8 h-8 z-30 -rotate-12" />
          </div>
        </div>

        {/* RIGHT-SIDE INTERACTIVE OPEN DUSTY-ROSE ENVELOPE & LETTER CARD */}
        <div
          className="relative w-full max-w-[380px] md:max-w-none md:absolute md:left-[50%] md:top-[10%] md:w-[44%] md:h-[80%] flex items-center justify-center z-20 anim-from-right"
          style={{ '--delay': '260ms' } as React.CSSProperties}
        >
          <button
            type="button"
            onClick={onOpenLetter}
            aria-label="Open your personal birthday letter"
            className="group relative w-full aspect-[1.08/1] md:h-full md:aspect-auto cursor-pointer bg-transparent border-0 p-0 text-left focus-visible:rounded-sm"
          >
            {/* Layered Dusty-Rose Envelope (Positioned slightly right-back) */}
            <div
              className="relative w-[78%] h-[84%] ml-auto mr-[2%] mt-[4%] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              style={{
                transform: 'rotate(3deg)',
                filter: 'drop-shadow(3px 6px 14px rgba(105, 36, 62, 0.24))',
              }}
            >
              {/* Envelope SVG with authentic folded paper geometry */}
              <svg
                viewBox="0 0 320 340"
                fill="none"
                className="w-full h-full overflow-visible"
                aria-hidden="true"
              >
                {/* Open top triangular flap (gently opens slightly further on hover/open) */}
                <g
                  className="transition-transform duration-500 ease-out origin-[160px_115px]"
                  style={{
                    transform: isLetterOpen ? 'scaleY(1.06) translateY(-6px)' : undefined,
                  }}
                >
                  <path
                    d="M16 115 L154 14 C158 11, 162 11, 166 14 L304 115 Z"
                    fill="#D693A8"
                    stroke="#B36981"
                    strokeWidth="1.2"
                  />
                  {/* Subtle inner flap crease highlight */}
                  <path d="M26 115 L160 22 L294 115" stroke="#E4AABC" strokeWidth="1" strokeOpacity="0.6" />
                </g>

                {/* Back inner cavity panel */}
                <rect x="16" y="115" width="288" height="205" rx="2" fill="#A95C76" />
                {/* Interior shadow gradient */}
                <rect x="16" y="115" width="288" height="40" fill="#8E455F" fillOpacity="0.28" />

                {/* Left & right folded side panels */}
                <path d="M16 115 L156 218 L16 320 Z" fill="#B66781" stroke="#9F536C" strokeWidth="1" />
                <path d="M304 115 L164 218 L304 320 Z" fill="#B66781" stroke="#9F536C" strokeWidth="1" />

                {/* Front triangular fold */}
                <path
                  d="M16 320 L152 212 C157 208, 163 208, 168 212 L304 320 Z"
                  fill="#CE829A"
                  stroke="#B36981"
                  strokeWidth="1.2"
                />
                {/* Crisp bottom fold line */}
                <line x1="16" y1="320" x2="304" y2="320" stroke="#9E536B" strokeWidth="1.5" />
              </svg>

              {/* Pink butterfly / floral embellishment on right side of envelope */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-3 bottom-[22%] w-[24%] z-30 animate-butterfly"
                style={{ '--base-rot': '14deg' } as React.CSSProperties}
              >
                <MiniButterfly variant="pink" className="w-full h-auto" />
              </div>
            </div>

            {/* Tilted Cream Handwritten Letter Card Emerging in Front */}
            <div
              className="absolute left-[1%] bottom-[8%] w-[78%] sm:w-[76%] bg-[#FFFBF8] p-4 sm:p-5 transition-all duration-500 ease-out group-hover:-translate-y-3 group-hover:-rotate-[4deg]"
              style={{
                transform: isLetterOpen
                  ? 'translateY(-22px) rotate(-3deg) scale(1.03)'
                  : 'rotate(-7.5deg)',
                border: '1.5px solid #E4BAC7',
                boxShadow: '3px 6px 15px rgba(96, 36, 59, 0.2)',
                borderRadius: '1px',
              }}
            >
              <p className="font-caveat font-semibold text-[#8E3657] text-[clamp(0.84rem,1.25vw,1.1rem)] leading-[1.32] whitespace-pre-line line-clamp-6">
                {previewText}
              </p>
              <div className="mt-2.5 pt-1.5 border-t border-[#F0D9E1] flex items-center justify-between">
                <span className="font-allura text-[#B85A7C] text-[clamp(1rem,1.5vw,1.3rem)] leading-none">
                  {senderName}
                </span>
                <span className="inline-flex items-center gap-1 font-cormorant italic text-[11px] sm:text-[12px] text-[#B51E56] group-hover:underline">
                  Open letter
                  <HandDrawnHeart className="w-3 h-3" color="#B51E56" />
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Built-in slide story navigation */}
        <div className="relative flex justify-center md:block md:absolute md:left-[12%] md:bottom-[4.5%] z-40">
          <SlideStoryButtons
            onPrev={onPrev}
            onNext={onNext}
            nextLabel="Final Celebration"
          />
        </div>
      </div>
    </section>
  );
};
