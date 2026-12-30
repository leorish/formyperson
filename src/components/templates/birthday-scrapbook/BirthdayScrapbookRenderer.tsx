import { ChevronLeft, ChevronRight, Music, VolumeX } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GiftContent, GiftTheme } from '../../../shared/templateRegistry';
import './birthdayScrapbook.css';
import { AmbientPetals } from './components/AmbientPetals';
import { BirthdayCakeModal } from './components/BirthdayCakeModal';
import { LetterModal } from './components/LetterModal';
import { PhotoLightbox } from './components/PhotoLightbox';
import { Section01Cover } from './components/sections/Section01Cover';
import { Section02Buttons } from './components/sections/Section02Buttons';
import { Section03Calendar } from './components/sections/Section03Calendar';
import { Section04Memories } from './components/sections/Section04Memories';
import { Section05ThingsILove } from './components/sections/Section05ThingsILove';
import { Section06FavouritePerson } from './components/sections/Section06FavouritePerson';
import { Section07Letter } from './components/sections/Section07Letter';
import { Section08Celebration } from './components/sections/Section08Celebration';
import {
  DEFAULT_BIRTHDAY_CONFIG,
  ROSE_GIFTBOX_ASSET,
  type ScrapbookPhoto,
} from './config/birthdayConfig';
import { musicBox } from './utils/musicBox';

const SLIDE_IDS = [
  'cover',
  'wishes',
  'calendar',
  'memories',
  'reasons',
  'favourite',
  'letter',
  'celebration',
] as const;

const SLIDE_SHORT_LABELS = [
  '01 Cover',
  '02 Wish',
  '03 Calendar',
  '04 Memories',
  '05 Reasons',
  '06 Favourite',
  '07 Letter',
  '08 Finale',
];

const TOTAL_SLIDES = SLIDE_IDS.length;

const SECTION_ID_TO_SLIDE: Record<string, number> = SLIDE_IDS.reduce(
  (acc, id, idx) => {
    acc[id] = idx;
    return acc;
  },
  {} as Record<string, number>,
);

