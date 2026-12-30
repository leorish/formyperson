import { Download, RotateCcw, Shuffle } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ScrapbookPhoto } from '../../config/birthdayConfig';
import { useInView } from '../../hooks/useInView';
import { musicBox } from '../../utils/musicBox';
import { downloadPolaroidPng } from '../../utils/polaroidExport';
import { FourPointSparkle, ScrapbookImage } from '../ScrapbookAssets';
import { SlideStoryButtons } from '../SlideStoryButtons';

export type PolaroidBoardStyle = 'burgundy-check' | 'pink-gingham' | 'blush';

interface Section04MemoriesProps {
  photos: ScrapbookPhoto[];
  recipientName?: string;
  boardStyle?: PolaroidBoardStyle;
  shuffleEnabled?: boolean;
  polaroidDownloadEnabled?: boolean;
  onOpenLightbox: (index: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
}

const STICKER_PALETTE = [
  { glyph: '✿', color: '#E883A4', label: 'Flower sticker' },
  { glyph: '♥', color: '#D93B6B', label: 'Heart sticker' },
  { glyph: '☾', color: '#E2B447', label: 'Moon sticker' },
  { glyph: '★', color: '#F2C95C', label: 'Star sticker' },
  { glyph: '♡', color: '#E0688E', label: 'Outline heart sticker' },
];

interface PlacedSticker {
  id: number;
  glyph: string;
  color: string;
  left: number;
  top: number;
  rot: number;
}

const CARD_ROTATIONS = [-2.2, 1.4, -1.6, 1.8, -1.2, 2.1, -2.0, 1.2, -1.5, 1.6, -2.1, 1.0];

function getBoardBackground(style: PolaroidBoardStyle): React.CSSProperties {
  if (style === 'burgundy-check') {
    return {
      backgroundColor: '#2B0D18',
      backgroundImage:
        'linear-gradient(90deg, rgba(112, 24, 48, 0.42) 50%, transparent 50%), linear-gradient(rgba(112, 24, 48, 0.42) 50%, transparent 50%)',
      backgroundSize: '36px 36px',
    };
  }
  if (style === 'pink-gingham') {
    return {
      backgroundColor: '#FAF2F5',
      backgroundImage:
        'linear-gradient(90deg, rgba(242, 184, 200, 0.42) 50%, transparent 50%), linear-gradient(rgba(242, 184, 200, 0.42) 50%, transparent 50%)',
      backgroundSize: '32px 32px',
    };
  }
  return {
    backgroundColor: '#F3BDCC',
    backgroundImage:
      'radial-gradient(circle at 22% 28%, rgba(255, 250, 249, 0.3), transparent 48%)',
  };
}

export const Section04Memories: React.FC<Section04MemoriesProps> = ({
  photos,
  recipientName = 'Moon',
  boardStyle = 'burgundy-check',
  shuffleEnabled = false,
  polaroidDownloadEnabled = false,
  onOpenLightbox,
  onPrev,
  onNext,
}) => {
  const { ref, inView } = useInView(0.15);
  const [order, setOrder] = useState<number[]>(() => photos.map((_, i) => i));
  const [flippedMap, setFlippedMap] = useState<Record<number, boolean>>({});
  const [savedIndex, setSavedIndex] = useState<number | null>(null);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);

  const isDarkBoard = boardStyle === 'burgundy-check';

  const normalizedOrder = useMemo(() => {
    const valid = order.filter((i) => i >= 0 && i < photos.length);
    const missing = photos.map((_, i) => i).filter((i) => !valid.includes(i));
    return [...valid, ...missing];
  }, [order, photos]);

