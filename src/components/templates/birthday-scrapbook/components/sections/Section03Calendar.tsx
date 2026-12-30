import React, { useMemo } from 'react';
import { useInView } from '../../hooks/useInView';
import {
  FourPointSparkle,
  HandDrawnHeart,
  PinkRoseSticker,
  StrawberryCakeSticker,
  WashiTape,
} from '../ScrapbookAssets';
import { SlideStoryButtons } from '../SlideStoryButtons';

interface Section03CalendarProps {
  message: string;
  birthday: string;
  previewDate: string;
  wishMade?: boolean;
  onOpenCake?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function parseDateParts(dateStr: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (match) {
    return {
      year: Number(match[1]),
      month: Math.max(1, Math.min(12, Number(match[2]))) - 1,
      day: Math.max(1, Math.min(31, Number(match[3]))),
    };
  }
  return { year: 2027, month: 4, day: 15 };
}

export const Section03Calendar: React.FC<Section03CalendarProps> = ({
  message,
  birthday,
  previewDate,
  wishMade = false,
  onOpenCake,
  onPrev,
  onNext,
}) => {
  const { ref, inView } = useInView(0.2);

  const activeDateStr = birthday.trim() || previewDate;

  const calendar = useMemo(() => {
    const { year, month, day } = parseDateParts(activeDateStr);
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return {
      year,
      monthName: MONTH_NAMES[month],
      selectedDay: Math.min(day, daysInMonth),
      cells,
    };
  }, [activeDateStr]);

  return (
    <section
      ref={ref}
      id="section-calendar"
      aria-label="Calendar and Special Date"
      className={`scrapbook-sheet mobile-tall ivory-cardstock paper-grain reveal-section ${
        inView ? 'is-visible' : ''
      }`}
    >
      {/* LAYER 2: LEFT EDGE TORN VINTAGE PAPER & BOTANICAL COLLAGE (~25% width) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-[26%] z-10 overflow-hidden hidden sm:block anim-from-left"
        style={{ '--delay': '100ms' } as React.CSSProperties}
      >
        {/* Torn cream base layer */}
        <div
          className="absolute -left-[8%] -top-[3%] w-[94%] h-[106%] bg-[#EFE8DC] torn-paper-right"
          style={{ boxShadow: '3px 0 10px rgba(112, 54, 73, 0.12)' }}
        />
        {/* Vintage newsprint fragment */}
        <div
          className="absolute left-[4%] top-[12%] w-[78%] h-[38%] bg-[#F7F1E7] p-3 torn-paper-right opacity-85"
          style={{ transform: 'rotate(2deg)' }}
        >
          <p className="font-cormorant italic text-[10px] text-[#948076]/75 leading-relaxed">
            A day marked in soft ink & pressed petals — when the world grew warmer and kinder.
          </p>
        </div>
        {/* Translucent blush paper scrap */}
        <div
          className="absolute -left-[4%] top-[44%] w-[82%] h-[34%] bg-[#F5DAE2]/65 torn-paper-right"
          style={{ transform: 'rotate(-3deg)' }}
        />
        {/* Pressed botanical stems & faded pink rose */}
        <svg
          viewBox="0 0 160 360"
          fill="none"
          className="absolute inset-0 w-full h-full opacity-85"
        >
          <path
            d="M35 350 C45 270, 32 190, 62 96"
            stroke="#9EA683"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M68 355 C74 285, 96 225, 112 155"
            stroke="#AEB594"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <ellipse cx="44" cy="245" rx="18" ry="7" transform="rotate(-35 44 245)" fill="#BAC1A1" fillOpacity="0.82" />
          <ellipse cx="78" cy="205" rx="16" ry="6.5" transform="rotate(28 78 205)" fill="#AEB694" fillOpacity="0.78" />
          <ellipse cx="52" cy="148" rx="15" ry="6" transform="rotate(-42 52 148)" fill="#C5CCB0" fillOpacity="0.78" />
          <ellipse cx="95" cy="282" rx="17" ry="6.5" transform="rotate(34 95 282)" fill="#B5BD9B" fillOpacity="0.76" />
        </svg>
        <PinkRoseSticker className="absolute left-[14%] top-[24%] w-[38%] h-auto opacity-85 -rotate-12" />
        <PinkRoseSticker className="absolute left-[26%] bottom-[16%] w-[32%] h-auto opacity-75 rotate-12" />
        <WashiTape
          color="pink"
          className="absolute left-[38%] top-[62%] w-[45%] h-[5%]"
          style={{ transform: 'rotate(-16deg)' }}
        />
      </div>

      {/* MAIN CONTENT WRAPPER */}
      <div className="relative w-full h-full flex flex-col md:block items-center justify-center p-6 sm:p-8 md:p-0 gap-6">
        {/* LAYER 3: SCALLOPED POSTAGE-STAMP BLUSH STATIONERY SHEET */}
        <div
          className="relative w-full max-w-[440px] md:max-w-none md:absolute md:left-[24%] md:top-[11%] md:w-[41%] md:h-[74%] z-20 anim-pop-up"
          style={
            {
              filter: 'drop-shadow(2px 5px 11px rgba(112, 54, 73, 0.14))',
              '--delay': '180ms',
            } as React.CSSProperties
          }
        >
          <div
            className="scalloped-paper w-full h-full px-7 py-9 sm:px-10 md:px-9 md:py-7 flex flex-col items-center justify-center text-center"
            style={{ transform: 'rotate(-1deg)' }}
          >
            <p className="font-caveat font-semibold text-[#9A385C] text-[clamp(1.05rem,1.85vw,1.6rem)] leading-[1.35] whitespace-pre-line">
              {message}
            </p>
            <HandDrawnHeart className="w-5 h-5 mt-3" color="#C43B64" />
          </div>
        </div>

        {/* LAYER 5: REALISTIC DESKTOP SPIRAL CALENDAR OVERLAPPING BOTTOM-RIGHT */}
        <div
          className="relative w-[250px] sm:w-[270px] md:w-[28.5%] md:absolute md:right-[3.5%] md:bottom-[9%] z-30 group anim-from-right"
          style={{ '--delay': '320ms' } as React.CSSProperties}
        >
          {/* Triangular folded easel stand peeking from back */}
          <div
            aria-hidden="true"
            className="absolute -right-2.5 top-[12%] bottom-0 w-6 bg-[#DFD9D7] rounded-r-sm"
            style={{
              transform: 'skewY(14deg)',
              boxShadow: '2px 5px 10px rgba(84, 44, 57, 0.18)',
            }}
          />

          {/* Calendar Front Page */}
          <div
            className="relative bg-[#FFFCFA] rounded-[3px] border border-[#E6DADA] pt-4 pb-3 px-3.5 sm:px-4 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-[1deg]"
            style={{
              transform: 'rotate(2.2deg)',
              boxShadow: '3px 6px 15px rgba(84, 44, 57, 0.19)',
            }}
          >
            {/* Silver Spiral Binding Loops */}
            <div
              aria-hidden="true"
              className="absolute -top-2.5 inset-x-4 flex items-center justify-between"
            >
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className="w-[5px] h-[14px] rounded-full border-[1.8px] border-[#665F63] bg-gradient-to-b from-[#EAE5E7] to-[#9E969A]" />
                  <div className="w-[5px] h-[4px] rounded-full bg-[#7A6F74]/55 -mt-1" />
                </div>
              ))}
            </div>

            {/* Month & Year Header */}
            <div className="flex items-baseline justify-between border-b border-[#EFE3E6] pb-1.5 mb-2 mt-1">
              <span className="font-cormorant font-bold text-[#8E3657] text-[14px] sm:text-[16px] tracking-wide">
                {calendar.monthName}
              </span>
              <span className="font-cormorant font-semibold text-[#A76980] text-[12px] sm:text-[13px] tabular-nums">
                {calendar.year}
              </span>
            </div>

            {/* Weekday Header Row */}
            <div className="grid grid-cols-7 gap-0.5 text-center mb-1">
              {WEEKDAYS.map((wd, i) => (
                <span
                  key={i}
                  className="text-[9px] sm:text-[10px] font-semibold tracking-wider text-[#B58294]"
                >
                  {wd}
                </span>
              ))}
            </div>

            {/* Dynamic Date Grid */}
            <div className="grid grid-cols-7 gap-y-1 gap-x-0.5 text-center">
              {calendar.cells.map((dayNum, idx) => {
                const isBirthday = dayNum === calendar.selectedDay;
                return (
                  <div
                    key={idx}
                    className="relative flex items-center justify-center h-6 sm:h-6 md:h-[22px] lg:h-[26px]"
                  >
                    {dayNum !== null && (
                      <>
                        <span
                          className={`relative z-10 font-cormorant tabular-nums text-[11px] sm:text-[12.5px] leading-none ${
                            isBirthday
                              ? 'font-bold text-[#B51E56]'
                              : 'font-medium text-[#6B505B]'
                          }`}
                        >
                          {dayNum}
                        </span>
                        {isBirthday && (
                          <>
                            {/* Animated hand-drawn pink ink circle */}
                            <svg
                              viewBox="0 0 40 36"
                              fill="none"
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] z-20"
                            >
                              <path
                                d="M21 4 C31 3, 37 10, 36 19 C35 28, 27 33, 18 32 C9 31, 4 24, 5 15 C6 8, 15 4, 24 6"
                                stroke="#D44C7A"
                                strokeWidth="2.1"
                                strokeLinecap="round"
                                fill="rgba(242, 184, 200, 0.24)"
                                className={inView ? 'animate-draw-circle' : ''}
                              />
                            </svg>
                            <HandDrawnHeart
                              className="pointer-events-none absolute -top-1.5 -right-1.5 w-2.5 h-2.5 z-30"
                              color="#D44C7A"
                            />
                          </>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Multi-Candle Strawberry Birthday Cake — Opens 5-Candle Wish Modal! */}
          <button
            type="button"
            onClick={onOpenCake}
            aria-label={wishMade ? 'Open birthday cake to relight candles' : 'Open 5-candle birthday cake to make a wish'}
            className="group/cake absolute -left-12 -bottom-4 w-24 sm:w-28 md:w-[37%] z-40 cursor-pointer bg-transparent border-0 p-0 transition-transform duration-300 hover:scale-108 active:scale-95"
            style={{ transform: 'rotate(-6deg)' }}
          >
            {/* Three mini glowing candles atop the cake */}
            <div className="relative w-full">
              <div className="absolute inset-x-4 -top-4 flex items-end justify-center gap-1.5 z-20">
                {[0, 1, 2].map((cIdx) => (
                  <div key={cIdx} className="flex flex-col items-center">
                    {!wishMade ? (
                      <svg
                        viewBox="0 0 24 30"
                        className="w-3.5 h-4.5 -mb-1 animate-candle-flame"
                        style={{ animationDelay: `${cIdx * 160}ms` }}
                        aria-hidden="true"
                      >
                        <path
                          d="M12 2 C16 9, 19 14, 17 20 C15.5 24, 8.5 24, 7 20 C5 14, 8 9, 12 2 Z"
                          fill="#FFB35C"
                        />
                        <path
                          d="M12 8 C14.5 13, 15.5 16, 14.5 19.5 C13.5 22, 10.5 22, 9.5 19.5 C8.5 16, 9.5 13, 12 8 Z"
                          fill="#FFF4B8"
                        />
                      </svg>
                    ) : (
                      <FourPointSparkle className="w-3 h-3 mb-0.5" color="#E5A2B5" />
                    )}
                    <div
                      className="w-[5px] rounded-t-[2px] bg-[#FCE8ED] border border-[#D88DA5]"
                      style={{ height: cIdx === 1 ? '18px' : '14px' }}
                    />
                  </div>
                ))}
              </div>

              <StrawberryCakeSticker className="w-full h-auto" />

              {/* Subtle handwritten wish label beneath cake */}
              <span className="mt-0.5 inline-block px-2.5 py-0.5 bg-[#FFFAF9]/95 border border-[#E8BDCB] rounded-[2px] font-caveat font-bold text-[12px] sm:text-[13px] text-[#A4385D] whitespace-nowrap shadow-xs group-hover/cake:bg-[#FCE8ED] transition-colors">
                {wishMade ? 'Wish made ♡' : 'Blow 5 candles 🎂'}
              </span>
            </div>
          </button>
        </div>

        {/* Built-in slide story navigation */}
        <div className="mt-4 md:mt-0 md:absolute md:left-[24%] md:bottom-[3.5%] z-40">
          <SlideStoryButtons
            onPrev={onPrev}
            onNext={onNext}
            nextLabel="Favourite Memories"
          />
        </div>
      </div>
    </section>
  );
};
