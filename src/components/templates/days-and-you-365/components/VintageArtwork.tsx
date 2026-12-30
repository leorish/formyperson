import React from 'react';
import type { EmotionId, MemoryPhoto } from '../types/story';

// Delicate dark-red botanical flower (Ch. 01 top-left)
export const WineBotanicalFlower: React.FC<{
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}> = ({ className = '', onClick, ariaLabel }) => {
  const inner = (
    <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]" aria-hidden="true">
      <defs>
        <radialGradient id="winePetal" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#A62B47" />
          <stop offset="55%" stopColor="#6D1329" />
          <stop offset="100%" stopColor="#3B0815" />
        </radialGradient>
        <linearGradient id="darkLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2F4D3A" />
          <stop offset="100%" stopColor="#16291E" />
        </linearGradient>
      </defs>
      {/* Stems & dark green leaves */}
      <path d="M18 158 Q62 110 92 84" stroke="#2D4A36" strokeWidth="2.5" fill="none" />
      <path d="M40 132 Q18 96 48 82 Q68 104 40 132 Z" fill="url(#darkLeaf)" stroke="#D8B87A" strokeWidth="0.6" strokeOpacity="0.45" />
      <path d="M68 118 Q108 134 118 104 Q90 92 68 118 Z" fill="url(#darkLeaf)" stroke="#D8B87A" strokeWidth="0.6" strokeOpacity="0.45" />
      <path d="M84 62 Q108 26 138 38 Q126 68 84 62 Z" fill="url(#darkLeaf)" stroke="#D8B87A" strokeWidth="0.6" strokeOpacity="0.4" />
      {/* Layered wine-red petals */}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path
          key={deg}
          d="M90 76 C70 46 82 22 90 22 C98 22 110 46 90 76 Z"
          fill="url(#winePetal)"
          stroke="#EABAC3"
          strokeOpacity="0.28"
          strokeWidth="0.8"
          transform={`rotate(${deg} 90 76)`}
        />
      ))}
      {[30, 90, 150, 210, 270, 330].map((deg) => (
        <path
          key={deg}
          d="M90 76 C76 52 84 34 90 34 C96 34 104 52 90 76 Z"
          fill="#8E1F3A"
          fillOpacity="0.85"
          stroke="#D8B87A"
          strokeOpacity="0.3"
          strokeWidth="0.6"
          transform={`rotate(${deg} 90 76)`}
        />
      ))}
      {/* Golden stamens */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 90 76)`}>
          <line x1="90" y1="76" x2="90" y2="57" stroke="#D8B87A" strokeWidth="1" />
          <circle cx="90" cy="56" r="2.2" fill="#FFF3D1" />
        </g>
      ))}
      <circle cx="90" cy="76" r="6" fill="#D8B87A" />
      <circle cx="90" cy="76" r="3" fill="#4B1022" />
    </svg>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel || 'Pressed botanical flower'}
        className={`cursor-pointer bg-transparent border-0 p-0 transition-transform duration-300 hover:scale-105 ${className}`}
      >
        {inner}
      </button>
    );
  }
  return <div className={className}>{inner}</div>;
};

// Dusty-rose layered botanical flower (Ch. 01 bottom-right)
export const DustyRoseFlower: React.FC<{
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}> = ({ className = '', onClick, ariaLabel }) => {
  const inner = (
    <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]" aria-hidden="true">
      <defs>
        <radialGradient id="dustyPetal" cx="45%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#F2CBD3" />
          <stop offset="55%" stopColor="#D892A2" />
          <stop offset="100%" stopColor="#8E4A5C" />
        </radialGradient>
      </defs>
      <path d="M156 156 Q116 122 92 92" stroke="#2D4A36" strokeWidth="2.4" fill="none" />
      <path d="M126 128 Q162 110 152 80 Q122 94 126 128 Z" fill="#1F3A2A" stroke="#D8B87A" strokeWidth="0.6" strokeOpacity="0.4" />
      <path d="M98 122 Q68 148 56 122 Q78 102 98 122 Z" fill="#23402F" stroke="#D8B87A" strokeWidth="0.6" strokeOpacity="0.4" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="90"
          cy="60"
          rx="16"
          ry="28"
          fill="url(#dustyPetal)"
          stroke="#FFF5E3"
          strokeWidth="0.7"
          strokeOpacity="0.4"
          transform={`rotate(${deg} 90 88)`}
        />
      ))}
      {[22, 67, 112, 157, 202, 247, 292, 337].map((deg) => (
        <ellipse
          key={deg}
          cx="90"
          cy="70"
          rx="11"
          ry="18"
          fill="#C97C8E"
          stroke="#FFF5E3"
          strokeWidth="0.5"
          strokeOpacity="0.35"
          transform={`rotate(${deg} 90 88)`}
        />
      ))}
      <circle cx="90" cy="88" r="10" fill="#A9586B" />
      <path d="M84 88 Q90 80 96 88 Q90 95 84 88" fill="none" stroke="#F5E9D3" strokeWidth="1.2" />
    </svg>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel || 'Dusty rose botanical keepsake'}
        className={`cursor-pointer bg-transparent border-0 p-0 transition-transform duration-300 hover:scale-105 ${className}`}
      >
        {inner}
      </button>
    );
  }
  return <div className={className}>{inner}</div>;
};

// Illustrated Crescent Moon (Global top-left & night scenes)
export const CrescentMoonSvg: React.FC<{ className?: string; glowing?: boolean }> = ({
  className = 'w-8 h-8',
  glowing = false,
}) => (
  <svg
    viewBox="0 0 64 64"
    className={`${className} ${glowing ? 'drop-shadow-[0_0_16px_rgba(216,184,122,0.85)]' : 'drop-shadow-[0_0_8px_rgba(216,184,122,0.4)]'}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="moonGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF5E3" />
        <stop offset="55%" stopColor="#D8B87A" />
        <stop offset="100%" stopColor="#A98245" />
      </linearGradient>
    </defs>
    <path
      d="M41.5 11.5C29.5 13 20.5 23.2 21.8 35.4C23.1 47.6 34 55.8 46.2 54.4C48.7 54.1 51.1 53.3 53.2 52.1C48.6 56.9 42 59.8 34.7 59.8C20.5 59.8 9 48.3 9 34.1C9 19.9 20.5 8.4 34.7 8.4C37.1 8.4 39.4 8.7 41.5 9.4V11.5Z"
      fill="url(#moonGold)"
    />
    <circle cx="44" cy="22" r="2.2" fill="#FFF5E3" opacity="0.9" />
    <path d="M51 15 L52 18 L55 19 L52 20 L51 23 L50 20 L47 19 L50 18 Z" fill="#D8B87A" />
  </svg>
);

