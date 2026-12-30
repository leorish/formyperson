import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ScrapbookPhoto } from '../config/birthdayConfig';
import {
  DaisySticker,
  PinkRoseSticker,
  ScrapbookImage,
  WashiTape,
} from './ScrapbookAssets';

interface PhotoLightboxProps {
  photos: ScrapbookPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  activeIndex,
  onClose,
  onNavigate,
}) => {
  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      }
      if (e.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, photos.length, onClose, onNavigate]);

  if (activeIndex === null) return null;
  const photo = photos[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Memory photograph ${activeIndex + 1} of ${photos.length}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#572036]/70 backdrop-blur-[3px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[480px] bg-[#FFFAF8] p-4 sm:p-6 pb-8 border border-[#EBC7D3]"
        style={{
          transform: 'rotate(-0.8deg)',
          boxShadow: '0 22px 48px rgba(52, 16, 30, 0.36)',
          borderRadius: '2px',
        }}
      >
        {/* Washi tape top corners */}
        <WashiTape
          color="pink"
          className="absolute -top-3 left-[36%] w-[28%] h-6 z-20"
          style={{ transform: 'rotate(-4deg)' }}
        />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph viewer"
          className="absolute -top-3.5 -right-3.5 w-10 h-10 rounded-full bg-[#FFFAF9] border border-[#E2AFC0] text-[#8E3657] hover:bg-[#FCE8ED] flex items-center justify-center cursor-pointer shadow-md z-30 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Photograph frame */}
        <div className="relative w-full aspect-[3/4] max-h-[62vh] bg-[#F5E4E9] overflow-hidden border border-[#F0DFE5]">
          <ScrapbookImage
            src={photo.src}
            alt={photo.alt}
            objectPosition={photo.objectPosition}
          />
        </div>

        {/* Handwritten caption + prev/next controls */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate((activeIndex - 1 + photos.length) % photos.length)}
            aria-label="Previous memory"
            className="w-10 h-10 shrink-0 rounded-full bg-[#FCE8ED] hover:bg-[#F5CAD5] text-[#8E3657] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center flex-1 min-w-0">
            <p className="font-caveat font-semibold text-[#8E3657] text-[20px] sm:text-[22px] leading-snug">
              {photo.caption}
            </p>
            <p className="font-cormorant italic text-xs text-[#A76980] mt-0.5 tabular-nums">
              Memory {activeIndex + 1} of {photos.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate((activeIndex + 1) % photos.length)}
            aria-label="Next memory"
            className="w-10 h-10 shrink-0 rounded-full bg-[#FCE8ED] hover:bg-[#F5CAD5] text-[#8E3657] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Corner botanical stickers */}
        <PinkRoseSticker className="pointer-events-none absolute -bottom-4 -left-4 w-11 h-11 z-20" />
        <DaisySticker
          className="pointer-events-none absolute -bottom-3 -right-3 w-8 h-8 z-20"
          petalColor="#F7DC79"
          centerColor="#D8944C"
        />
      </div>
    </div>
  );
};
