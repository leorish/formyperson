import React, { useEffect, useState } from 'react';
import { Flame, RotateCcw, Sparkles, X } from 'lucide-react';
import { musicBox } from '../utils/musicBox';
import { FourPointSparkle, HandDrawnHeart, WashiTape } from './ScrapbookAssets';

interface BirthdayCakeModalProps {
  isOpen: boolean;
  recipientName: string;
  onClose: () => void;
  onWishComplete: () => void;
}

const CANDLE_POSITIONS = [
  { id: 0, x: 24, stripe: '#E488A6', height: 42 },
  { id: 1, x: 37, stripe: '#E5BE70', height: 48 },
  { id: 2, x: 50, stripe: '#D95D84', height: 52 },
  { id: 3, x: 63, stripe: '#88C4D8', height: 48 },
  { id: 4, x: 76, stripe: '#E488A6', height: 42 },
];

export const BirthdayCakeModal: React.FC<BirthdayCakeModalProps> = ({
  isOpen,
  recipientName,
  onClose,
  onWishComplete,
}) => {
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [secretWish, setSecretWish] = useState('');
  const [wishSent, setWishSent] = useState(false);

  const remaining = litCandles.filter(Boolean).length;
  const allBlown = remaining === 0;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const blowCandle = (idx: number) => {
    if (!litCandles[idx]) return;
    const next = [...litCandles];
    next[idx] = false;
    setLitCandles(next);
    musicBox.playCandleBlow();

    if (next.every((lit) => !lit)) {
      musicBox.playCelebrationFanfare();
      onWishComplete();
    }
  };

  const blowAllCandles = () => {
    if (allBlown) return;
    setLitCandles([false, false, false, false, false]);
    musicBox.playCandleBlow();
    window.setTimeout(() => {
      musicBox.playCelebrationFanfare();
    }, 180);
    onWishComplete();
  };

  const relightAll = () => {
    setLitCandles([true, true, true, true, true]);
    setWishSent(false);
    musicBox.playPop(2);
  };

  const handleSendWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretWish.trim()) return;
    setWishSent(true);
    musicBox.playCelebrationFanfare();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Make a birthday wish for ${recipientName}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#572036]/72 backdrop-blur-[3px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[490px] bg-[#FFFBF7] border-2 border-[#EBC4D1] px-6 py-7 sm:px-8 sm:py-8 text-center animate-ticket-pop"
        style={{
          boxShadow: '0 24px 55px rgba(52, 16, 30, 0.36)',
          borderRadius: '2px',
        }}
      >
        <WashiTape
          color="pink"
          className="absolute -top-3 left-[36%] w-[28%] h-5"
          style={{ transform: 'rotate(-2deg)' }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close birthday cake"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FCE8ED] hover:bg-[#F5CAD5] text-[#8E3657] flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-allura text-[#C86486] text-[36px] sm:text-[42px] leading-none">
          Make a Wish, {recipientName}
        </h3>
        <p className="font-cormorant italic text-sm text-[#9A536E] mt-1">
          {allBlown
            ? 'All 5 candles blown out — may every wish in your heart come true!'
            : `Tap each glowing candle (${remaining} left) or blow them all at once`}
        </p>

        {/* INTERACTIVE 5-CANDLE STRAWBERRY CREAM BIRTHDAY CAKE */}
        <div className="relative mx-auto mt-6 mb-3 w-[280px] sm:w-[310px] h-[220px] select-none">
          {/* Celebration sparkles when all candles are blown out */}
          {allBlown && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
              {[
                { left: '14%', top: '12%', c: '#E5A2B5' },
                { left: '84%', top: '16%', c: '#E8C56E' },
                { left: '24%', top: '4%', c: '#B8D9E8' },
                { left: '72%', top: '6%', c: '#D77D98' },
              ].map((sp, i) => (
                <FourPointSparkle
                  key={i}
                  className="absolute w-5 h-5 animate-pulse"
                  color={sp.c}
                />
              ))}
            </div>
          )}

          {/* 5 Interactive Candles Row */}
          {CANDLE_POSITIONS.map((candle, idx) => {
            const isLit = litCandles[idx];
            return (
              <button
                key={candle.id}
                type="button"
                onClick={() => blowCandle(idx)}
                aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
                className="absolute bottom-[114px] -translate-x-1/2 flex flex-col items-center cursor-pointer bg-transparent border-0 p-1 group z-20"
                style={{ left: `${candle.x}%` }}
              >
                {/* Flame or Rising Smoke */}
                <div className="h-8 flex items-end justify-center mb-0.5">
                  {isLit ? (
                    <svg
                      viewBox="0 0 26 34"
                      className="w-6 h-8 animate-candle-flame group-hover:scale-115 transition-transform"
                      aria-hidden="true"
                    >
                      <ellipse cx="13" cy="20" rx="11" ry="12" fill="#FFE79E" fillOpacity="0.35" />
                      <path
                        d="M13 3 C18 11, 21 17, 19 24 C17 29, 9 29, 7 24 C5 17, 8 11, 13 3 Z"
                        fill="#FFA84C"
                      />
                      <path
                        d="M13 10 C16 15, 17 19, 15.5 23.5 C14.5 26, 11.5 26, 10.5 23.5 C9 19, 10 15, 13 10 Z"
                        fill="#FFF6C4"
                      />
                    </svg>
                  ) : (
                    <div className="relative flex flex-col items-center">
                      <span
                        className="block w-2.5 h-2.5 rounded-full bg-[#D7C6CE] blur-[1px]"
                        style={{ animation: 'smokeRise 1.5s ease-out infinite' }}
                      />
                    </div>
                  )}
                </div>

                {/* Wick */}
                <div className="w-[2px] h-1.5 bg-[#5E4750]" />

                {/* Striped Candle Stick */}
                <div
                  className="w-[12px] rounded-t-[3px] bg-[#FFFAF8] border border-[#DFB5C3] overflow-hidden shadow-xs"
                  style={{ height: `${candle.height}px` }}
                >
                  <div className="w-full h-2 mt-1.5 -skew-y-12" style={{ backgroundColor: candle.stripe }} />
                  <div className="w-full h-2 mt-2 -skew-y-12" style={{ backgroundColor: candle.stripe }} />
                  <div className="w-full h-2 mt-2 -skew-y-12" style={{ backgroundColor: candle.stripe }} />
                </div>
              </button>
            );
          })}

          {/* Detailed Two-Tier Strawberry Cream Cake SVG */}
          <svg
            viewBox="0 0 300 140"
            fill="none"
            className="absolute inset-x-0 bottom-0 w-full h-[140px]"
            aria-hidden="true"
            style={{ filter: 'drop-shadow(0 6px 14px rgba(105, 43, 65, 0.16))' }}
          >
            {/* Porcelain Cake Stand Plate */}
            <ellipse cx="150" cy="126" rx="126" ry="13" fill="#F2E2E7" stroke="#DFC0CB" strokeWidth="1.4" />
            <ellipse cx="150" cy="123" rx="112" ry="9" fill="#FFFAF9" />

            {/* Lower Cake Tier */}
            <path
              d="M46 66 L46 114 C46 124, 254 124, 254 114 L254 66 Z"
              fill="#FBE7EE"
              stroke="#E2B4C4"
              strokeWidth="1.4"
            />
            {/* Pink Sponge Ribbon Detail */}
            <path
              d="M46 92 C98 101, 202 101, 254 92 L254 100 C202 109, 98 109, 46 100 Z"
              fill="#F2B8C8"
              fillOpacity="0.65"
            />

            {/* Cream Frosting Top Surface */}
            <ellipse cx="150" cy="66" rx="104" ry="22" fill="#FFFDFB" stroke="#E5C8D2" strokeWidth="1.4" />

            {/* Scalloped Dripping Icing */}
            <path
              d="M46 68 Q58 88 72 72 Q86 92 102 74 Q118 92 134 75 Q150 93 166 75 Q182 92 198 74 Q214 92 228 72 Q242 88 254 68"
              fill="#FFFDFB"
              stroke="#E5C8D2"
              strokeWidth="1.2"
            />

            {/* Strawberries & Pink Pearl Sprinkles */}
            {[68, 108, 150, 192, 232].map((cx, i) => (
              <g key={i}>
                <circle cx={cx} cy={58 + (i % 2) * 3} r="8.5" fill="#C93A5B" />
                <ellipse cx={cx - 2.5} cy={55.5 + (i % 2) * 3} rx="2" ry="1.2" fill="#FFDCE6" />
                <ellipse
                  cx={cx + 6}
                  cy={53 + (i % 2) * 3}
                  rx="4.5"
                  ry="2.2"
                  transform={`rotate(24 ${cx + 6} ${53 + (i % 2) * 3})`}
                  fill="#8EA474"
                />
              </g>
            ))}

            {/* Cute Satin Bow on Front of Cake */}
            <path d="M144 96 C133 88, 128 102, 144 100 Z" fill="#E88AA9" />
            <path d="M156 96 C167 88, 172 102, 156 100 Z" fill="#E88AA9" />
            <circle cx="150" cy="98" r="3.5" fill="#C85A7C" />
          </svg>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-3">
          {!allBlown ? (
            <button
              type="button"
              onClick={blowAllCandles}
              className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#B51E56] hover:bg-[#991748] text-[#FFFAF9] rounded-[2px] font-caveat font-bold text-[19px] leading-none cursor-pointer transition-all hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
              style={{ boxShadow: '0 4px 12px rgba(142, 42, 76, 0.25)' }}
            >
              <Flame className="w-4 h-4" />
              <span>Blow All Candles</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={relightAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FCE8ED] hover:bg-[#F5CAD5] text-[#8E3657] border border-[#E4B3C3] rounded-[2px] font-caveat font-bold text-[18px] leading-none cursor-pointer transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Relight 5 Candles</span>
            </button>
          )}
        </div>

        {/* Post-Blowout Secret Wishing Slip */}
        {allBlown && (
          <div className="mt-4 pt-4 border-t border-[#F0D6DF] animate-ticket-pop">
            {wishSent ? (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FCE8ED] border border-[#E6B3C3] rounded-[2px] text-[#9A2F57] font-caveat font-bold text-[18px]">
                <HandDrawnHeart className="w-4 h-4" color="#C43B64" />
                <span>Your secret wish is tucked safely into the stars!</span>
              </div>
            ) : (
              <form onSubmit={handleSendWish} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={secretWish}
                  onChange={(e) => setSecretWish(e.target.value)}
                  placeholder={`Whisper a secret birthday wish, ${recipientName}...`}
                  aria-label="Whisper a secret birthday wish"
                  className="flex-1 px-3 py-2 text-sm bg-[#FFF6F9] border border-[#E5BDD0] rounded-[2px] text-[#7E2C4C] placeholder:text-[#B58295]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#FCE8ED] hover:bg-[#F5CAD5] text-[#8E3657] border border-[#E2A8BC] rounded-[2px] font-caveat font-bold text-[18px] leading-none cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C43B64]" />
                  <span>Send to Stars</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