  const handleShuffle = () => {
    if (!shuffleEnabled) return;
    musicBox.playSparkleChime();
    setFlippedMap({});
    setOrder(() => {
      const next = [...normalizedOrder];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
  };

  const toggleFlip = (globalIdx: number) => {
    musicBox.playPop(globalIdx);
    setFlippedMap((prev) => ({ ...prev, [globalIdx]: !prev[globalIdx] }));
  };

  const handleDownload = async (
    e: React.MouseEvent,
    photo: ScrapbookPhoto,
    globalIdx: number,
  ) => {
    e.stopPropagation();
    if (!polaroidDownloadEnabled) return;
    try {
      await downloadPolaroidPng(photo, recipientName, globalIdx + 1);
      musicBox.playPop(globalIdx);
      setSavedIndex(globalIdx);
      window.setTimeout(() => setSavedIndex((cur) => (cur === globalIdx ? null : cur)), 1800);
    } catch {
      // ignore export errors
    }
  };

  const handleAddSticker = (item: (typeof STICKER_PALETTE)[number]) => {
    musicBox.playSparkleChime();
    const next: PlacedSticker = {
      id: Date.now() + Math.random(),
      glyph: item.glyph,
      color: item.color,
      left: 10 + Math.random() * 68,
      top: 12 + Math.random() * 72,
      rot: Math.round((Math.random() - 0.5) * 32),
    };
    setStickers((prev) => [...prev.slice(-11), next]);
  };

  const filmFrames = normalizedOrder.slice(0, 4).map((idx) => photos[idx]).filter(Boolean);

  return (
    <section
      ref={ref}
      id="section-memories"
      aria-label="Our Polaroid Memories Board"
      className={`scrapbook-sheet mobile-tall reveal-section ${inView ? 'is-visible' : ''}`}
      style={{ ...getBoardBackground(boardStyle), overflowY: 'auto' }}
    >
      <div className="relative min-h-full w-full px-4 py-6 sm:px-6 md:px-7">
        {/* Placed interactive stickers layer */}
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
          {stickers.map((s) => (
            <span
              key={s.id}
              className="absolute text-2xl sm:text-3xl drop-shadow-md animate-ticket-pop"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                color: s.color,
                transform: `rotate(${s.rot}deg)`,
              }}
            >
              {s.glyph}
            </span>
          ))}
        </div>

        {/* TOP EDITORIAL HEADER */}
        <header className="relative z-20 mx-auto flex max-w-[740px] flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span
              className="rounded-sm border border-[#E5C9D2] bg-[#FFFAF5] px-2.5 py-0.5 font-caveat text-sm font-bold text-[#8E3657] shadow-xs"
              style={{ transform: 'rotate(-3deg)' }}
            >
              love of my life ♥
            </span>
            <h2
              className={`font-allura text-[clamp(2rem,4vw,2.9rem)] leading-none ${
                isDarkBoard ? 'text-[#FFF4EE]' : 'text-[#8E3657]'
              }`}
            >
              Our Polaroid Memories
            </h2>
            <span
              className={`font-caveat text-xl font-semibold ${
                isDarkBoard ? 'text-[#F5CAD5]' : 'text-[#B51E56]'
              }`}
            >
              love you
            </span>
          </div>

          <p
            className={`mt-1.5 max-w-md font-cormorant text-xs sm:text-[13.5px] ${
              isDarkBoard ? 'text-[#F3DCE3]/85' : 'text-[#8E3657]/85'
            }`}
          >
            Tap any Polaroid to view &amp; swipe, or press “Turn Me Over” for its handwritten note.
          </p>

          {/* Action Chips Row */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-cormorant text-xs font-semibold ${
                isDarkBoard
                  ? 'border-[#C9859B]/50 bg-[#4A1728]/80 text-[#FCE8ED]'
                  : 'border-[#E4B3C3] bg-[#FFFAF9] text-[#8E3657]'
              }`}
            >
              <FourPointSparkle className="h-3 w-3" color="#F2D991" />
              <span>{photos.length} Memories</span>
            </span>

            {shuffleEnabled && (
              <button
                type="button"
                onClick={handleShuffle}
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full border px-3 py-1 font-cormorant text-xs font-semibold transition-all hover:-translate-y-0.5 cursor-pointer ${
                  isDarkBoard
                    ? 'border-[#E9C9D4]/60 bg-[#3B1220] text-[#FFF4EE] hover:bg-[#5B1E32]'
                    : 'border-[#DFC086] bg-[#FFFBF2] text-[#8E3657] hover:bg-[#FDF0CC]'
                }`}
              >
                <Shuffle className="h-3 w-3" />
                <span>Shuffle Our Memories</span>
              </button>
            )}

            {stickers.length > 0 && (
              <button
                type="button"
                onClick={() => setStickers([])}
                className={`inline-flex min-h-[30px] items-center gap-1 rounded-full border px-2.5 py-1 font-sans text-[10px] font-medium cursor-pointer ${
                  isDarkBoard
                    ? 'border-white/25 bg-black/30 text-white/80 hover:text-white'
                    : 'border-[#E4B3C3] bg-white/85 text-[#8E3657]'
                }`}
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>Clear stickers</span>
              </button>
            )}
          </div>
        </header>

        {/* MAIN BOARD: 3-COLUMN POLAROIDS + SIDE FILMSTRIP & STICKER PALETTE */}
        <div className="relative z-20 mx-auto mt-5 grid max-w-[740px] grid-cols-1 gap-5 sm:grid-cols-12 sm:items-start">
          {/* LEFT 9 COLS: SCROLLABLE 3-COLUMN POLAROID WALL */}
          <div className="grid grid-cols-2 gap-3.5 sm:col-span-9 sm:grid-cols-3 sm:gap-4">
            {normalizedOrder.map((globalIdx, slotIdx) => {
              const photo = photos[globalIdx];
              if (!photo) return null;
              const isFlipped = Boolean(flippedMap[globalIdx]);
              const isSaved = savedIndex === globalIdx;
              const rot = CARD_ROTATIONS[slotIdx % CARD_ROTATIONS.length];

              return (
                <div
                  key={`${globalIdx}-${slotIdx}`}
                  className="relative"
                  style={{
                    transform: `rotate(${isFlipped ? 0 : rot}deg)`,
                    perspective: '900px',
                    transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {/* Masking tape strip on top of Polaroid */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-1/2 z-20 h-3.5 w-11 -translate-x-1/2 bg-[#ECE0B8]/85 shadow-xs"
                    style={{ transform: `translateX(-50%) rotate(${slotIdx % 2 === 0 ? -4 : 4}deg)` }}
                  />

                  <div
                    className="relative w-full"
                    style={{
                      transformStyle: 'preserve-3d',
                      transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                      transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                    }}
                  >
                    {/* FRONT: Instant Polaroid Card */}
                    <div
                      className="flex flex-col rounded-[2px] border border-[#E6DCD2] bg-[#FFFAF5] p-1.5 pb-2 shadow-[2px_6px_16px_rgba(12,6,10,0.32)]"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(globalIdx)}
                        aria-label={`View memory ${globalIdx + 1}: ${photo.caption}`}
                        className="block w-full overflow-hidden bg-[#F2E5E9] p-0 border-0 cursor-pointer"
                      >
                        <div className="aspect-[4/4.2] w-full overflow-hidden">
                          <ScrapbookImage
                            src={photo.src}
                            alt={photo.alt}
                            objectPosition={photo.objectPosition}
                            className="transition-transform duration-500 hover:scale-105"
                          />
                        </div>
                      </button>

                      <p className="mt-1.5 min-h-[30px] line-clamp-2 px-0.5 text-center font-caveat text-[13px] font-semibold leading-tight text-[#5E283C]">
                        {photo.caption}
                      </p>

                      <div className="mt-1 flex items-center justify-between gap-1 border-t border-[#EEE2DE] pt-1 px-0.5">
                        <button
                          type="button"
                          onClick={() => toggleFlip(globalIdx)}
                          className="inline-flex items-center gap-0.5 font-cormorant text-[10.5px] font-semibold text-[#8E3657] hover:text-[#B51E56] cursor-pointer"
                        >
                          <RotateCcw className="h-2.5 w-2.5" />
                          <span>Turn Me Over</span>
                        </button>

                        {polaroidDownloadEnabled && (
                          <button
                            type="button"
                            onClick={(e) => void handleDownload(e, photo, globalIdx)}
                            className="inline-flex items-center gap-0.5 font-cormorant text-[10.5px] font-semibold text-[#8E3657] hover:text-[#B51E56] cursor-pointer"
                          >
                            <Download className="h-2.5 w-2.5" />
                            <span>{isSaved ? 'Saved' : 'Save'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* BACK: Handwritten Back-of-Polaroid Note */}
                    <div
                      className="absolute inset-0 flex flex-col justify-between rounded-[2px] border border-[#E2D2BA] bg-[#FDF6E8] p-3 text-center shadow-[2px_6px_16px_rgba(12,6,10,0.32)]"
                      style={{
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                        backgroundImage:
                          'repeating-linear-gradient(to bottom, transparent, transparent 20px, rgba(167,105,128,0.16) 20px, rgba(167,105,128,0.16) 21px)',
                      }}
                    >
                      <span className="font-mono text-[8px] uppercase tracking-widest text-[#A76980]">
                        MEMORY #{String(globalIdx + 1).padStart(2, '0')}
                      </span>
                      <p className="my-auto font-caveat text-[15px] font-semibold leading-snug text-[#7E2949]">
                        {photo.backNote || 'Saved this little moment because it felt like us. ♡'}
                      </p>
                      <button
                        type="button"
                        onClick={() => toggleFlip(globalIdx)}
                        className="mx-auto inline-flex items-center gap-1 rounded-full border border-[#DFC4CE] bg-white px-2.5 py-0.5 font-cormorant text-[10.5px] font-semibold text-[#8E3657] cursor-pointer"
                      >
                        <RotateCcw className="h-2.5 w-2.5" />
                        <span>Turn Back</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT 3 COLS: VINTAGE FILMSTRIP + TORN NOTE + TAP A STICKER */}
          <aside className="flex flex-col items-center gap-3 sm:col-span-3">
            {/* Dark Vertical Filmstrip */}
            <div className="w-full max-w-[160px] rounded-sm border border-[#1E1419] bg-[#140F12] p-2 shadow-lg">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[8px] tracking-widest text-[#E5C9A8]/80">
                <span>FILM · 16</span>
                <span>09-12</span>
              </div>
              <div className="space-y-1.5 border-x border-dashed border-[#E8DED1]/35 px-1.5 py-1">
                {filmFrames.map((f, i) => (
                  <div key={i} className="aspect-[16/10] w-full overflow-hidden rounded-[1px] bg-black">
                    <img
                      src={f.src}
                      alt={f.alt}
                      className="h-full w-full object-cover opacity-95"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Torn Paper Quote */}
            <div className="w-full max-w-[160px] torn-note-edge bg-[#F8EFE2] px-3 py-2.5 text-center shadow-md">
              <p className="font-caveat text-[14px] font-semibold leading-tight text-[#5E283C]">
                Every frame with you is magic ♡
              </p>
            </div>

            {/* Interactive Tap-a-Sticker Palette */}
            <div className="w-full max-w-[160px] rounded-md border border-[#E5D3BE] bg-[#FFFAF3] px-2.5 py-2.5 text-center shadow-md">
              <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#8E3657]">
                Tap a sticker
              </p>
              <div className="mt-2 flex items-center justify-between px-1">
                {STICKER_PALETTE.map((st) => (
                  <button
                    key={st.label}
                    type="button"
                    aria-label={st.label}
                    onClick={() => handleAddSticker(st)}
                    className="text-lg transition-transform hover:scale-125 active:scale-90 cursor-pointer"
                    style={{ color: st.color }}
                  >
                    {st.glyph}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Prev / Next Navigation */}
        <div className="relative z-40 mx-auto mt-6 flex max-w-[740px] justify-center pb-2">
          <SlideStoryButtons onPrev={onPrev} onNext={onNext} nextLabel="Things I Love" />
        </div>
      </div>
    </section>
  );
};
