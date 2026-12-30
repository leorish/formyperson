import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { HandDrawnHeart, PinkRoseSticker, WashiTape } from './ScrapbookAssets';

interface LetterModalProps {
  isOpen: boolean;
  recipientName: string;
  senderName: string;
  letterText: string;
  onClose: () => void;
}

const FLOATING_HEARTS = [
  { left: '14%', delay: '0ms', hx: '-18px', size: 'w-4 h-4', color: '#FAD1DD' },
  { left: '28%', delay: '320ms', hx: '20px', size: 'w-3.5 h-3.5', color: '#F7B5CC' },
  { left: '48%', delay: '140ms', hx: '-12px', size: 'w-4 h-4', color: '#FFEAF0' },
  { left: '66%', delay: '450ms', hx: '16px', size: 'w-3 h-3', color: '#F2B8C8' },
  { left: '82%', delay: '220ms', hx: '-22px', size: 'w-4 h-4', color: '#FAD1DD' },
];

export const LetterModal: React.FC<LetterModalProps> = ({
  isOpen,
  recipientName,
  senderName,
  letterText,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Personal birthday letter"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#572036]/68 backdrop-blur-[3px]"
    >
      {/* Gentle floating blush hearts emerging around the opened letter */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {FLOATING_HEARTS.map((h, i) => (
          <div
            key={i}
            className={`absolute bottom-[22%] ${h.size}`}
            style={
              {
                left: h.left,
                '--hx': h.hx,
                animation: `heartFloatUp 2.6s ease-out ${h.delay} infinite`,
              } as React.CSSProperties
            }
          >
            <HandDrawnHeart className="w-full h-full" color={h.color} />
          </div>
        ))}
      </div>

      {/* Physical unfolded cream stationery letter */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[540px] max-h-[86vh] overflow-y-auto bg-[#FFFBF7] px-7 py-9 sm:px-11 sm:py-11 border-2 border-[#E8BDCB]"
        style={{
          backgroundImage:
            'repeating-linear-gradient(transparent 0px, transparent 31px, rgba(215, 125, 152, 0.14) 32px), radial-gradient(circle at 18% 15%, rgba(248, 220, 227, 0.25), transparent 60%)',
          boxShadow: '0 24px 55px rgba(56, 17, 32, 0.35)',
          borderRadius: '2px',
          transform: 'rotate(-0.6deg)',
        }}
      >
        {/* Washi tape accent at top */}
        <WashiTape
          color="pink"
          className="absolute -top-3 left-[38%] w-[24%] h-6"
          style={{ transform: 'rotate(2deg)' }}
        />

        {/* Close icon */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Return letter to envelope"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FCE8ED] hover:bg-[#F5CAD5] text-[#8E3657] flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Stationery Header */}
        <div className="flex items-center gap-2 text-[#B86885] mb-4">
          <HandDrawnHeart className="w-4 h-4" color="#C85A7C" />
          <span className="font-cormorant italic text-sm tracking-wide">
            For {recipientName}
          </span>
        </div>

        {/* Full Handwritten Message */}
        <div className="font-caveat font-semibold text-[#7E2C4C] text-[22px] sm:text-[25px] leading-[1.48] whitespace-pre-line">
          {letterText}
        </div>

        {/* Signature & Wax Heart */}
        <div className="mt-7 pt-4 border-t border-[#EED3DC] flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-allura text-[#B5426A] text-[34px] sm:text-[40px] leading-none">
              {senderName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-caveat font-semibold text-[18px] text-[#8E3657] bg-[#FCE8ED] hover:bg-[#F5CAD5] border border-[#E6B3C3] rounded-[2px] cursor-pointer transition-colors whitespace-nowrap"
          >
            Tuck back in envelope
          </button>
        </div>

        <PinkRoseSticker className="pointer-events-none absolute -bottom-3 -left-3 w-11 h-11 opacity-85" />
      </div>
    </div>
  );
};