// Vintage Brass Key (Ch. 01)
export const VintageKeySvg: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 48 24" className={className} aria-hidden="true">
    <circle cx="10" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
    <circle cx="10" cy="12" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <line x1="17" y1="12" x2="44" y2="12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="35" y1="12" x2="35" y2="18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="41" y1="12" x2="41" y2="17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

// Hand-drawn Emotion Illustrations (Ch. 03 — zero emojis)
export const EmotionDrawing: React.FC<{ emotion: EmotionId; className?: string }> = ({
  emotion,
  className = 'w-12 h-12',
}) => {
  switch (emotion) {
    case 'happy':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="14" fill="none" stroke="#8C5A2B" strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="8"
              x2="32"
              y2="14"
              stroke="#B5853E"
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <path d="M26 33 Q32 39 38 33" fill="none" stroke="#684737" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'excited':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 10 L36 26 L52 30 L36 34 L32 50 L28 34 L12 30 L28 26 Z" fill="#D8B87A" fillOpacity="0.35" stroke="#8C5A2B" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M50 14 L52 19 L57 21 L52 23 L50 28 L48 23 L43 21 L48 19 Z" fill="#B5853E" />
          <circle cx="16" cy="48" r="2.5" fill="#77182D" />
        </svg>
      );
    case 'tired':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 32 H44 V42 C44 48 38 52 30 52 C22 52 16 48 16 42 Z" fill="none" stroke="#684737" strokeWidth="2" />
          <path d="M44 35 H49 C52 35 53 38 52 41 C51 44 48 45 44 44" fill="none" stroke="#684737" strokeWidth="2" />
          <path d="M24 25 Q22 20 25 16" fill="none" stroke="#A67B5B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M32 25 Q30 19 33 14" fill="none" stroke="#A67B5B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M40 25 Q38 20 41 16" fill="none" stroke="#A67B5B" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'overthinking':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 42 C12 42 10 34 16 31 C16 23 25 18 33 21 C39 17 49 21 49 29 C55 31 54 42 47 42 Z" fill="none" stroke="#684737" strokeWidth="2" />
          <path d="M26 32 C28 28 34 28 36 32 C38 35 34 38 31 36" fill="none" stroke="#77182D" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="24" cy="49" r="2" fill="#8C5A2B" />
          <circle cx="32" cy="52" r="2.5" fill="#8C5A2B" />
          <circle cx="40" cy="49" r="2" fill="#8C5A2B" />
        </svg>
      );
    case 'hug':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 45 C22 38 18 31 20 25 C22 20 28 20 32 25 C36 20 42 20 44 25 C46 31 42 38 32 45 Z" fill="#D892A2" fillOpacity="0.45" stroke="#77182D" strokeWidth="1.8" />
          <path d="M10 36 Q16 26 24 31" fill="none" stroke="#684737" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M54 36 Q48 26 40 31" fill="none" stroke="#684737" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
};

