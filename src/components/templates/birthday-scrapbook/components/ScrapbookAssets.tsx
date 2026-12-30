import React, { useState } from 'react';

/* ============================================================================
   RESILIENT SCRAPBOOK IMAGE (Zero-Broken-Image Policy)
   ============================================================================ */
interface ScrapbookImageProps {
  src: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  style?: React.CSSProperties;
}

export const ScrapbookImage: React.FC<ScrapbookImageProps> = ({
  src,
  alt,
  className = '',
  objectPosition = 'center center',
  style,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FCE8ED] via-[#F8DCE3] to-[#F3EDDF] text-[#8E3657] p-4 text-center ${className}`}
        style={style}
      >
        <HandDrawnHeart className="w-8 h-8 mb-2 opacity-60" color="#C85A7C" />
        <span className="font-caveat text-sm leading-snug opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
      style={{ objectPosition, ...style }}
    />
  );
};

/* ============================================================================
   MAGAZINE CUTOUT "HAPPY BIRTHDAY" HEADLINE (Sections 01 & 08)
   Each character is an independent handcrafted cutout piece.
   ============================================================================ */
interface CutoutLetterSpec {
  char: string;
  font: string;
  bg: string;
  color: string;
  border: string;
  rot: number;
  offsetY: number;
  scale?: number;
  italic?: boolean;
  shape?: string;
  extraClass?: string;
}

const HAPPY_LETTERS: CutoutLetterSpec[] = [
  {
    char: 'H',
    font: 'font-alfa',
    bg: '#FFFAF9',
    color: '#B51E56',
    border: '2.5px solid #B51E56',
    rot: -6,
    offsetY: 2,
    scale: 1.06,
    shape: 'polygon(3% 4%, 97% 0%, 100% 96%, 0% 98%)',
  },
  {
    char: 'A',
    font: 'font-playfair font-bold',
    bg: '#F8DCE3',
    color: '#8E3657',
    border: '2px solid #D77D98',
    rot: 4,
    offsetY: -5,
    scale: 0.98,
    shape: 'polygon(0% 5%, 96% 2%, 98% 95%, 4% 100%)',
  },
  {
    char: 'p',
    font: 'font-allura',
    bg: '#FCE8ED',
    color: '#C85A7C',
    border: '2px dashed #D77D98',
    rot: -4,
    offsetY: 4,
    scale: 1.24,
    shape: 'polygon(4% 0%, 100% 6%, 95% 100%, 0% 94%)',
  },
  {
    char: 'P',
    font: 'font-abril',
    bg: '#FFFAF9',
    color: '#B51E56',
    border: '2.5px solid #8E3657',
    rot: 5,
    offsetY: -2,
    scale: 1.08,
    shape: 'polygon(0% 2%, 98% 0%, 96% 99%, 3% 96%)',
  },
  {
    char: 'y',
    font: 'font-playfair font-bold',
    italic: true,
    bg: '#F3EDDF',
    color: '#A73964',
    border: '2px solid #CFA49B',
    rot: -7,
    offsetY: 3,
    scale: 1.06,
    shape: 'polygon(2% 0%, 100% 3%, 97% 98%, 0% 96%)',
  },
];

const BIRTHDAY_LETTERS: CutoutLetterSpec[] = [
  {
    char: 'B',
    font: 'font-abril',
    bg: '#FFFAF9',
    color: '#8E3657',
    border: '2.5px solid #B51E56',
    rot: -7,
    offsetY: 2,
    scale: 1.12,
    shape: 'polygon(2% 2%, 96% 0%, 100% 97%, 0% 99%)',
  },
  {
    char: 'i',
    font: 'font-playfair font-bold',
    italic: true,
    bg: '#F8DCE3',
    color: '#B51E56',
    border: '2px solid #FFFAF9',
    rot: 6,
    offsetY: -4,
    scale: 1.02,
    shape: 'polygon(5% 0%, 98% 4%, 95% 100%, 0% 95%)',
  },
  {
    char: 'R',
    font: 'font-alfa',
    bg: '#B51E56',
    color: '#FFFAF9',
    border: '2.5px solid #FFFAF9',
    rot: -5,
    offsetY: 5,
    scale: 1.04,
    shape: 'polygon(0% 3%, 97% 0%, 100% 96%, 3% 100%)',
  },
  {
    char: 't',
    font: 'font-fredoka font-bold',
    bg: '#F3EDDF',
    color: '#8E3657',
    border: '2px solid #D77D98',
    rot: 7,
    offsetY: -6,
    scale: 0.98,
    shape: 'polygon(3% 0%, 100% 5%, 96% 99%, 0% 94%)',
  },
  {
    char: 'h',
    font: 'font-allura',
    bg: '#FCE8ED',
    color: '#B51E56',
    border: '2px solid #C85A7C',
    rot: -4,
    offsetY: 1,
    scale: 1.24,
    shape: 'polygon(0% 4%, 96% 0%, 100% 95%, 4% 100%)',
  },
  {
    char: 'D',
    font: 'font-playfair font-extrabold',
    bg: '#FFFAF9',
    color: '#C85A7C',
    border: '2.5px solid #8E3657',
    rot: 5,
    offsetY: -3,
    scale: 1.06,
    shape: 'polygon(2% 0%, 99% 3%, 97% 98%, 0% 96%)',
  },
  {
    char: 'a',
    font: 'font-abril',
    bg: '#F5CAD5',
    color: '#8E3657',
    border: '2px solid #FFFAF9',
    rot: -6,
    offsetY: 4,
    scale: 1.02,
    shape: 'polygon(0% 2%, 97% 0%, 100% 98%, 2% 95%)',
  },
  {
    char: 'Y',
    font: 'font-alfa',
    bg: '#FFFAF9',
    color: '#B51E56',
    border: '2.5px solid #D77D98',
    rot: 6,
    offsetY: -1,
    scale: 1.08,
    shape: 'polygon(4% 0%, 100% 2%, 96% 100%, 0% 97%)',
  },
];

interface MagazineHappyBirthdayProps {
  size?: 'cover' | 'finale';
  animate?: boolean;
  replayKey?: number;
}