function appendAccessToken(url: string, token?: string): string {
  if (!token || !url.startsWith('/api/media/')) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}access=${encodeURIComponent(token)}`;
}

interface BirthdayScrapbookRendererProps {
  content: GiftContent;
  theme: GiftTheme;
  mode?: 'live-demo' | 'editor' | 'preview' | 'published';
  mediaAccessToken?: string;
  activeSectionId?: string;
  onSelectSection?: (sectionId: string) => void;
  showAttribution?: boolean;
}

export function BirthdayScrapbookRenderer({
  content,
  mode = 'preview',
  mediaAccessToken,
  activeSectionId,
  onSelectSection,
  showAttribution = false,
}: BirthdayScrapbookRendererProps) {
  const [currentSlide, setCurrentSlide] = useState(() => {
    if (activeSectionId && typeof SECTION_ID_TO_SLIDE[activeSectionId] === 'number') {
      return SECTION_ID_TO_SLIDE[activeSectionId];
    }
    return 0;
  });
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [slideVisitKey, setSlideVisitKey] = useState(0);
  const [musicOn, setMusicOn] = useState(false);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [isCakeOpen, setIsCakeOpen] = useState(false);
  const [wishMade, setWishMade] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const isEmbedded = mode === 'editor' || mode === 'preview';

  // Jump to slide whenever the Studio sidebar selects a different section
  useEffect(() => {
    if (!activeSectionId) return;
    const mapped = SECTION_ID_TO_SLIDE[activeSectionId];
    if (typeof mapped === 'number' && mapped !== currentSlide) {
      setDirection(mapped > currentSlide ? 'next' : 'prev');
      setCurrentSlide(mapped);
      setSlideVisitKey((k) => k + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSectionId]);

  useEffect(() => {
    return () => musicBox.stop();
  }, []);

  const photos = useMemo<
    [ScrapbookPhoto, ScrapbookPhoto, ScrapbookPhoto, ScrapbookPhoto, ScrapbookPhoto]
  >(() => {
    const defaults = DEFAULT_BIRTHDAY_CONFIG.photos;
    const incoming = content.photos ?? [];
    const build = (idx: number): ScrapbookPhoto => {
      const p = incoming[idx];
      if (!p || !p.url) return defaults[idx];
      return {
        src: appendAccessToken(p.url, mediaAccessToken),
        objectPosition: defaults[idx].objectPosition,
        alt: p.caption || defaults[idx].alt,
        caption: p.caption || defaults[idx].caption,
      };
    };
    return [build(0), build(1), build(2), build(3), build(4)];
  }, [content.photos, mediaAccessToken]);

  // Slide 04 memory pool: slots 0, 1, 2 + any extra photos starting at index 6 (up to 12 total)
  const memoryPhotos = useMemo<ScrapbookPhoto[]>(() => {
    const defaults = DEFAULT_BIRTHDAY_CONFIG.photos;
    const incoming = content.photos ?? [];
    const base = [0, 1, 2].map((idx) => {
      const p = incoming[idx];
      if (!p || !p.url) return defaults[idx];
      return {
        src: appendAccessToken(p.url, mediaAccessToken),
        objectPosition: defaults[idx].objectPosition,
        alt: p.caption || defaults[idx].alt,
        caption: p.caption || defaults[idx].caption,
        backNote: p.backNote,
      };
    });
    const extras = incoming
      .slice(6, 15)
      .filter((p) => p && p.url)
      .map((p, i) => ({
        src: appendAccessToken(p.url, mediaAccessToken),
        objectPosition: 'center 25%',
        alt: p.caption || `Memory ${i + 4}`,
        caption: p.caption || `Memory ${i + 4}`,
        backNote: p.backNote,
      }));
    return [...base, ...extras].slice(0, 12);
  }, [content.photos, mediaAccessToken]);

  const shuffleEnabled = Boolean(content.addons?.shuffleEnabled);
  const polaroidDownloadEnabled = Boolean(content.addons?.polaroidDownloadEnabled);
  const boardStyle = content.polaroidBoardStyle || 'burgundy-check';

  const scenePhoto = useMemo(() => {
    const slot = content.photos?.[5];
    if (!slot || !slot.url) return ROSE_GIFTBOX_ASSET;
    return appendAccessToken(slot.url, mediaAccessToken);
  }, [content.photos, mediaAccessToken]);

  const recipientName = content.recipientName || DEFAULT_BIRTHDAY_CONFIG.recipientName;
  const senderName = content.senderName || DEFAULT_BIRTHDAY_CONFIG.senderName;
  const birthdayDate = content.importantDate || DEFAULT_BIRTHDAY_CONFIG.previewDate;

  const appreciationLines = useMemo(() => {
    if (content.wishes && content.wishes.length > 0) return content.wishes;
    return DEFAULT_BIRTHDAY_CONFIG.messages.appreciation;
  }, [content.wishes]);

  const toggleMusic = () => {
    if (musicOn) {
      musicBox.stop();
      setMusicOn(false);
    } else {
      musicBox.start();
      setMusicOn(true);
    }
  };

  const isOverlayOpen = lightboxIndex !== null || isLetterOpen || isCakeOpen;

  const goToSlide = useCallback(
    (index: number, forcedDir?: 'next' | 'prev') => {
      const clamped = ((index % TOTAL_SLIDES) + TOTAL_SLIDES) % TOTAL_SLIDES;
      setDirection(forcedDir ?? (clamped >= currentSlide ? 'next' : 'prev'));
      setCurrentSlide(clamped);
      setSlideVisitKey((k) => k + 1);
      onSelectSection?.(SLIDE_IDS[clamped]);
      musicBox.playSparkleChime();
    },
    [currentSlide, onSelectSection],
  );

  const nextSlide = useCallback(() => goToSlide(currentSlide + 1, 'next'), [currentSlide, goToSlide]);
  const prevSlide = useCallback(() => goToSlide(currentSlide - 1, 'prev'), [currentSlide, goToSlide]);
  const handleReplay = useCallback(() => goToSlide(0, 'prev'), [goToSlide]);

  const handleSaveKeepsake = useCallback(() => {
    const text = [
      `HAPPY BIRTHDAY, ${recipientName.toUpperCase()}`,
      `Date: ${birthdayDate}`,
      '',
      '— BIRTHDAY WISH —',
      content.letterBody || DEFAULT_BIRTHDAY_CONFIG.messages.birthdayWish,
      '',
      '— THINGS I LOVE ABOUT YOU —',
      ...appreciationLines.map((line) => `• ${line}`),
      '',
      '— A LETTER FOR YOU —',
      content.finalLetter || DEFAULT_BIRTHDAY_CONFIG.messages.personalLetter,
      '',
      content.finalHeadline || DEFAULT_BIRTHDAY_CONFIG.messages.finalWish,
      `— ${senderName}`,
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `happy-birthday-${recipientName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'keepsake'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [recipientName, birthdayDate, content, appreciationLines, senderName]);

  useEffect(() => {
    if (isEmbedded) return;
    const onKey = (e: KeyboardEvent) => {
      if (isOverlayOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isEmbedded, isOverlayOpen, nextSlide, prevSlide]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  if (mode === 'live-demo') {
    return (
      <div className="bsb-scope relative overflow-hidden rounded-2xl border border-[#E4B3C3] bg-[#F2B8C8] p-6 text-center shadow-sm">
        <p className="font-caveat text-2xl font-bold text-[#B51E56]">for {recipientName}</p>
        <h3 className="mt-1 font-playfair text-3xl font-bold italic text-[#8E3657]">
          {content.headline || 'A Birthday Scrapbook'}
        </h3>
        <img
          src={photos[0].src}
          alt={photos[0].alt}
          className="mx-auto mt-4 aspect-[4/3] max-w-[220px] rounded-sm border-4 border-[#FFFAF9] object-cover shadow-md -rotate-2"
        />
        <p className="mx-auto mt-4 max-w-sm font-cormorant text-base leading-relaxed text-[#8E3657]">
          {content.letterBody || DEFAULT_BIRTHDAY_CONFIG.messages.birthdayWish}
        </p>
        <p className="mt-3 font-caveat text-xl text-[#B51E56]">— {senderName}</p>
      </div>
    );
  }

  const progressPct = ((currentSlide + 1) / TOTAL_SLIDES) * 100;

  const renderActiveSlide = () => {
    switch (currentSlide) {
      case 0:
        return (
          <Section01Cover
            recipientName={recipientName}
            replayKey={slideVisitKey}
            onStart={nextSlide}
          />
        );
      case 1:
        return (
          <Section02Buttons
            message={content.letterBody || DEFAULT_BIRTHDAY_CONFIG.messages.birthdayWish}
            onPrev={prevSlide}
            onNext={nextSlide}
          />
        );
      case 2:
        return (
          <Section03Calendar
            message={content.subtitle || DEFAULT_BIRTHDAY_CONFIG.messages.specialDate}
            birthday={birthdayDate}
            previewDate={DEFAULT_BIRTHDAY_CONFIG.previewDate}
            wishMade={wishMade}
            onOpenCake={() => {
              setIsCakeOpen(true);
              musicBox.playPop(1);
            }}
            onPrev={prevSlide}
            onNext={nextSlide}
          />
        );
      case 3:
        return (
          <Section04Memories
            photos={memoryPhotos}
            recipientName={recipientName}
            boardStyle={boardStyle}
            shuffleEnabled={shuffleEnabled}
            polaroidDownloadEnabled={polaroidDownloadEnabled}
            onOpenLightbox={(idx) => {
              setLightboxIndex(idx);
              musicBox.playPop(idx);
            }}
            onPrev={prevSlide}
            onNext={nextSlide}
          />
        );
      case 4:
        return (
          <Section05ThingsILove
            photo={photos[3]}
            appreciationLines={appreciationLines}
            onPrev={prevSlide}
            onNext={nextSlide}
          />
        );
      case 5:
        return (
          <Section06FavouritePerson
            message={content.cakeWishMessage || DEFAULT_BIRTHDAY_CONFIG.messages.favouritePerson}
            scenePhoto={scenePhoto}
            onPrev={prevSlide}
            onNext={nextSlide}
          />
        );
      case 6:
        return (
          <Section07Letter
            photo={photos[4]}
            letterText={content.finalLetter || DEFAULT_BIRTHDAY_CONFIG.messages.personalLetter}
            senderName={senderName}
            isLetterOpen={isLetterOpen}
            onOpenLetter={() => {
              setIsLetterOpen(true);
              musicBox.playPop(3);
            }}
            onPrev={prevSlide}
            onNext={nextSlide}
          />
        );
      case 7:
      default:
        return (
          <Section08Celebration
            recipientName={recipientName}
            finalWish={content.finalHeadline || DEFAULT_BIRTHDAY_CONFIG.messages.finalWish}
            senderName={senderName}
            replayKey={slideVisitKey}
            onPrev={prevSlide}
            onReplay={handleReplay}
            onSaveKeepsake={handleSaveKeepsake}
          />
        );
    }
  };

  return (
    <div
      className={`bsb-scope relative w-full overflow-x-hidden selection:bg-[#F5CAD5] selection:text-[#8E3657] ${
        isEmbedded ? 'bsb-embedded' : 'min-h-[100dvh]'
      }`}
    >
      {/* Top rose story progress hairline */}
      <div
        aria-hidden="true"
        className={`${isEmbedded ? 'relative' : 'fixed top-0'} inset-x-0 z-30 h-[3px] bg-[#E8C5D0]/40 pointer-events-none`}
      >
        <div
          className="h-full bg-[#C85A7C] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Embedded clean single-line slide switcher bar (zero overlap with slide artwork!) */}
      {isEmbedded ? (
        <div className="flex items-center justify-between gap-2 border-b border-[#EED3DC] bg-[#FFFAF9] px-3 py-2">
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto hide-scrollbar">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4B3C3] bg-white text-[#8E3657] hover:bg-[#FCE8ED]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {SLIDE_SHORT_LABELS.map((label, idx) => (
              <button
                key={label}
                type="button"
                title={label}
                aria-label={`Slide ${label}`}
                onClick={() => goToSlide(idx)}
                className={`h-8 shrink-0 rounded-full px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                  idx === currentSlide
                    ? 'bg-[#C85A7C] text-white'
                    : 'bg-[#FCE8ED]/70 text-[#8E3657] hover:bg-[#F5CAD5]'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </button>
            ))}
            <span className="ml-1.5 hidden truncate font-sans text-xs font-medium text-[#8E3657] sm:inline">
              {SLIDE_SHORT_LABELS[currentSlide].slice(3)}
            </span>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="ml-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E4B3C3] bg-white text-[#8E3657] hover:bg-[#FCE8ED]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {content.musicEnabled !== false && (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicOn ? 'Mute birthday music box' : 'Play birthday music box'}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[#E4B3C3] bg-white px-3 text-[11px] font-medium text-[#8E3657] hover:bg-[#FCE8ED] whitespace-nowrap"
            >
              {musicOn ? <Music className="h-3.5 w-3.5 text-[#B51E56]" /> : <VolumeX className="h-3.5 w-3.5 text-[#A76980]" />}
              <span>{musicOn ? 'On' : 'Sound'}</span>
            </button>
          )}
        </div>
      ) : (
        /* Full-screen published / demo floating counter & sound pill */
        <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
          <span className="font-cormorant italic font-semibold text-sm text-[#8E3657] bg-[#FFFAF9]/90 border border-[#E4B3C3] px-2.5 py-1.5 rounded-[2px] tabular-nums backdrop-blur-[2px] select-none">
            {String(currentSlide + 1).padStart(2, '0')} / {String(TOTAL_SLIDES).padStart(2, '0')}
          </span>
          {content.musicEnabled !== false && (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicOn ? 'Mute birthday music box' : 'Play birthday music box'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFFAF9]/92 hover:bg-[#FCE8ED] text-[#8E3657] border border-[#E4B3C3] rounded-[2px] cursor-pointer transition-all duration-200 whitespace-nowrap"
              style={{ boxShadow: '0 4px 12px rgba(84, 24, 46, 0.14)' }}
            >
              {musicOn ? (
                <>
                  <Music className="w-3.5 h-3.5 text-[#B51E56]" />
                  <span className="font-caveat font-bold text-[16px] leading-none hidden sm:inline">
                    Sound On
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#A76980]" />
                  <span className="font-caveat font-bold text-[16px] leading-none hidden sm:inline">
                    Sound
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      )}

      {!isEmbedded && <AmbientPetals />}

      <div
        className="relative z-10 w-full"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          key={`${currentSlide}-${slideVisitKey}`}
          className={`w-full ${direction === 'next' ? 'slide-stage-next' : 'slide-stage-prev'}`}
        >
          {renderActiveSlide()}
        </div>
      </div>

      {showAttribution && (
        <div className="bg-[#FCE8ED] py-2 text-center font-sans text-[11px] text-[#8E3657]/75">
          Made with love on ForMyPerson
        </div>
      )}

      <PhotoLightbox
        photos={memoryPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />

      <LetterModal
        isOpen={isLetterOpen}
        recipientName={recipientName}
        senderName={senderName}
        letterText={content.finalLetter || DEFAULT_BIRTHDAY_CONFIG.messages.personalLetter}
        onClose={() => setIsLetterOpen(false)}
      />

      <BirthdayCakeModal
        isOpen={isCakeOpen}
        recipientName={recipientName}
        onClose={() => setIsCakeOpen(false)}
        onWishComplete={() => setWishMade(true)}
      />
    </div>
  );
}