// Generates crisp vintage illustrated memory artwork data URLs (also usable directly inside Canvas for the 3x3 puzzle & keepsake download!)
export function getArtworkDataUrl(preset: string, title = '', date = ''): string {
  const palettes: Record<
    string,
    { bg1: string; bg2: string; accent: string; ink: string; scene: string }
  > = {
    winter_window: {
      bg1: '#232844',
      bg2: '#5B4E68',
      accent: '#F5E9D3',
      ink: '#D8B87A',
      scene: `<rect x="65" y="42" width="170" height="190" rx="85" fill="#181D36" stroke="#D8B87A" stroke-width="3"/>
              <line x1="150" y1="42" x2="150" y2="232" stroke="#D8B87A" stroke-width="2" opacity="0.6"/>
              <line x1="65" y1="145" x2="235" y2="145" stroke="#D8B87A" stroke-width="2" opacity="0.6"/>
              <circle cx="190" cy="95" r="18" fill="#FFF5E3" opacity="0.9"/>
              <circle cx="110" cy="90" r="2.2" fill="#FFF5E3"/><circle cx="132" cy="72" r="1.8" fill="#FFF5E3"/><circle cx="122" cy="120" r="2" fill="#FFF5E3"/>
              <path d="M95 232 Q150 205 205 232" fill="#3B252E"/>`,
    },
    rose_letter: {
      bg1: '#4B1022',
      bg2: '#77182D',
      accent: '#EABAC3',
      ink: '#F5E9D3',
      scene: `<rect x="52" y="74" width="196" height="132" rx="4" fill="#F5E9D3" stroke="#D8B87A" stroke-width="2"/>
              <path d="M52 74 L150 146 L248 74" fill="none" stroke="#B68D4C" stroke-width="2"/>
              <circle cx="150" cy="146" r="18" fill="#77182D" stroke="#D8B87A" stroke-width="1.5"/>
              <path d="M150 153 C144 148 142 143 145 140 C147 138 150 141 150 142 C150 141 153 138 155 140 C158 143 156 148 150 153 Z" fill="#F5E9D3"/>`,
    },
    spring_botanical: {
      bg1: '#354239',
      bg2: '#637364',
      accent: '#F5E9D3',
      ink: '#EABAC3',
      scene: `<path d="M150 250 Q145 170 155 85" stroke="#D8B87A" stroke-width="2.5" fill="none"/>
              <ellipse cx="124" cy="168" rx="28" ry="12" transform="rotate(-28 124 168)" fill="#EABAC3" opacity="0.85"/>
              <ellipse cx="176" cy="148" rx="28" ry="12" transform="rotate(25 176 148)" fill="#D892A2" opacity="0.85"/>
              <circle cx="154" cy="84" r="24" fill="#F5E9D3" opacity="0.92"/>
              <circle cx="154" cy="84" r="10" fill="#D8B87A"/>`,
    },
    golden_hour: {
      bg1: '#7B3F3B',
      bg2: '#D89968',
      accent: '#FFF5E3',
      ink: '#F5E9D3',
      scene: `<circle cx="150" cy="148" r="56" fill="#FFF3D1" opacity="0.82"/>
              <path d="M0 198 Q85 162 158 186 Q230 210 300 176 L300 280 L0 280 Z" fill="#4B2028"/>
              <path d="M0 222 Q110 195 210 216 Q260 225 300 210 L300 280 L0 280 Z" fill="#310B18"/>`,
    },
    vintage_postcard: {
      bg1: '#5E463B',
      bg2: '#9E7B62',
      accent: '#F5E9D3',
      ink: '#FFF5E3',
      scene: `<rect x="44" y="64" width="212" height="148" fill="#F5E9D3" stroke="#684737" stroke-width="2"/>
              <rect x="200" y="78" width="38" height="44" fill="#D892A2" stroke="#77182D" stroke-dasharray="3 2" stroke-width="1.5"/>
              <line x1="62" y1="115" x2="178" y2="115" stroke="#684737" stroke-width="1.5" opacity="0.45"/>
              <line x1="62" y1="142" x2="178" y2="142" stroke="#684737" stroke-width="1.5" opacity="0.45"/>
              <line x1="62" y1="169" x2="146" y2="169" stroke="#684737" stroke-width="1.5" opacity="0.45"/>
              <circle cx="176" cy="96" r="18" fill="none" stroke="#77182D" stroke-width="1.2" opacity="0.5"/>`,
    },
    summer_dusk: {
      bg1: '#2A2349',
      bg2: '#B56D7D',
      accent: '#F5D69E',
      ink: '#FFF5E3',
      scene: `<circle cx="150" cy="160" r="42" fill="#F5D69E" opacity="0.88"/>
              <rect x="0" y="185" width="300" height="95" fill="#181934"/>
              <ellipse cx="150" cy="204" rx="52" ry="6" fill="#F5D69E" opacity="0.45"/>
              <ellipse cx="150" cy="222" rx="34" ry="4" fill="#EABAC3" opacity="0.35"/>`,
    },
    rainy_window: {
      bg1: '#19223B',
      bg2: '#3B486B',
      accent: '#B8A8D5',
      ink: '#FFF5E3',
      scene: `<circle cx="95" cy="110" r="24" fill="#D8B87A" opacity="0.35"/>
              <circle cx="195" cy="145" r="32" fill="#EABAC3" opacity="0.28"/>
              <circle cx="145" cy="85" r="18" fill="#FFF5E3" opacity="0.25"/>
              <path d="M80 40 L72 95 M130 30 L122 110 M190 50 L182 135 M235 42 L227 120 M105 150 L98 220 M170 160 L162 240" stroke="#FFF5E3" stroke-width="1.6" stroke-linecap="round" opacity="0.5"/>`,
    },
    candid_film: {
      bg1: '#4D1A2B',
      bg2: '#9E4B5E',
      accent: '#F5E9D3',
      ink: '#FFF5E3',
      scene: `<rect x="28" y="34" width="244" height="206" fill="none" stroke="#F5E9D3" stroke-width="2" opacity="0.6"/>
              <circle cx="150" cy="136" r="52" fill="none" stroke="#D8B87A" stroke-width="2"/>
              <circle cx="150" cy="136" r="34" fill="#F5E9D3" opacity="0.18"/>
              <path d="M150 112 L156 128 L174 134 L156 140 L150 156 L144 140 L126 134 L144 128 Z" fill="#FFF5E3"/>`,
    },
    autumn_desk: {
      bg1: '#47251C',
      bg2: '#8B4D32',
      accent: '#D8B87A',
      ink: '#F5E9D3',
      scene: `<rect x="64" y="132" width="172" height="92" rx="6" fill="#F5E9D3"/>
              <line x1="150" y1="132" x2="150" y2="224" stroke="#684737" stroke-width="2"/>
              <ellipse cx="105" cy="94" rx="22" ry="11" transform="rotate(-35 105 94)" fill="#D87D4A"/>
              <ellipse cx="194" cy="96" rx="20" ry="10" transform="rotate(30 194 96)" fill="#C95838"/>`,
    },
    festive_lights: {
      bg1: '#1E152E',
      bg2: '#4B1F3A',
      accent: '#F5D69E',
      ink: '#FFF5E3',
      scene: `<path d="M0 78 Q150 135 300 72" fill="none" stroke="#D8B87A" stroke-width="1.6"/>
              <path d="M0 150 Q150 205 300 144" fill="none" stroke="#D8B87A" stroke-width="1.4"/>
              <circle cx="58" cy="96" r="10" fill="#FFF3D1" opacity="0.9"/><circle cx="118" cy="112" r="12" fill="#D8B87A" opacity="0.88"/>
              <circle cx="182" cy="111" r="10" fill="#EABAC3" opacity="0.9"/><circle cx="242" cy="92" r="11" fill="#FFF3D1" opacity="0.88"/>
              <circle cx="88" cy="175" r="9" fill="#D8B87A" opacity="0.85"/><circle cx="150" cy="184" r="13" fill="#FFF3D1" opacity="0.92"/><circle cx="215" cy="173" r="9" fill="#EABAC3" opacity="0.85"/>`,
    },
    wax_letter: {
      bg1: '#310B18',
      bg2: '#683040',
      accent: '#F5E9D3',
      ink: '#D8B87A',
      scene: `<rect x="64" y="46" width="172" height="190" fill="#F5E9D3" stroke="#D8B87A" stroke-width="2"/>
              <line x1="88" y1="84" x2="212" y2="84" stroke="#684737" stroke-width="1.4" opacity="0.45"/>
              <line x1="88" y1="110" x2="212" y2="110" stroke="#684737" stroke-width="1.4" opacity="0.45"/>
              <line x1="88" y1="136" x2="188" y2="136" stroke="#684737" stroke-width="1.4" opacity="0.45"/>
              <circle cx="192" cy="196" r="18" fill="#77182D" stroke="#D8B87A" stroke-width="1.5"/>`,
    },
    starry_moon: {
      bg1: '#0E132B',
      bg2: '#272952',
      accent: '#D8B87A',
      ink: '#FFF5E3',
      scene: `<circle cx="150" cy="112" r="46" fill="#FFF5E3" opacity="0.92"/>
              <circle cx="168" cy="100" r="40" fill="#181C3B"/>
              <circle cx="72" cy="68" r="2.5" fill="#D8B87A"/><circle cx="228" cy="76" r="2.8" fill="#FFF5E3"/><circle cx="96" cy="176" r="2.2" fill="#EABAC3"/><circle cx="212" cy="166" r="2.5" fill="#D8B87A"/>
              <path d="M0 226 Q90 190 165 212 Q235 232 300 200 L300 280 L0 280 Z" fill="#0A0D1F"/>`,
    },
    teacups: {
      bg1: '#49252E',
      bg2: '#7D4B52',
      accent: '#F5E9D3',
      ink: '#FFF5E3',
      scene: `<path d="M68 158 H130 V188 C130 202 118 210 99 210 C80 210 68 202 68 188 Z" fill="#F5E9D3"/>
              <path d="M170 158 H232 V188 C232 202 220 210 201 210 C182 210 170 202 170 188 Z" fill="#EABAC3"/>
              <path d="M92 142 Q88 122 98 108 M200 142 Q196 122 206 108" stroke="#FFF5E3" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    },
    constellation_hill: {
      bg1: '#11152C',
      bg2: '#332C5C',
      accent: '#D8B87A',
      ink: '#FFF5E3',
      scene: `<polyline points="55,112 108,76 164,104 218,68 250,118" fill="none" stroke="#D8B87A" stroke-width="1.4" stroke-dasharray="4 3"/>
              <circle cx="55" cy="112" r="4" fill="#FFF5E3"/><circle cx="108" cy="76" r="4.5" fill="#D8B87A"/><circle cx="164" cy="104" r="4" fill="#FFF5E3"/><circle cx="218" cy="68" r="5" fill="#D8B87A"/><circle cx="250" cy="118" r="4" fill="#FFF5E3"/>
              <path d="M0 220 Q150 170 300 224 L300 280 L0 280 Z" fill="#0B0E20"/>`,
    },
    vinyl_evening: {
      bg1: '#2E111D',
      bg2: '#5B2034',
      accent: '#D8B87A',
      ink: '#F5E9D3',
      scene: `<circle cx="150" cy="140" r="76" fill="#181216" stroke="#D8B87A" stroke-width="2"/>
              <circle cx="150" cy="140" r="56" fill="none" stroke="#D8B87A" stroke-opacity="0.25"/>
              <circle cx="150" cy="140" r="40" fill="none" stroke="#D8B87A" stroke-opacity="0.25"/>
              <circle cx="150" cy="140" r="24" fill="#77182D" stroke="#F5E9D3" stroke-width="1.5"/>
              <circle cx="150" cy="140" r="5" fill="#F5E9D3"/>`,
    },
    bookshop: {
      bg1: '#3A231E',
      bg2: '#684737',
      accent: '#F5E9D3',
      ink: '#D8B87A',
      scene: `<rect x="52" y="88" width="28" height="128" fill="#77182D" stroke="#D8B87A"/><rect x="84" y="72" width="32" height="144" fill="#2A344B" stroke="#D8B87A"/>
              <rect x="120" y="96" width="26" height="120" fill="#4E5B45" stroke="#D8B87A"/><rect x="150" y="78" width="34" height="138" fill="#8D5844" stroke="#D8B87A"/>
              <rect x="190" y="90" width="30" height="126" transform="rotate(-8 205 150)" fill="#4B1022" stroke="#D8B87A"/>
              <line x1="36" y1="218" x2="264" y2="218" stroke="#D8B87A" stroke-width="4"/>`,
    },
    paper_boat: {
      bg1: '#21304C',
      bg2: '#556B8A',
      accent: '#F5E9D3',
      ink: '#FFF5E3',
      scene: `<polygon points="82,168 218,168 190,196 110,196" fill="#F5E9D3"/>
              <polygon points="150,104 114,168 186,168" fill="#FFF9F3"/>
              <path d="M24 214 Q90 198 150 214 Q210 230 276 214" fill="none" stroke="#EABAC3" stroke-width="2" opacity="0.65"/>`,
    },
    candle_desk: {
      bg1: '#260C16',
      bg2: '#4B1022',
      accent: '#F5D69E',
      ink: '#FFF5E3',
      scene: `<circle cx="150" cy="108" r="56" fill="#D8B87A" opacity="0.18"/>
              <path d="M150 74 C160 94 162 108 150 118 C138 108 140 94 150 74 Z" fill="#FFF3D1"/>
              <rect x="132" y="122" width="36" height="98" rx="4" fill="#F5E9D3"/>
              <ellipse cx="150" cy="222" rx="48" ry="10" fill="#D8B87A" opacity="0.6"/>`,
    },
    dawn_horizon: {
      bg1: '#2B2142',
      bg2: '#D88D7F',
      accent: '#FFF3D1',
      ink: '#FFF5E3',
      scene: `<circle cx="150" cy="176" r="52" fill="#FFF3D1" opacity="0.9"/>
              <path d="M0 192 Q90 174 168 190 Q240 202 300 184 L300 280 L0 280 Z" fill="#3B1D34"/>`,
    },
    lake_lantern: {
      bg1: '#0E1329',
      bg2: '#23274D',
      accent: '#F5D69E',
      ink: '#FFF5E3',
      scene: `<circle cx="150" cy="116" r="46" fill="#D8B87A" opacity="0.22"/>
              <rect x="128" y="88" width="44" height="58" rx="14" fill="#F5D69E" stroke="#FFF9F3" stroke-width="1.5"/>
              <rect x="0" y="196" width="300" height="84" fill="#090C1D"/>
              <ellipse cx="150" cy="222" rx="34" ry="7" fill="#D8B87A" opacity="0.48"/>`,
    },
  };

  const p = palettes[preset] || palettes.starry_moon;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270" width="720" height="540">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${p.bg1}"/>
        <stop offset="100%" stop-color="${p.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="360" height="270" fill="url(#g)"/>
    <g transform="translate(30, -4)">
      ${p.scene}
    </g>
    <rect x="12" y="12" width="336" height="246" fill="none" stroke="${p.accent}" stroke-opacity="0.3" stroke-width="1"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Reusable resilient photo display (shows uploaded personal photo if configured, otherwise crisp illustrated vintage memory plate)
export const MemoryPhotoFrame: React.FC<{
  photo: MemoryPhoto;
  mediaMap?: Record<string, string>;
  className?: string;
  imgClassName?: string;
}> = ({ photo, mediaMap, className = '', imgClassName = 'w-full h-full object-cover' }) => {
  const uploadedSrc =
    (photo.imageUrl && mediaMap?.[photo.imageUrl]) ||
    (photo.imageUrl &&
    (photo.imageUrl.startsWith('data:') ||
      photo.imageUrl.startsWith('blob:') ||
      photo.imageUrl.startsWith('/') ||
      photo.imageUrl.startsWith('https://') ||
      photo.imageUrl.startsWith('http://'))
      ? photo.imageUrl
      : undefined);

  const fallbackArt = React.useMemo(
    () => getArtworkDataUrl(photo.artPreset, photo.title, photo.date),
    [photo.artPreset, photo.title, photo.date]
  );

  return (
    <div className={`relative overflow-hidden bg-[#220a14] ${className}`}>
      <img
        src={uploadedSrc || fallbackArt}
        alt={`${photo.title} — ${photo.date}`}
        referrerPolicy="no-referrer"
        style={{ objectPosition: photo.objectPosition || 'center center' }}
        className={imgClassName}
      />
    </div>
  );
};