export const MagazineHappyBirthday: React.FC<MagazineHappyBirthdayProps> = ({
  size = 'cover',
  animate = true,
  replayKey = 0,
}) => {
  const isCover = size === 'cover';
  const happySize = isCover
    ? 'text-[clamp(1.7rem,4.5vw,4.1rem)]'
    : 'text-[clamp(1.5rem,3.9vw,3.45rem)]';
  const birthdaySize = isCover
    ? 'text-[clamp(1.95rem,5.2vw,4.75rem)]'
    : 'text-[clamp(1.7rem,4.4vw,3.95rem)]';

  const renderTile = (item: CutoutLetterSpec, idx: number, isSecondRow: boolean) => {
    const delay = (isSecondRow ? 5 + idx : idx) * 65;
    return (
      <span
        key={`${replayKey}-${isSecondRow ? 'b' : 'h'}-${idx}`}
        className={`relative inline-flex items-center justify-center select-none leading-none transition-transform duration-300 hover:scale-110 hover:z-30 ${
          animate ? 'animate-letter-place' : ''
        }`}
        style={
          {
            '--rot': `${item.rot}deg`,
            animationDelay: animate ? `${delay}ms` : undefined,
            transform: animate ? undefined : `rotate(${item.rot}deg)`,
            marginTop: `${item.offsetY}px`,
            marginLeft: idx === 0 ? '0px' : '-0.06em',
            zIndex: idx % 2 === 0 ? 12 : 15,
          } as React.CSSProperties
        }
      >
        {/* Outer die-cut white sticker backing */}
        <span
          className="inline-flex items-center justify-center px-[0.19em] py-[0.09em] bg-[#FFFAF9]"
          style={{
            clipPath: item.shape,
            boxShadow: '0 3px 8px rgba(112, 42, 68, 0.2)',
            borderRadius: '2px',
          }}
        >
          {/* Inner magazine paper clipping */}
          <span
            className={`inline-flex items-center justify-center px-[0.16em] py-[0.05em] ${item.font} ${
              item.italic ? 'italic' : ''
            } ${isSecondRow ? birthdaySize : happySize}`}
            style={{
              backgroundColor: item.bg,
              color: item.color,
              border: item.border,
              transform: item.scale ? `scale(${item.scale})` : undefined,
              textShadow:
                item.color === '#FFFAF9'
                  ? '0 1px 2px rgba(112, 24, 58, 0.35)'
                  : '1px 1px 0 rgba(255, 250, 249, 0.7)',
            }}
          >
            {item.char}
          </span>
        </span>
      </span>
    );
  };

  return (
    <div
      className="relative inline-flex flex-col items-center select-none"
      aria-label="Happy Birthday"
      style={{
        filter: 'drop-shadow(0 5px 12px rgba(124, 42, 72, 0.22))',
      }}
    >
      {/* Subtle pink paper backing halo behind cutout letters */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-sm opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,250,249,0.9) 0%, rgba(248,220,227,0.45) 60%, transparent 78%)',
        }}
      />
      <div className="relative flex items-center justify-center z-10">
        {HAPPY_LETTERS.map((l, i) => renderTile(l, i, false))}
      </div>
      <div className="relative flex items-center justify-center -mt-1 sm:-mt-2 z-20">
        {BIRTHDAY_LETTERS.map((l, i) => renderTile(l, i, true))}
      </div>
    </div>
  );
};

/* ============================================================================
   MAGAZINE CUTOUT WORD HELPER (For "ALL MY", "MEMORIES", "BIRTHDAY")
   ============================================================================ */
interface MiniCutoutWordProps {
  word: string;
  palette?: 'pink' | 'silver';
  className?: string;
}

export const MiniCutoutWord: React.FC<MiniCutoutWordProps> = ({
  word,
  palette = 'pink',
  className = '',
}) => {
  const fonts = [
    'font-alfa',
    'font-playfair font-bold italic',
    'font-abril',
    'font-fredoka font-bold',
    'font-cormorant font-bold',
  ];
  const pinkStyles = [
    { bg: '#FFFAF9', color: '#B51E56', border: '#D77D98' },
    { bg: '#F8DCE3', color: '#8E3657', border: '#FFFAF9' },
    { bg: '#B51E56', color: '#FFFAF9', border: '#FFFAF9' },
    { bg: '#F3EDDF', color: '#A73964', border: '#CFA49B' },
    { bg: '#FCE8ED', color: '#8E3657', border: '#C85A7C' },
  ];
  const silverStyles = [
    { bg: '#F5F3F5', color: '#3E363C', border: '#FFFAF9' },
    { bg: '#4A4047', color: '#FFFAF9', border: '#FFFAF9' },
    { bg: '#FCE8ED', color: '#4A3640', border: '#D77D98' },
    { bg: '#DCD7DC', color: '#2F282D', border: '#FFFAF9' },
    { bg: '#FFFAF9', color: '#8E3657', border: '#4A4047' },
  ];
  const styles = palette === 'silver' ? silverStyles : pinkStyles;

  return (
    <span className={`inline-flex items-center flex-wrap ${className}`}>
      {word.split('').map((ch, i) => {
        if (ch === ' ') {
          return <span key={i} className="w-2 sm:w-3 inline-block" />;
        }
        const st = styles[i % styles.length];
        const rot = ((i * 7) % 11) - 5;
        return (
          <span
            key={i}
            className={`inline-flex items-center justify-center px-[0.22em] py-[0.06em] mx-[0.02em] leading-none ${
              fonts[i % fonts.length]
            }`}
            style={{
              backgroundColor: st.bg,
              color: st.color,
              border: `1.5px solid ${st.border}`,
              transform: `rotate(${rot}deg) translateY(${i % 2 === 0 ? -1 : 1}px)`,
              boxShadow:
                palette === 'silver'
                  ? '0 0 0 2px #FFFAF9, 1px 2px 5px rgba(72, 34, 52, 0.22)'
                  : '1px 2px 4px rgba(105, 43, 65, 0.16)',
            }}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
};

/* ============================================================================
   HAND-DRAWN VINTAGE PINK BUTTERFLY (Section 01 Right & Mini Variants)
   ============================================================================ */
export const PinkButterflyLarge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 170"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(2px 4px 7px rgba(132, 52, 82, 0.2))' }}
  >
    <defs>
      <radialGradient id="bfWingUpper" cx="35%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#FFEBF0" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#F4B6C9" stopOpacity="0.88" />
        <stop offset="100%" stopColor="#D97898" stopOpacity="0.92" />
      </radialGradient>
      <radialGradient id="bfWingLower" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stopColor="#FCE4EC" stopOpacity="0.92" />
        <stop offset="70%" stopColor="#EA9CB5" stopOpacity="0.86" />
        <stop offset="100%" stopColor="#C85F82" stopOpacity="0.9" />
      </radialGradient>
    </defs>
    {/* Left Upper Wing */}
    <path
      d="M87 82 C70 40, 26 14, 15 36 C6 54, 18 88, 52 95 C67 98, 79 92, 87 82 Z"
      fill="url(#bfWingUpper)"
      stroke="#A84A6B"
      strokeWidth="1.6"
    />
    {/* Right Upper Wing */}
    <path
      d="M93 82 C110 38, 154 12, 165 34 C174 52, 162 86, 128 95 C113 98, 101 92, 93 82 Z"
      fill="url(#bfWingUpper)"
      stroke="#A84A6B"
      strokeWidth="1.6"
    />
    {/* Left Lower Wing */}
    <path
      d="M87 88 C66 96, 32 106, 34 134 C36 154, 62 154, 77 132 C84 120, 87 104, 87 88 Z"
      fill="url(#bfWingLower)"
      stroke="#A84A6B"
      strokeWidth="1.5"
    />
    {/* Right Lower Wing */}
    <path
      d="M93 88 C114 96, 148 106, 146 134 C144 154, 118 154, 103 132 C96 120, 93 104, 93 88 Z"
      fill="url(#bfWingLower)"
      stroke="#A84A6B"
      strokeWidth="1.5"
    />
    {/* Delicate Wing Veins */}
    <g stroke="#B85678" strokeWidth="0.9" strokeOpacity="0.65" strokeLinecap="round">
      <path d="M84 78 C64 56, 40 38, 22 42" />
      <path d="M83 82 C58 72, 34 64, 21 67" />
      <path d="M82 86 C62 86, 45 86, 33 85" />
      <path d="M96 78 C116 56, 140 38, 158 42" />
      <path d="M97 82 C122 72, 146 64, 159 67" />
      <path d="M98 86 C118 86, 135 86, 147 85" />
      <path d="M84 94 C67 110, 50 124, 44 138" />
      <path d="M85 96 C74 115, 65 130, 62 143" />
      <path d="M96 94 C113 110, 130 124, 136 138" />
      <path d="M95 96 C106 115, 115 130, 118 143" />
    </g>
    {/* Inner Blush Spots */}
    <circle cx="38" cy="52" r="5" fill="#FFFAF9" fillOpacity="0.55" />
    <circle cx="142" cy="52" r="5" fill="#FFFAF9" fillOpacity="0.55" />
    <circle cx="52" cy="126" r="4" fill="#FFFAF9" fillOpacity="0.48" />
    <circle cx="128" cy="126" r="4" fill="#FFFAF9" fillOpacity="0.48" />
    {/* Body & Thorax */}
    <ellipse cx="90" cy="87" rx="4" ry="22" fill="#8E3657" />
    <circle cx="90" cy="63" r="3.6" fill="#8E3657" />
    {/* Delicate Antennae */}
    <path d="M88 61 C83 45, 75 35, 68 33" stroke="#8E3657" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M92 61 C97 45, 105 35, 112 33" stroke="#8E3657" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="67.5" cy="33" r="1.8" fill="#8E3657" />
    <circle cx="112.5" cy="33" r="1.8" fill="#8E3657" />
  </svg>
);

export const MiniButterfly: React.FC<{
  className?: string;
  variant?: 'pink' | 'sage' | 'cream';
}> = ({ className = '', variant = 'pink' }) => {
  const fills = {
    pink: { wing: '#F6BFD0', stroke: '#B55B7A', body: '#8E3657' },
    sage: { wing: '#CBD7BD', stroke: '#7F8E6B', body: '#5D6B4B' },
    cream: { wing: '#F6E7CF', stroke: '#B59B78', body: '#8C7355' },
  }[variant];

  return (
    <svg viewBox="0 0 64 56" fill="none" className={className} aria-hidden="true">
      <path
        d="M31 28 C23 12, 6 6, 4 18 C2 28, 12 36, 31 31 Z"
        fill={fills.wing}
        fillOpacity="0.88"
        stroke={fills.stroke}
        strokeWidth="1.2"
      />
      <path
        d="M33 28 C41 12, 58 6, 60 18 C62 28, 52 36, 33 31 Z"
        fill={fills.wing}
        fillOpacity="0.88"
        stroke={fills.stroke}
        strokeWidth="1.2"
      />
      <path
        d="M31 31 C20 35, 10 42, 14 50 C18 55, 29 48, 31 35 Z"
        fill={fills.wing}
        fillOpacity="0.78"
        stroke={fills.stroke}
        strokeWidth="1.1"
      />
      <path
        d="M33 31 C44 35, 54 42, 50 50 C46 55, 35 48, 33 35 Z"
        fill={fills.wing}
        fillOpacity="0.78"
        stroke={fills.stroke}
        strokeWidth="1.1"
      />
      <ellipse cx="32" cy="31" rx="2" ry="9" fill={fills.body} />
      <path d="M31 22 C28 16, 25 13, 22 12" stroke={fills.body} strokeWidth="0.9" strokeLinecap="round" />
      <path d="M33 22 C36 16, 39 13, 42 12" stroke={fills.body} strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
};

/* ============================================================================
   CONTINUOUS UNEVEN FLORAL BOTTOM TRIM (Sections 01 & 08)
   ============================================================================ */
export const FloralBottomBorder: React.FC<{ fuller?: boolean; className?: string }> = ({
  fuller = false,
  className = '',
}) => {
  const clusters = [35, 115, 198, 282, 365, 448, 535, 620, 705, 792, 878, 965, 1052, 1140];
  return (
    <svg
      viewBox="0 0 1200 125"
      preserveAspectRatio="xMidYMax slice"
      className={`w-full pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Soft antique lace / paper edge strip */}
      <path
        d="M0 112 Q20 100 40 112 T80 112 T120 112 T160 112 T200 112 T240 112 T280 112 T320 112 T360 112 T400 112 T440 112 T480 112 T520 112 T560 112 T600 112 T640 112 T680 112 T720 112 T760 112 T800 112 T840 112 T880 112 T920 112 T960 112 T1000 112 T1040 112 T1080 112 T1120 112 T1160 112 T1200 112 L1200 125 L0 125 Z"
        fill="#F8EDE8"
        fillOpacity="0.72"
      />
      {/* Botanical Stems, Muted Leaves, Pale Pink Roses & Cream Blossoms */}
      {clusters.map((cx, i) => {
        const hVar = ((i * 19) % 24) - 10;
        const baseY = fuller ? 88 + (i % 3) * 6 : 95 + (i % 3) * 5;
        const flowerY = baseY - (fuller ? 26 : 18) + hVar * 0.45;
        const tilt = ((i * 11) % 16) - 8;
        const isRose = i % 2 === 0;
        return (
          <g key={i} transform={`translate(${cx}, 0)`}>
            {/* Stems */}
            <path
              d={`M0 126 Q${tilt} ${baseY} ${tilt * 0.6} ${flowerY}`}
              stroke="#979F7A"
              strokeWidth="1.6"
              fill="none"
              strokeOpacity="0.78"
            />
            <path
              d={`M-18 126 Q${-24 + tilt * 0.4} 96 ${-28 + tilt * 0.5} ${flowerY + 14}`}
              stroke="#A3AA84"
              strokeWidth="1.3"
              fill="none"
              strokeOpacity="0.72"
            />
            <path
              d={`M20 126 Q${25 + tilt * 0.3} 98 ${28 + tilt * 0.4} ${flowerY + 18}`}
              stroke="#9DA47D"
              strokeWidth="1.2"
              fill="none"
              strokeOpacity="0.7"
            />
            {/* Muted Sage Leaves */}
            <ellipse
              cx={-14}
              cy={baseY + 4}
              rx={11}
              ry={4.5}
              transform={`rotate(-32 -14 ${baseY + 4})`}
              fill="#B2B996"
              fillOpacity="0.82"
            />
            <ellipse
              cx={16}
              cy={baseY + 6}
              rx={10}
              ry={4}
              transform={`rotate(28 16 ${baseY + 6})`}
              fill="#A4AC86"
              fillOpacity="0.78"
            />
            {fuller && (
              <ellipse
                cx={-26}
                cy={baseY - 4}
                rx={9}
                ry={3.8}
                transform={`rotate(-48 -26 ${baseY - 4})`}
                fill="#C2C7A8"
                fillOpacity="0.78"
              />
            )}
            {/* Main Blossom */}
            {isRose ? (
              <g transform={`translate(${tilt * 0.6}, ${flowerY})`}>
                <circle r={fuller ? 13 : 10.5} fill="#F5C3D1" stroke="#D58FA4" strokeWidth="0.9" />
                <circle cx="-3" cy="-2" r={fuller ? 7.5 : 6} fill="#FCE4EC" />
                <circle cx="3" cy="2" r={fuller ? 6.5 : 5} fill="#EFA8BD" />
                <path
                  d="M-3 0 C-3 -3, 3 -3, 3 0 C3 3, -2 3, -1 0"
                  stroke="#C46C89"
                  strokeWidth="1.1"
                  fill="none"
                />
              </g>
            ) : (
              <g transform={`translate(${tilt * 0.6}, ${flowerY})`}>
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy={fuller ? -7 : -5.5}
                    rx={fuller ? 4.2 : 3.5}
                    ry={fuller ? 6.8 : 5.4}
                    fill="#FFFAF6"
                    stroke="#E5CFC6"
                    strokeWidth="0.7"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle r={fuller ? 4 : 3.2} fill="#EDD09B" />
              </g>
            )}
            {/* Secondary Buds */}
            <circle cx={-28 + tilt * 0.5} cy={flowerY + 14} r={fuller ? 6.5 : 5} fill="#FAD9E2" stroke="#D998AC" strokeWidth="0.7" />
            <circle cx={-28 + tilt * 0.5} cy={flowerY + 14} r={2.2} fill="#E8B87D" />
            <circle cx={28 + tilt * 0.4} cy={flowerY + 18} r={fuller ? 5.8 : 4.5} fill="#FFF8F2" stroke="#E0C7BE" strokeWidth="0.7" />
            <circle cx={28 + tilt * 0.4} cy={flowerY + 18} r={2} fill="#E5A2B5" />
            {/* Tiny Baby's Breath Dots */}
            <circle cx={-8} cy={flowerY - 12} r={2.3} fill="#FFFAF9" fillOpacity="0.88" />
            <circle cx={14} cy={flowerY - 7} r={2.1} fill="#FDE7EE" fillOpacity="0.9" />
          </g>
        );
      })}
    </svg>
  );
};

/* ============================================================================
   WASHI TAPE STRIP
   ============================================================================ */
export const WashiTape: React.FC<{
  color?: 'pink' | 'blue' | 'cream' | 'mint';
  className?: string;
  style?: React.CSSProperties;
}> = ({ color = 'pink', className = '', style }) => {
  const palette = {
    pink: 'rgba(244, 182, 202, 0.58)',
    blue: 'rgba(184, 217, 232, 0.62)',
    cream: 'rgba(243, 235, 220, 0.68)',
    mint: 'rgba(184, 220, 211, 0.58)',
  }[color];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{
        backgroundColor: palette,
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 3px, transparent 3px, transparent 8px)',
        clipPath:
          'polygon(2% 0%, 98% 2%, 100% 24%, 97% 50%, 100% 78%, 97% 100%, 2% 98%, 0% 74%, 3% 48%, 0% 22%)',
        boxShadow: '0 1px 3px rgba(105, 43, 65, 0.1)',
        backdropFilter: 'blur(0.5px)',
        ...style,
      }}
    />
  );
};

/* ============================================================================
   COQUETTE SATIN BOW & HANGING CORNER RIBBON
   ============================================================================ */
export const SatinBow: React.FC<{ className?: string; color?: string }> = ({
  className = '',
  color = '#F3B7C8',
}) => (
  <svg
    viewBox="0 0 110 86"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(1px 3px 4px rgba(112, 48, 70, 0.18))' }}
  >
    {/* Left tail */}
    <path
      d="M52 38 C44 54, 34 68, 24 81 L35 79 C43 66, 50 53, 55 40 Z"
      fill={color}
      stroke="#C47892"
      strokeWidth="1.2"
    />
    {/* Right tail */}
    <path
      d="M58 38 C66 54, 76 68, 86 81 L75 79 C67 66, 60 53, 55 40 Z"
      fill={color}
      stroke="#C47892"
      strokeWidth="1.2"
    />
    {/* Left loop */}
    <path
      d="M53 34 C34 10, 8 15, 11 33 C14 48, 36 44, 53 36 Z"
      fill="#FAD4E0"
      stroke="#C47892"
      strokeWidth="1.3"
    />
    <path d="M47 34 C33 24, 21 25, 22 32" stroke="#D78FA7" strokeWidth="1" strokeOpacity="0.6" />
    {/* Right loop */}
    <path
      d="M57 34 C76 10, 102 15, 99 33 C96 48, 74 44, 57 36 Z"
      fill="#FAD4E0"
      stroke="#C47892"
      strokeWidth="1.3"
    />
    <path d="M63 34 C77 24, 89 25, 88 32" stroke="#D78FA7" strokeWidth="1" strokeOpacity="0.6" />
    {/* Center knot */}
    <rect x="49" y="29" width="12" height="11" rx="4" fill={color} stroke="#C47892" strokeWidth="1.2" />
  </svg>
);

export const HangingCornerRibbon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 260"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(2px 4px 6px rgba(122, 54, 78, 0.16))' }}
  >
    {/* Long left hanging tail */}
    <path
      d="M48 48 C43 108, 36 172, 26 248 L39 239 C47 174, 52 114, 55 50 Z"
      fill="#E9ADC0"
      stroke="#B9718A"
      strokeWidth="1.2"
    />
    {/* Long right hanging tail */}
    <path
      d="M58 48 C63 102, 70 158, 75 218 L63 210 C59 156, 55 104, 52 50 Z"
      fill="#F3C2D2"
      stroke="#B9718A"
      strokeWidth="1.2"
    />
    {/* Left bow loop */}
    <path
      d="M52 44 C26 18, 6 24, 10 42 C14 58, 36 53, 52 46 Z"
      fill="#F7CEDB"
      stroke="#B9718A"
      strokeWidth="1.3"
    />
    {/* Right bow loop */}
    <path
      d="M56 44 C82 18, 104 24, 99 42 C95 58, 73 53, 56 46 Z"
      fill="#F7CEDB"
      stroke="#B9718A"
      strokeWidth="1.3"
    />
    {/* Satin center */}
    <rect x="48" y="38" width="12" height="12" rx="4" fill="#E39DB4" stroke="#B9718A" strokeWidth="1.2" />
    {/* Satin highlight sheen */}
    <path d="M22 36 Q34 31 44 40" stroke="#FFFAF9" strokeWidth="1.4" strokeOpacity="0.65" strokeLinecap="round" />
    <path d="M88 36 Q74 31 64 40" stroke="#FFFAF9" strokeWidth="1.4" strokeOpacity="0.65" strokeLinecap="round" />
  </svg>
);

/* ============================================================================
   STRAWBERRY CAKE VINTAGE STICKER (Section 03 Bottom Center-Right)
   ============================================================================ */
export const StrawberryCakeSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 110 104"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(2px 4px 7px rgba(105, 43, 65, 0.2))' }}
  >
    {/* White die-cut sticker edge */}
    <circle cx="55" cy="54" r="46" fill="#FFFAF9" stroke="#EADAD6" strokeWidth="1.5" />
    {/* Cake plate shadow */}
    <ellipse cx="55" cy="84" rx="34" ry="8" fill="#EEDCE0" />
    {/* Cake base */}
    <path d="M25 56 L25 76 C25 84, 85 84, 85 76 L85 56 Z" fill="#F9F1E8" stroke="#D8C2B8" strokeWidth="1.2" />
    {/* Cream frosting top */}
    <ellipse cx="55" cy="56" rx="30" ry="12" fill="#FFFBF7" stroke="#DFC9C0" strokeWidth="1.2" />
    {/* Piping scallops */}
    <path
      d="M25 58 Q30 67 36 59 Q42 68 48 60 Q55 69 62 60 Q68 68 74 59 Q80 67 85 58"
      fill="#FFFBF7"
      stroke="#E2CFC7"
      strokeWidth="1"
    />
    {/* Miniature Strawberries & Roseberries */}
    <g>
      <circle cx="40" cy="50" r="5.2" fill="#C83E5B" />
      <circle cx="55" cy="46" r="5.6" fill="#B52B4D" />
      <circle cx="70" cy="51" r="5" fill="#C83E5B" />
      <circle cx="48" cy="56" r="4.5" fill="#D95370" />
      <circle cx="63" cy="56" r="4.5" fill="#C83E5B" />
      {/* Tiny green leaves */}
      <ellipse cx="36" cy="47" rx="3.5" ry="1.8" transform="rotate(-25 36 47)" fill="#8CA172" />
      <ellipse cx="59" cy="43" rx="3.8" ry="1.8" transform="rotate(20 59 43)" fill="#8CA172" />
      <ellipse cx="74" cy="48" rx="3.2" ry="1.7" transform="rotate(30 74 48)" fill="#8CA172" />
      {/* Sugar highlights */}
      <circle cx="38.5" cy="48.5" r="1.2" fill="#FFDFE6" />
      <circle cx="53.5" cy="44.5" r="1.3" fill="#FFDFE6" />
      <circle cx="68.5" cy="49.5" r="1.1" fill="#FFDFE6" />
    </g>
    {/* Tiny pink bow on cake front */}
    <path d="M51 73 C46 69, 44 75, 51 75 Z" fill="#F2A9BE" />
    <path d="M59 73 C64 69, 66 75, 59 75 Z" fill="#F2A9BE" />
    <circle cx="55" cy="74" r="2.2" fill="#D97898" />
  </svg>
);

/* ============================================================================
   MIRRORED SILVER DISCO BALL (Section 05)
   ============================================================================ */
export const DiscoBall: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 110 110"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(2px 4px 8px rgba(84, 44, 57, 0.22))' }}
  >
    <defs>
      <radialGradient id="discoGrad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="38%" stopColor="#E4E1E6" />
        <stop offset="75%" stopColor="#A9A2AE" />
        <stop offset="100%" stopColor="#6D6472" />
      </radialGradient>
      <clipPath id="discoClip">
        <circle cx="55" cy="55" r="44" />
      </clipPath>
    </defs>
    {/* White die-cut sticker outline */}
    <circle cx="55" cy="55" r="47" fill="#FFFAF9" />
    <circle cx="55" cy="55" r="44" fill="url(#discoGrad)" />
    {/* Mosaic mirror facets */}
    <g clipPath="url(#discoClip)">
      {[16, 26, 36, 46, 56, 66, 76, 86].map((y, row) => (
        <g key={row}>
          <line x1="8" y1={y} x2="102" y2={y} stroke="#7D7583" strokeWidth="0.8" strokeOpacity="0.6" />
          {[14, 24, 34, 44, 54, 64, 74, 84, 94].map((x, col) => {
            const bright = (row * 5 + col * 3) % 7;
            const fill =
              bright === 0
                ? '#FFFFFF'
                : bright === 1
                ? '#FCEEF3'
                : bright === 2
                ? '#C8C1CE'
                : bright === 3
                ? '#8F8796'
                : 'transparent';
            return (
              <rect
                key={col}
                x={x}
                y={y - 9}
                width="8.5"
                height="8.5"
                fill={fill}
                fillOpacity={bright === 0 ? 0.92 : 0.45}
                stroke="#857C8C"
                strokeWidth="0.45"
                strokeOpacity="0.4"
              />
            );
          })}
        </g>
      ))}
    </g>
    {/* Moving glint sparkles */}
    <g style={{ animation: 'discoPulse 3.2s ease-in-out infinite' }}>
      <path d="M35 28 L37 33 L42 35 L37 37 L35 42 L33 37 L28 35 L33 33 Z" fill="#FFFFFF" />
    </g>
    <g style={{ animation: 'discoPulse 4.1s ease-in-out 1.1s infinite' }}>
      <path d="M74 44 L75.5 47.5 L79 49 L75.5 50.5 L74 54 L72.5 50.5 L69 49 L72.5 47.5 Z" fill="#FFFFFF" />
    </g>
  </svg>
);

/* ============================================================================
   STRIPED BIRTHDAY PARTY HAT (Section 05)
   ============================================================================ */
export const StripedPartyHat: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 90 110"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(1px 3px 5px rgba(84, 44, 57, 0.2))' }}
  >
    <defs>
      <clipPath id="hatCone">
        <path d="M45 18 L14 96 Q45 104 76 96 Z" />
      </clipPath>
    </defs>
    {/* Sticker outline */}
    <path d="M45 14 L10 98 Q45 107 80 98 Z" fill="#FFFAF9" />
    {/* Cone base */}
    <path d="M45 18 L14 96 Q45 104 76 96 Z" fill="#F2EFF2" stroke="#6E6670" strokeWidth="1.2" />
    {/* Silver / charcoal / soft-pink stripes */}
    <g clipPath="url(#hatCone)">
      <path d="M18 35 L78 24 L82 36 L14 48 Z" fill="#4E4751" />
      <path d="M10 56 L82 43 L86 53 L8 67 Z" fill="#B9B1BE" />
      <path d="M6 74 L86 60 L90 71 L4 86 Z" fill="#4E4751" />
      <path d="M6 91 L88 77 L90 88 L4 102 Z" fill="#D4CAD9" />
    </g>
    {/* Scalloped fluffy pom-pom at tip */}
    <g fill="#FFFAF9" stroke="#C4B9C6" strokeWidth="1">
      <circle cx="45" cy="14" r="7.5" />
      <circle cx="40" cy="12" r="4.5" />
      <circle cx="50" cy="12" r="4.5" />
      <circle cx="45" cy="8.5" r="4.5" />
    </g>
    {/* Bottom scalloped trim */}
    <path
      d="M14 95 Q21 101 28 97 Q36 103 45 98 Q54 103 62 97 Q69 101 76 95"
      stroke="#FFFAF9"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </svg>
);

/* ============================================================================
   WRAPPED GIFT BOXES CLUSTER (Section 05 Bottom-Right)
   ============================================================================ */
export const GiftBoxesCluster: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 210 175"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(2px 4px 8px rgba(105, 43, 65, 0.16))' }}
  >
    {/* Back taller blush gift box */}
    <g transform="translate(88, 22) rotate(5)">
      <rect x="6" y="34" width="96" height="106" rx="2" fill="#F8E7EB" stroke="#DEC2CA" strokeWidth="1.2" />
      {/* Subtle vintage floral dots on wrapping paper */}
      <circle cx="24" cy="56" r="3" fill="#EBBAC9" />
      <circle cx="84" cy="72" r="3.5" fill="#EBBAC9" />
      <circle cx="28" cy="108" r="3" fill="#EBBAC9" />
      <circle cx="80" cy="116" r="3" fill="#EBBAC9" />
      {/* Box lid */}
      <rect x="1" y="24" width="106" height="18" rx="2" fill="#FCEFF2" stroke="#DEC2CA" strokeWidth="1.2" />
      {/* Vertical satin ribbon */}
      <rect x="46" y="24" width="16" height="116" fill="#E8B2C2" />
      {/* Oversized satin bow */}
      <path d="M54 24 C32 2, 16 14, 24 25 C31 32, 46 28, 54 25 Z" fill="#F3C5D3" stroke="#C9889D" strokeWidth="1.1" />
      <path d="M54 24 C76 2, 92 14, 84 25 C77 32, 62 28, 54 25 Z" fill="#F3C5D3" stroke="#C9889D" strokeWidth="1.1" />
      <rect x="48" y="19" width="12" height="9" rx="3" fill="#DF9DB2" />
    </g>

    {/* Front warm cream gift box */}
    <g transform="translate(14, 62) rotate(-4)">
      <rect x="6" y="26" width="106" height="84" rx="2" fill="#F7F0E6" stroke="#D9C6B8" strokeWidth="1.2" />
      {/* Striped cream texture */}
      <line x1="26" y1="26" x2="26" y2="110" stroke="#EFE4D6" strokeWidth="4" />
      <line x1="90" y1="26" x2="90" y2="110" stroke="#EFE4D6" strokeWidth="4" />
      {/* Lid */}
      <rect x="1" y="16" width="116" height="16" rx="2" fill="#FCF7F0" stroke="#D9C6B8" strokeWidth="1.2" />
      {/* Satin blush ribbon */}
      <rect x="51" y="16" width="16" height="94" fill="#E7B7C5" />
      <rect x="6" y="56" width="106" height="12" fill="#E7B7C5" fillOpacity="0.88" />
      {/* Ribbon Bow */}
      <path d="M59 16 C38 -4, 20 7, 29 18 C36 24, 50 20, 59 17 Z" fill="#F4C9D6" stroke="#C8879B" strokeWidth="1.1" />
      <path d="M59 16 C80 -4, 98 7, 89 18 C82 24, 68 20, 59 17 Z" fill="#F4C9D6" stroke="#C8879B" strokeWidth="1.1" />
      <path d="M55 20 C45 34, 38 42, 30 48 L38 48 C46 40, 52 32, 58 22 Z" fill="#E7B7C5" />
      <path d="M63 20 C73 34, 80 42, 88 48 L80 48 C72 40, 66 32, 60 22 Z" fill="#E7B7C5" />
      <rect x="53" y="11" width="12" height="9" rx="3" fill="#DF9DB2" />
    </g>
  </svg>
);

/* ============================================================================
   METALLIC GOLD BINDER CLIP (Section 06 Top Center)
   ============================================================================ */
export const GoldBinderClip: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 92 84"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(1px 3px 5px rgba(96, 62, 42, 0.25))' }}
  >
    <defs>
      <linearGradient id="goldBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F3E2B5" />
        <stop offset="38%" stopColor="#D4B572" />
        <stop offset="72%" stopColor="#B69148" />
        <stop offset="100%" stopColor="#E6CE94" />
      </linearGradient>
    </defs>
    {/* Wire handles */}
    <path
      d="M34 45 L26 17 C24 9, 34 4, 46 4 C58 4, 68 9, 66 17 L58 45"
      stroke="#C9A85F"
      strokeWidth="3.2"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M37 45 L31 20 C30 13, 37 9, 46 9 C55 9, 62 13, 61 20 L55 45"
      stroke="#EFE0B5"
      strokeWidth="1.2"
      strokeLinecap="round"
      fill="none"
    />
    {/* Folded metallic prism clip body */}
    <path
      d="M22 44 L70 44 L74 73 C74 76, 71 78, 68 78 L24 78 C21 78, 18 76, 18 73 Z"
      fill="url(#goldBody)"
      stroke="#9B7936"
      strokeWidth="1.3"
    />
    {/* Rolled clip edge */}
    <rect x="20" y="42" width="52" height="7" rx="3.5" fill="#E9D39C" stroke="#9E7C39" strokeWidth="1" />
    {/* Metallic specular highlight */}
    <path d="M26 54 L66 54" stroke="#FFF8E2" strokeWidth="1.5" strokeOpacity="0.65" strokeLinecap="round" />
    <path d="M24 72 L68 72" stroke="#8C6B2D" strokeWidth="1.2" strokeOpacity="0.5" strokeLinecap="round" />
  </svg>
);

/* ============================================================================
   PASTEL PINK MUSHROOM & RIBBON STICKER (Section 06 Bottom-Left)
   ============================================================================ */
export const PinkMushroomSticker: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 110 110"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(1px 3px 6px rgba(112, 54, 73, 0.16))' }}
  >
    {/* Stem */}
    <path
      d="M44 58 C43 74, 38 90, 42 98 C47 103, 64 103, 68 97 C71 90, 66 74, 65 58 Z"
      fill="#F7EFE9"
      stroke="#D5C2B8"
      strokeWidth="1.2"
    />
    {/* Underside gills */}
    <ellipse cx="55" cy="56" rx="36" ry="11" fill="#F2DCE2" stroke="#D5A6B4" strokeWidth="1" />
    {/* Cap */}
    <path
      d="M17 55 C20 26, 40 16, 55 16 C70 16, 90 26, 93 55 C80 62, 30 62, 17 55 Z"
      fill="#F4C4D3"
      stroke="#C9879C"
      strokeWidth="1.2"
    />
    {/* Soft cream speckles */}
    <ellipse cx="42" cy="34" rx="5.5" ry="3.5" transform="rotate(-14 42 34)" fill="#FFFAF9" fillOpacity="0.78" />
    <ellipse cx="67" cy="30" rx="4.5" ry="3" transform="rotate(18 67 30)" fill="#FFFAF9" fillOpacity="0.75" />
    <ellipse cx="56" cy="44" rx="4" ry="2.6" fill="#FFFAF9" fillOpacity="0.7" />
    <ellipse cx="77" cy="45" rx="3.5" ry="2.3" fill="#FFFAF9" fillOpacity="0.68" />
    {/* Tiny grass & miniature pink mushroom beside it */}
    <path d="M22 97 C24 85, 36 85, 38 97 Z" fill="#F6CDD9" stroke="#CF93A6" strokeWidth="0.9" />
    <rect x="28" y="96" width="5" height="7" rx="2" fill="#F6EEE8" />
    <path d="M35 100 Q30 91 25 95" stroke="#A6B08B" strokeWidth="1.4" fill="none" />
    <path d="M72 100 Q79 90 86 94" stroke="#A6B08B" strokeWidth="1.4" fill="none" />
  </svg>
);

/* ============================================================================
   PARTY POPPER & CONFETTI BURST (Section 08 Lower-Left)
   ============================================================================ */
export const PartyPopper: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 210 210"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(1px 3px 5px rgba(105, 43, 65, 0.14))' }}
  >
    {/* Diagonal curled ribbons */}
    <path
      d="M92 106 C108 78, 125 88, 138 66 C146 52, 162 56, 174 42"
      stroke="#F2B2C6"
      strokeWidth="3.2"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M84 96 C88 68, 72 56, 86 36 C94 24, 108 26, 114 14"
      stroke="#F3D687"
      strokeWidth="2.8"
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M104 114 C132 104, 146 118, 172 104 C184 98, 192 104, 200 96"
      stroke="#B4D7E8"
      strokeWidth="2.8"
      strokeLinecap="round"
      fill="none"
    />
    {/* Scattered pastel confetti & stars */}
    <rect x="115" y="42" width="11" height="7" rx="1.5" transform="rotate(24 115 42)" fill="#F3D687" />
    <rect x="148" y="78" width="10" height="6" rx="1.5" transform="rotate(-18 148 78)" fill="#F2B2C6" />
    <rect x="128" y="92" width="9" height="6" rx="1.5" transform="rotate(35 128 92)" fill="#B8DCD3" />
    <circle cx="96" cy="56" r="4" fill="#F2B8C8" />
    <circle cx="164" cy="64" r="3.5" fill="#F2D991" />
    <circle cx="144" cy="30" r="3.2" fill="#B8D9E8" />
    <circle cx="178" cy="84" r="3" fill="#D77D98" />
    {/* Four-point celebratory stars */}
    <path d="M132 62 L134.5 68 L140.5 70.5 L134.5 73 L132 79 L129.5 73 L123.5 70.5 L129.5 68 Z" fill="#F2B8C8" />
    <path d="M102 32 L104 37 L109 39 L104 41 L102 46 L100 41 L95 39 L100 37 Z" fill="#F3D687" />
    <path d="M168 118 L170 122 L174 124 L170 126 L168 130 L166 126 L162 124 L166 122 Z" fill="#B8D9E8" />
    {/* Pastel mint striped paper cone */}
    <g>
      <path d="M24 188 L64 96 L114 146 Z" fill="#CBE7E0" stroke="#97BEB5" strokeWidth="1.4" />
      <path d="M46 138 L82 114 L92 124 L38 156 Z" fill="#F4C7D5" fillOpacity="0.88" />
      <path d="M34 166 L100 132 L108 140 L28 180 Z" fill="#FFFAF9" fillOpacity="0.72" />
      {/* Cone opening ellipse */}
      <ellipse
        cx="89"
        cy="121"
        rx="10"
        ry="35"
        transform="rotate(-45 89 121)"
        fill="#E9B6C7"
        stroke="#A4C4BC"
        strokeWidth="1.3"
      />
    </g>
  </svg>
);

/* ============================================================================
   SMALL DECORATIVE STICKERS (Flowers, Hearts, Sparkles, Daisies)
   ============================================================================ */
export const HandDrawnHeart: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-5 h-5',
  color = '#B51E56',
}) => (
  <svg viewBox="0 0 28 26" fill="none" className={className} aria-hidden="true">
    <path
      d="M14 23.5 C12.5 21.8, 3.2 15.2, 2.5 9.2 C1.9 4.5, 6 2, 9.8 3.2 C12.1 3.9, 13.4 5.8, 14 7.3 C14.6 5.8, 16.1 3.9, 18.4 3.2 C22.1 2, 26.1 4.6, 25.5 9.3 C24.8 15.2, 15.6 21.7, 14 23.5 Z"
      fill={color}
      fillOpacity="0.88"
    />
  </svg>
);

export const FourPointSparkle: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-4 h-4',
  color = '#FFEAF0',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 1 C12.6 8.2, 15.8 11.4, 23 12 C15.8 12.6, 12.6 15.8, 12 23 C11.4 15.8, 8.2 12.6, 1 12 C8.2 11.4, 11.4 8.2, 12 1 Z"
      fill={color}
    />
  </svg>
);

export const DaisySticker: React.FC<{
  className?: string;
  petalColor?: string;
  centerColor?: string;
}> = ({ className = 'w-8 h-8', petalColor = '#FFFAF6', centerColor = '#F2C96B' }) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(0 1px 2px rgba(105, 43, 65, 0.16))' }}
  >
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <ellipse
        key={deg}
        cx="22"
        cy="10"
        rx="4.2"
        ry="8.5"
        fill={petalColor}
        stroke="#E4CECE"
        strokeWidth="0.7"
        transform={`rotate(${deg} 22 22)`}
      />
    ))}
    <circle cx="22" cy="22" r="5.5" fill={centerColor} stroke="#D9AE52" strokeWidth="0.8" />
  </svg>
);

export const PinkRoseSticker: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 56 56"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(1px 2px 3px rgba(105, 43, 65, 0.18))' }}
  >
    {/* Leaves */}
    <ellipse cx="13" cy="39" rx="10" ry="4.5" transform="rotate(-35 13 39)" fill="#A4AE86" />
    <ellipse cx="43" cy="40" rx="9" ry="4" transform="rotate(32 43 40)" fill="#96A178" />
    {/* Rose petals */}
    <circle cx="28" cy="26" r="15" fill="#F2B1C4" stroke="#CE7D97" strokeWidth="1" />
    <circle cx="24" cy="24" r="10" fill="#FAD4DF" />
    <circle cx="31" cy="27" r="9" fill="#E89CB4" />
    <circle cx="28" cy="25" r="6" fill="#FCE6ED" />
    <path
      d="M24 25 C24 21, 32 21, 32 25 C32 29, 25 29, 26 25 C26.5 23.5, 29.5 23.5, 29 25"
      stroke="#BD5E7E"
      strokeWidth="1.2"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

export const StarSticker: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-6 h-6',
  color = '#D95B84',
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-hidden="true"
    style={{ filter: 'drop-shadow(0 1px 2px rgba(105, 43, 65, 0.18))' }}
  >
    <path
      d="M16 2 L19.8 11.4 L30 12.2 L22.2 18.8 L24.6 28.8 L16 23.4 L7.4 28.8 L9.8 18.8 L2 12.2 L12.2 11.4 Z"
      fill={color}
      stroke="#FFFAF9"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);
