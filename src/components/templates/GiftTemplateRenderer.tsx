import confetti from 'canvas-confetti';
import { Heart, Music, Pause, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { ambientPlayer } from '../../lib/soundEngine';
import { BirthdayScrapbookRenderer } from './birthday-scrapbook/BirthdayScrapbookRenderer';
import { DaysAndYou365Renderer } from './days-and-you-365/DaysAndYou365Renderer';
import {
  GiftContent,
  GiftTheme,
  LICENSED_TRACKS,
  PhotoSlot,
  RendererKey,
} from '../../shared/templateRegistry';

interface GiftTemplateRendererProps {
  rendererKey: RendererKey;
  content: GiftContent;
  theme: GiftTheme;
  mode?: 'live-demo' | 'editor' | 'preview' | 'published';
  mediaAccessToken?: string;
  activeSectionId?: string;
  onSelectSection?: (sectionId: string) => void;
  onSelectPhoto?: (photoId: string) => void;
  showAttribution?: boolean;
}

function getFilterClass(filter?: PhotoSlot['filter']): string {
  switch (filter) {
    case 'warm':
      return 'sepia-[.18] saturate-[1.08] contrast-[1.02]';
    case 'vintage':
      return 'sepia-[.32] contrast-[.95] brightness-[1.03]';
    case 'bw':
      return 'grayscale contrast-[1.1]';
    default:
      return '';
  }
}

function buildCalendarGrid(dateStr: string) {
  const parsed = new Date(`${dateStr}T00:00:00`);
  const safeDate = Number.isNaN(parsed.getTime()) ? new Date('2026-10-14T00:00:00') : parsed;
  const year = safeDate.getFullYear();
  const month = safeDate.getMonth();
  const targetDay = safeDate.getDate();
  const monthName = safeDate.toLocaleDateString('en-US', { month: 'long' });
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return { year, monthName, targetDay, cells };
}

function computeDaysSince(dateStr: string): number {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 365;
  const diff = Math.abs(Date.now() - parsed.getTime());
  return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function appendAccessToken(url: string, token?: string): string {
  if (!token || !url.startsWith('/api/media/')) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}access=${encodeURIComponent(token)}`;
}

export function GiftTemplateRenderer({
  rendererKey,
  content,
  theme,
  mode = 'preview',
  mediaAccessToken,
  activeSectionId,
  onSelectSection,
  onSelectPhoto,
  showAttribution = false,
}: GiftTemplateRendererProps) {
  const [ticketStamped, setTicketStamped] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(mode === 'editor');
  const [secretOpen, setSecretOpen] = useState(false);
  const [bloomed, setBloomed] = useState(false);
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [activeCaptionId, setActiveCaptionId] = useState<string | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const hidden = new Set(content.hiddenSections ?? []);
  const accent = theme.accentColor || '#B64B5C';
  const paper = theme.paperColor || '#F8F5EE';
  const ink = theme.inkColor || '#25231F';
  const headingClass =
    theme.headingFont === 'hand' ? 'font-[family-name:var(--font-hand)]' : 'font-serif';

  const calendar = useMemo(() => buildCalendarGrid(content.importantDate), [content.importantDate]);
  const daysCounter = useMemo(() => computeDaysSince(content.importantDate), [content.importantDate]);
  const allCandlesOut = litCandles.every((c) => !c);

  const photos = content.photos?.length ? content.photos : [];
  const trackLabel =
    LICENSED_TRACKS.find((t) => t.id === content.musicTrackId)?.title ||
    content.musicTitle ||
    'Warm Music Box';

  useEffect(() => {
    return () => {
      ambientPlayer.stop();
    };
  }, []);

  const toggleMusic = () => {
    if (musicPlaying) {
      ambientPlayer.stop();
      setMusicPlaying(false);
    } else {
      ambientPlayer.start(content.musicTrackId || 'warm-music-box', content.musicVolume ?? 0.5);
      setMusicPlaying(true);
    }
  };

  const extinguishCandle = (index: number) => {
    setLitCandles((prev) => {
      const next = prev.map((val, i) => (i === index ? false : val));
      if (next.every((v) => !v) && !prev.every((v) => !v)) {
        confetti({
          particleCount: 42,
          spread: 62,
          origin: { y: 0.65 },
          colors: [accent, '#F0CED5', '#D8C9B6', '#C8CFB7'],
        });
      }
      return next;
    });
  };

  const replayExperience = () => {
    setTicketStamped(false);
    setEnvelopeOpen(false);
    setSecretOpen(false);
    setBloomed(false);
    setLitCandles([true, true, true, true, true]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sectionWrapperClass = (id: string) =>
    `relative transition-all ${
      mode === 'editor'
        ? `cursor-pointer rounded-xl p-4 sm:p-6 ${
            activeSectionId === id
              ? 'ring-2 ring-[#B64B5C] ring-offset-2 ring-offset-[#F8F5EE]'
              : 'hover:ring-1 hover:ring-[#B64B5C]/40'
          }`
        : ''
    }`;

  // Delegate custom 8-slide Birthday Scrapbook template to its dedicated renderer
  if (rendererKey === 'birthday-scrapbook') {
    return (
      <BirthdayScrapbookRenderer
        content={content}
        theme={theme}
        mode={mode}
        mediaAccessToken={mediaAccessToken}
        activeSectionId={activeSectionId}
        onSelectSection={onSelectSection}
        showAttribution={showAttribution}
      />
    );
  }

  // Delegate custom 8-chapter 365 Days & You template to its dedicated renderer
  if (rendererKey === 'days-and-you-365') {
    return (
      <DaysAndYou365Renderer
        content={content}
        theme={theme}
        mode={mode}
        mediaAccessToken={mediaAccessToken}
        activeSectionId={activeSectionId}
        onSelectSection={onSelectSection}
        showAttribution={showAttribution}
      />
    );
  }

  // Compact Live Demo view (for Homepage Section 08)
  if (mode === 'live-demo') {
    const heroPhoto = photos[0];
    return (
      <div
        className="relative overflow-hidden rounded-2xl border border-gift-line/80 p-5 sm:p-7 shadow-sm paper-grain"
        style={{ backgroundColor: paper, color: ink }}
      >
        {/* Top Stamp & Tape Header */}
        <div className="flex items-center justify-between border-b border-dashed border-gift-line pb-3 text-xs text-gift-muted">
          <span className="font-mono uppercase tracking-wider">{content.occasion || 'Birthday'}</span>
          <span className="font-[family-name:var(--font-hand)] text-base" style={{ color: accent }}>
            for {content.recipientName || 'your person'}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-12 items-center">
          <div className="sm:col-span-7">
            <p className="font-[family-name:var(--font-hand)] text-xl" style={{ color: accent }}>
              {content.letterSalutation || `Dear ${content.recipientName || 'you'},`}
            </p>
            <h3 className={`${headingClass} mt-1 text-2xl sm:text-3xl font-semibold leading-tight`}>
              {content.headline}
            </h3>
            <p className="mt-3 text-sm leading-relaxed opacity-85 whitespace-pre-line">
              {content.letterBody}
            </p>
            <p
              className="mt-4 font-[family-name:var(--font-hand)] text-xl"
              style={{ color: accent }}
            >
              — {content.senderName || 'Someone who loves you'}
            </p>
          </div>

          <div className="sm:col-span-5">
            {heroPhoto && (
              <div className="relative mx-auto max-w-[220px] rotate-[-2deg] rounded-sm bg-gift-card p-2.5 pb-7 shadow-md border border-gift-line/60 transition-transform duration-300 hover:rotate-0">
                <div className="tape-strip absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2" />
                <img
                  src={appendAccessToken(heroPhoto.url, mediaAccessToken)}
                  alt={heroPhoto.caption}
                  referrerPolicy="no-referrer"
                  className={`aspect-[4/3] w-full object-cover ${getFilterClass(heroPhoto.filter)}`}
                />
                <p className="mt-2.5 text-center font-[family-name:var(--font-hand)] text-base text-gift-text">
                  {heroPhoto.caption}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Interactive mini envelope teaser */}
        <div className="mt-5 flex items-center justify-between border-t border-dashed border-gift-line pt-3.5">
          <button
            type="button"
            onClick={() => setSecretOpen((s) => !s)}
            className="text-xs font-medium underline underline-offset-4 transition-opacity hover:opacity-80"
            style={{ color: accent }}
          >
            {secretOpen ? 'Fold secret note' : 'Tap to unfold secret note'}
          </button>
          <span className="font-mono text-[11px] text-gift-muted">
            formyperson.com/for/{(content.recipientName || 'you').toLowerCase().replace(/[^a-z0-9]/g, '')}
          </span>
        </div>

        <AnimatePresence>
          {secretOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 rounded-lg border border-gift-line bg-gift-card p-3.5 text-sm font-[family-name:var(--font-hand)] text-lg">
                {content.secretNote}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const giftGrain =
    paper === '#F4ECDD' ? 'vintage' : paper === '#F5F1FA' ? 'universe' : undefined;

  return (
    <div
      data-chrome={paper === '#08080B' || undefined}
      data-gift-grain={giftGrain}
      className="gift-page relative min-h-full w-full paper-grain pb-20"
      style={{ backgroundColor: paper, color: ink }}
    >
      {/* Persistent Music Bar (when music is enabled on template) */}
      {content.musicEnabled && (
        <div className="sticky top-3 z-30 mx-auto flex max-w-3xl justify-end px-4 pt-3 pointer-events-none">
          <button
            type="button"
            onClick={toggleMusic}
            className="gift-audio pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-gift-line bg-gift-card/95 px-3.5 py-2 text-xs font-medium text-gift-text shadow-sm backdrop-blur-sm transition-transform hover:scale-[1.02]"
          >
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: accent }}
            >
              {musicPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
            </span>
            <span className="max-w-[160px] truncate">{trackLabel}</span>
            {musicPlaying && <Volume2 className="h-3.5 w-3.5" style={{ color: accent }} />}
          </button>
        </div>
      )}

      <div className="mx-auto max-w-3xl space-y-14 px-5 pt-6 sm:px-8 sm:space-y-20">
        {/* ================================================================= */}
        {/* RENDERER A: THE BIRTHDAY ARCHIVE (10 SCRAPBOOK SECTIONS)          */}
        {/* ================================================================= */}
        {rendererKey === 'birthday-archive' && (
          <>
            {/* 01. Interactive Birthday Ticket */}
            {!hidden.has('ticket') && (
              <section
                id="sec-ticket"
                onClick={() => onSelectSection?.('ticket')}
                className={sectionWrapperClass('ticket')}
              >
                <div className="text-center">
                  <p
                    className="font-[family-name:var(--font-hand)] text-2xl sm:text-3xl"
                    style={{ color: accent }}
                  >
                    for {content.recipientName || 'someone special'}
                  </p>
                  <h1 className={`${headingClass} mt-2 text-4xl sm:text-6xl font-semibold tracking-tight`}>
                    {content.headline}
                  </h1>
                  <p className="mx-auto mt-3 max-w-md text-sm sm:text-base text-gift-muted">
                    {content.subtitle}
                  </p>
                </div>

                {/* Vintage Admit-One Ticket */}
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSection?.('ticket');
                    setTicketStamped((prev) => !prev);
                  }}
                  className="mt-8 block w-full overflow-hidden rounded-xl border-2 border-dashed bg-gift-card text-left shadow-sm transition-shadow hover:shadow-md"
                  style={{ borderColor: accent }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    <div className="p-6 sm:col-span-8 sm:border-r sm:border-dashed" style={{ borderColor: '#D8C9B6' }}>
                      <div className="flex items-center justify-between text-[11px] font-mono tracking-widest text-gift-muted">
                        <span>{content.ticketNumber || 'NO. 1014-22'}</span>
                        <span>{content.importantDate}</span>
                      </div>
                      <p className="mt-3 font-serif text-2xl sm:text-3xl font-semibold">
                        Happy {content.occasion}, {content.recipientName}
                      </p>
                      <p className="mt-1.5 text-xs tracking-wider uppercase text-gift-muted">
                        {content.ticketLocation || 'ADMIT ONE · ALL DAY CELEBRATION'}
                      </p>
                      <p className="mt-4 font-[family-name:var(--font-hand)] text-xl" style={{ color: accent }}>
                        {ticketStamped
                          ? 'Ticket stamped! Keep scrolling for your scrapbook.'
                          : 'Tap to stamp your birthday pass'}
                      </p>
                    </div>
                    <div
                      className="flex flex-col items-center justify-center p-5 text-center sm:col-span-4"
                      style={{ backgroundColor: `${accent}12` }}
                    >
                      <span className="font-mono text-xs uppercase tracking-widest text-gift-muted">
                        Chapter
                      </span>
                      <span
                        className="mt-1 font-serif text-5xl font-bold tabular-nums"
                        style={{ color: accent }}
                      >
                        {content.ageNumber}
                      </span>
                      <span className="mt-2 font-[family-name:var(--font-hand)] text-lg text-gift-text">
                        {ticketStamped ? 'Verified VIP' : 'Tap to claim'}
                      </span>
                    </div>
                  </div>
                </motion.button>
              </section>
            )}

            {/* 02. Personalised Birthday Calendar */}
            {!hidden.has('calendar') && (
              <section
                id="sec-calendar"
                onClick={() => onSelectSection?.('calendar')}
                className={sectionWrapperClass('calendar')}
              >
                <div className="mx-auto max-w-md rounded-xl border border-gift-line bg-gift-card p-6 shadow-xs">
                  <div className="flex items-baseline justify-between border-b border-gift-line/80 pb-3">
                    <h2 className="font-serif text-2xl font-semibold">
                      {calendar.monthName} {calendar.year}
                    </h2>
                    <span className="font-[family-name:var(--font-hand)] text-xl" style={{ color: accent }}>
                      a very good day
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-mono text-gift-muted">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                      <span key={idx}>{d}</span>
                    ))}
                  </div>
                  <div className="mt-2 grid grid-cols-7 gap-1.5 text-center font-mono text-sm tabular-nums">
                    {calendar.cells.map((day, idx) => {
                      const isSpecial = day === calendar.targetDay;
                      return (
                        <div
                          key={idx}
                          className="relative flex h-9 items-center justify-center"
                        >
                          {day !== null && (
                            <span
                              className={isSpecial ? 'relative z-10 font-semibold' : 'opacity-75'}
                              style={isSpecial ? { color: accent } : undefined}
                            >
                              {day}
                            </span>
                          )}
                          {isSpecial && (
                            <Heart
                              className="absolute h-8 w-8 stroke-[1.5]"
                              style={{ color: accent, fill: `${accent}20` }}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* 03. Birthday Age & Vintage Filmstrip */}
            {!hidden.has('filmstrip') && (
              <section
                id="sec-filmstrip"
                onClick={() => onSelectSection?.('filmstrip')}
                className={sectionWrapperClass('filmstrip')}
              >
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div>
                    <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                      rolled on 35mm memories
                    </p>
                    <h2 className={`${headingClass} text-3xl sm:text-4xl font-semibold`}>
                      {content.ageNumber} Years of {content.recipientName}
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-gift-muted">FRAME 01 — 04 · PORTRA 400</span>
                </div>

                <div className="mt-5 overflow-x-auto rounded-lg bg-gift-text p-3 pb-4 shadow-md">
                  <div className="film-sprockets mb-2.5 h-3 w-full" />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {photos.slice(0, 4).map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPhoto?.(photo.id);
                          setActiveCaptionId((cur) => (cur === photo.id ? null : photo.id));
                        }}
                        className="group relative overflow-hidden rounded-xs bg-[#181613] text-left"
                      >
                        <img
                          src={appendAccessToken(photo.url, mediaAccessToken)}
                          alt={photo.caption}
                          referrerPolicy="no-referrer"
                          className={`aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105 ${getFilterClass(photo.filter)}`}
                        />
                        <div className="flex items-center justify-between px-1.5 py-1 text-[10px] font-mono text-gift-line">
                          <span>0{idx + 1}A</span>
                          <span className="truncate max-w-[100px]">{photo.caption}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                  <div className="film-sprockets mt-2.5 h-3 w-full" />
                </div>
              </section>
            )}

            {/* 04. Personal Birthday Letter */}
            {!hidden.has('letter') && (
              <section
                id="sec-letter"
                onClick={() => onSelectSection?.('letter')}
                className={sectionWrapperClass('letter')}
              >
                <div className="relative rounded-xl border border-gift-line bg-gift-card p-7 sm:p-10 paper-ruled shadow-xs">
                  <div className="tape-strip absolute -top-3 left-10 h-6 w-20 -rotate-2" />
                  <p className="font-[family-name:var(--font-hand)] text-3xl" style={{ color: accent }}>
                    {content.letterSalutation}
                  </p>
                  <p className="mt-4 whitespace-pre-line text-base leading-[32px] text-gift-text">
                    {content.letterBody}
                  </p>
                  <p
                    className="mt-6 whitespace-pre-line font-[family-name:var(--font-hand)] text-2xl"
                    style={{ color: accent }}
                  >
                    {content.letterSignOff}
                  </p>
                </div>
              </section>
            )}

            {/* 05. Interactive Birthday Cake */}
            {!hidden.has('cake') && (
              <section
                id="sec-cake"
                onClick={() => onSelectSection?.('cake')}
                className={sectionWrapperClass('cake')}
              >
                <div className="rounded-2xl border border-gift-line bg-gift-tint/30 p-7 sm:p-10 text-center">
                  <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                    close your eyes &amp; make a wish
                  </p>
                  <h2 className={`${headingClass} mt-1 text-3xl font-semibold`}>
                    {content.cakeWishTitle}
                  </h2>

                  {/* Illustrated Interactive Cake */}
                  <div className="mx-auto mt-8 flex max-w-xs flex-col items-center">
                    <div className="flex items-end justify-center gap-5">
                      {litCandles.map((isLit, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
                          onClick={(e) => {
                            e.stopPropagation();
                            extinguishCandle(idx);
                          }}
                          className="group flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B64B5C]"
                        >
                          <div className="relative flex h-8 w-6 items-end justify-center">
                            {isLit ? (
                              <motion.span
                                animate={{ scale: [1, 1.12, 0.96, 1], rotate: [-2, 3, -2] }}
                                transition={{ duration: 1.4, repeat: Infinity }}
                                className="h-6 w-3.5 rounded-full bg-gradient-to-t from-amber-500 via-amber-300 to-yellow-100 shadow-[0_0_12px_rgba(245,158,11,0.75)]"
                              />
                            ) : (
                              <span className="h-3 w-1 rounded-full bg-gift-muted/40" />
                            )}
                          </div>
                          <div
                            className="h-12 w-3 rounded-t-xs border border-gift-text/15"
                            style={{
                              background:
                                idx % 2 === 0
                                  ? 'repeating-linear-gradient(45deg, #FFFDF8, #FFFDF8 4px, #F0CED5 4px, #F0CED5 8px)'
                                  : 'repeating-linear-gradient(45deg, #FFFDF8, #FFFDF8 4px, #C8CFB7 4px, #C8CFB7 8px)',
                            }}
                          />
                        </button>
                      ))}
                    </div>
                    <div className="h-5 w-56 rounded-t-2xl bg-gift-card border border-gift-line" />
                    <div
                      className="flex h-20 w-60 items-center justify-center rounded-b-xl border-x border-b border-gift-line shadow-xs"
                      style={{ backgroundColor: '#F0CED5' }}
                    >
                      <span className="font-[family-name:var(--font-hand)] text-2xl text-[#762C3D]">
                        happy {content.ageNumber}th, {content.recipientName}
                      </span>
                    </div>
                    <div className="mt-1 h-2.5 w-72 rounded-full bg-gift-line/80" />
                  </div>

                  <div className="mt-6 min-h-[48px]">
                    {allCandlesOut ? (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mx-auto max-w-md rounded-lg bg-gift-card p-4 border border-gift-line"
                      >
                        <p className="font-serif text-lg font-medium text-gift-text">
                          {content.cakeWishMessage}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setLitCandles([true, true, true, true, true]);
                          }}
                          className="mt-2 text-xs font-medium underline underline-offset-4"
                          style={{ color: accent }}
                        >
                          Relight candles
                        </button>
                      </motion.div>
                    ) : (
                      <p className="text-xs text-gift-muted">
                        {litCandles.filter(Boolean).length} candles still glowing — tap each flame to blow them out
                      </p>
                    )}
                  </div>
                </div>
              </section>
            )}

            {/* 06. Personal Birthday Wishes */}
            {!hidden.has('wishes') && (
              <section
                id="sec-wishes"
                onClick={() => onSelectSection?.('wishes')}
                className={sectionWrapperClass('wishes')}
              >
                <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                  what I wish for your year ahead
                </p>
                <h2 className={`${headingClass} mt-1 text-3xl font-semibold`}>
                  Little Wishes for {content.recipientName}
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(content.wishes ?? []).map((wish, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-gift-line/90 bg-gift-card p-5"
                    >
                      <span className="font-mono text-xs tabular-nums text-gift-muted">
                        0{idx + 1}
                      </span>
                      <p className="mt-2 text-sm leading-relaxed text-gift-text">{wish}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 07. Ten Personal Memories */}
            {!hidden.has('memories') && (
              <section
                id="sec-memories"
                onClick={() => onSelectSection?.('memories')}
                className={sectionWrapperClass('memories')}
              >
                <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                  saved in my head rent-free
                </p>
                <h2 className={`${headingClass} mt-1 text-3xl font-semibold`}>
                  Moments I Never Want to Forget
                </h2>
                <ol className="mt-6 divide-y divide-[#D8C9B6]/80 border-y border-gift-line/80">
                  {(content.memories ?? []).map((mem) => (
                    <li key={mem.id} className="grid grid-cols-12 gap-4 py-4">
                      <span
                        className="col-span-2 font-mono text-sm font-medium tabular-nums sm:col-span-1"
                        style={{ color: accent }}
                      >
                        {mem.number}
                      </span>
                      <div className="col-span-10 sm:col-span-11">
                        <p className="font-serif text-lg font-semibold text-gift-text">{mem.title}</p>
                        <p className="mt-0.5 text-sm text-gift-muted">{mem.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* 08. Layered Polaroid Collage */}
            {!hidden.has('collage') && (
              <section
                id="sec-collage"
                onClick={() => onSelectSection?.('collage')}
                className={sectionWrapperClass('collage')}
              >
                <div className="flex items-end justify-between">
                  <div>
                    <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                      from our camera roll
                    </p>
                    <h2 className={`${headingClass} text-3xl font-semibold`}>
                      Pinned Polaroids
                    </h2>
                  </div>
                  <span className="text-xs text-gift-muted">Tap any photo</span>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.map((photo, idx) => {
                    const isFocused = activeCaptionId === photo.id;
                    return (
                      <motion.button
                        key={photo.id}
                        type="button"
                        whileHover={{ rotate: 0, y: -4 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPhoto?.(photo.id);
                          setActiveCaptionId((cur) => (cur === photo.id ? null : photo.id));
                        }}
                        style={{
                          transform: `rotate(${isFocused ? 0 : photo.rotation ?? (idx % 2 === 0 ? -2 : 2)}deg)`,
                        }}
                        className="relative rounded-xs border border-gift-line/80 bg-gift-card p-3 pb-8 text-left shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="tape-strip absolute -top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 rotate-1" />
                        <img
                          src={appendAccessToken(photo.url, mediaAccessToken)}
                          alt={photo.caption}
                          referrerPolicy="no-referrer"
                          className={`aspect-[4/3] w-full object-cover ${getFilterClass(photo.filter)}`}
                        />
                        <p className="mt-3 text-center font-[family-name:var(--font-hand)] text-xl text-gift-text">
                          {photo.caption}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 09. Folded Secret Note */}
            {!hidden.has('secret') && (
              <section
                id="sec-secret"
                onClick={() => onSelectSection?.('secret')}
                className={sectionWrapperClass('secret')}
              >
                <div className="mx-auto max-w-lg text-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSecretOpen((prev) => !prev);
                    }}
                    className="w-full rounded-xl border border-dashed border-[#B64B5C]/50 bg-gift-card p-6 transition-colors hover:bg-gift-tint/20"
                  >
                    <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                      {secretOpen ? 'a little secret, unfolded' : 'psst — tap to unfold a little secret'}
                    </p>
                    <AnimatePresence>
                      {secretOpen && (
                        <motion.p
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="mt-3 font-serif text-lg leading-relaxed text-gift-text"
                        >
                          {content.secretNote}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </button>
                </div>
              </section>
            )}

            {/* 10. Final Emotional Keepsake Letter */}
            {!hidden.has('finale') && (
              <section
                id="sec-finale"
                onClick={() => onSelectSection?.('finale')}
                className={sectionWrapperClass('finale')}
              >
                <div className="rounded-2xl border border-gift-line bg-gift-card p-8 sm:p-12 text-center">
                  <Heart
                    className="mx-auto h-6 w-6"
                    style={{ color: accent, fill: `${accent}25` }}
                    aria-hidden="true"
                  />
                  <h2 className={`${headingClass} mt-4 text-3xl sm:text-4xl font-semibold [text-wrap:balance]`}>
                    {content.finalHeadline}
                  </h2>
                  <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-base leading-relaxed text-gift-muted">
                    {content.finalLetter}
                  </p>
                  <p
                    className="mt-6 font-[family-name:var(--font-hand)] text-3xl"
                    style={{ color: accent }}
                  >
                    with all my love, {content.senderName}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      replayExperience();
                    }}
                    className="mt-8 inline-flex items-center gap-2 rounded-full border border-gift-line px-4 py-2 text-xs font-medium text-gift-muted transition-colors hover:border-gift-text hover:text-gift-text"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Read again from the top</span>
                  </button>
                </div>
              </section>
            )}
          </>
        )}

        {/* ================================================================= */}
        {/* RENDERER B: A LETTER I NEVER SENT (INTIMATE ENVELOPE & BLOOM)     */}
        {/* ================================================================= */}
        {rendererKey === 'love-letter' && (
          <>
            {!hidden.has('envelope') && (
              <section
                id="sec-envelope"
                onClick={() => onSelectSection?.('envelope')}
                className={sectionWrapperClass('envelope')}
              >
                <div className="text-center">
                  <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                    addressed to {content.recipientName}
                  </p>
                  <h1 className={`${headingClass} mt-2 text-4xl sm:text-6xl font-semibold`}>
                    {content.headline}
                  </h1>
                  <p className="mx-auto mt-3 max-w-md text-sm text-gift-muted">{content.subtitle}</p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEnvelopeOpen((prev) => !prev);
                    }}
                    className="gift-envelope mx-auto mt-8 block w-full max-w-md rounded-xl border border-gift-line bg-gift-card p-8 shadow-xs transition-transform hover:-translate-y-0.5"
                  >
                    <div
                      className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-white shadow-sm"
                      style={{ backgroundColor: accent }}
                    >
                      <Heart className="h-6 w-6 fill-current" />
                    </div>
                    <p className="mt-4 font-[family-name:var(--font-hand)] text-2xl text-gift-text">
                      {envelopeOpen ? 'Unsealed for you — read below' : 'Tap the wax seal to open'}
                    </p>
                  </button>
                </div>
              </section>
            )}

            {!hidden.has('letter') && (envelopeOpen || mode === 'editor') && (
              <motion.section
                id="sec-letter"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => onSelectSection?.('letter')}
                className={sectionWrapperClass('letter')}
              >
                <div className="rounded-xl border border-gift-line bg-gift-card p-7 sm:p-11 paper-ruled">
                  <p className="font-[family-name:var(--font-hand)] text-3xl" style={{ color: accent }}>
                    {content.letterSalutation}
                  </p>
                  <p className="mt-4 whitespace-pre-line text-base leading-[32px]">
                    {content.letterBody}
                  </p>
                  <p
                    className="mt-6 whitespace-pre-line font-[family-name:var(--font-hand)] text-2xl"
                    style={{ color: accent }}
                  >
                    {content.letterSignOff}
                  </p>
                </div>
              </motion.section>
            )}

            {!hidden.has('bloom') && (
              <section
                id="sec-bloom"
                onClick={() => onSelectSection?.('bloom')}
                className={sectionWrapperClass('bloom')}
              >
                <div className="rounded-2xl border border-gift-line bg-[#C8CFB7]/25 p-8 text-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setBloomed((prev) => !prev);
                    }}
                    className="mx-auto flex flex-col items-center"
                  >
                    <motion.svg
                      width="96"
                      height="96"
                      viewBox="0 0 100 100"
                      animate={{ rotate: bloomed ? 22 : 0, scale: bloomed ? 1.12 : 0.92 }}
                      transition={{ duration: 0.55 }}
                    >
                      {[0, 60, 120, 180, 240, 300].map((angle) => (
                        <ellipse
                          key={angle}
                          cx="50"
                          cy={bloomed ? '24' : '34'}
                          rx={bloomed ? '13' : '8'}
                          ry={bloomed ? '22' : '14'}
                          fill={accent}
                          fillOpacity={bloomed ? '0.82' : '0.45'}
                          transform={`rotate(${angle} 50 50)`}
                        />
                      ))}
                      <circle cx="50" cy="50" r="10" fill="#F8F5EE" stroke={accent} strokeWidth="2" />
                    </motion.svg>
                    <span className="mt-3 font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                      {bloomed ? 'This one bloomed for you.' : 'Tap the pressed flower to bloom'}
                    </span>
                  </button>
                  {bloomed && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-gift-text"
                    >
                      {content.secretNote}
                    </motion.p>
                  )}
                </div>
              </section>
            )}

            {!hidden.has('collage') && (
              <section
                id="sec-collage"
                onClick={() => onSelectSection?.('collage')}
                className={sectionWrapperClass('collage')}
              >
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {photos.slice(0, 4).map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPhoto?.(photo.id);
                      }}
                      className={`rounded-xs border border-gift-line bg-gift-card p-3 pb-7 text-left shadow-xs transition-transform hover:rotate-0 ${
                        idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
                      }`}
                    >
                      <img
                        src={appendAccessToken(photo.url, mediaAccessToken)}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        className={`aspect-[4/3] w-full object-cover ${getFilterClass(photo.filter)}`}
                      />
                      <p className="mt-3 text-center font-[family-name:var(--font-hand)] text-xl">
                        {photo.caption}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {!hidden.has('finale') && (
              <section
                id="sec-finale"
                onClick={() => onSelectSection?.('finale')}
                className={sectionWrapperClass('finale')}
              >
                <div className="rounded-2xl border border-gift-line bg-gift-card p-8 text-center">
                  <h2 className={`${headingClass} text-3xl font-semibold`}>{content.finalHeadline}</h2>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-gift-muted">
                    {content.finalLetter}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      replayExperience();
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-gift-line px-4 py-2 text-xs text-gift-muted hover:text-gift-text"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Seal &amp; read again</span>
                  </button>
                </div>
              </section>
            )}
          </>
        )}

        {/* ================================================================= */}
        {/* RENDERER C: OUR LITTLE UNIVERSE (TIMELINE & MILESTONES)           */}
        {/* ================================================================= */}
        {rendererKey === 'universe-timeline' && (
          <>
            {!hidden.has('cover') && (
              <section
                id="sec-cover"
                onClick={() => onSelectSection?.('cover')}
                className={sectionWrapperClass('cover')}
              >
                <div className="rounded-2xl border border-gift-line bg-[#D9CDEC]/30 p-8 sm:p-12 text-center">
                  <p className="font-mono text-xs uppercase tracking-widest text-gift-muted">
                    {content.occasion} · Since {content.importantDate}
                  </p>
                  <h1 className={`${headingClass} mt-3 text-4xl sm:text-6xl font-semibold`}>
                    {content.headline}
                  </h1>
                  <p className="mx-auto mt-3 max-w-lg text-sm sm:text-base text-gift-muted">
                    {content.subtitle}
                  </p>
                  <div className="mx-auto mt-7 inline-flex items-baseline gap-2.5 rounded-xl border border-gift-line bg-gift-card px-6 py-4">
                    <span
                      className="font-serif text-4xl font-bold tabular-nums"
                      style={{ color: accent }}
                    >
                      {daysCounter.toLocaleString()}
                    </span>
                    <span className="text-sm text-gift-muted">days in our little universe</span>
                  </div>
                </div>
              </section>
            )}

            {!hidden.has('timeline') && (
              <section
                id="sec-timeline"
                onClick={() => onSelectSection?.('timeline')}
                className={sectionWrapperClass('timeline')}
              >
                <p className="font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                  chapter by chapter
                </p>
                <h2 className={`${headingClass} mt-1 text-3xl font-semibold`}>Our Timeline</h2>
                <div className="mt-6 space-y-5">
                  {(content.memories ?? []).slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 gap-2 rounded-xl border border-gift-line bg-gift-card p-5 sm:grid-cols-12 sm:items-center"
                    >
                      <div className="sm:col-span-3">
                        <span
                          className="font-mono text-xs font-medium uppercase tracking-wider"
                          style={{ color: accent }}
                        >
                          {item.dateLabel || `Chapter ${item.number}`}
                        </span>
                      </div>
                      <div className="sm:col-span-9">
                        <h3 className="font-serif text-xl font-semibold">{item.title}</h3>
                        <p className="mt-1 text-sm text-gift-muted">{item.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {!hidden.has('collage') && (
              <section
                id="sec-collage"
                onClick={() => onSelectSection?.('collage')}
                className={sectionWrapperClass('collage')}
              >
                <h2 className={`${headingClass} text-3xl font-semibold`}>Favourite Frames</h2>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {photos.slice(0, 4).map((photo) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPhoto?.(photo.id);
                      }}
                      className="group overflow-hidden rounded-lg border border-gift-line bg-gift-card p-3 text-left"
                    >
                      <img
                        src={appendAccessToken(photo.url, mediaAccessToken)}
                        alt={photo.caption}
                        referrerPolicy="no-referrer"
                        className={`aspect-[4/3] w-full rounded-xs object-cover transition-transform duration-300 group-hover:scale-[1.02] ${getFilterClass(photo.filter)}`}
                      />
                      <p className="mt-3 font-[family-name:var(--font-hand)] text-xl">
                        {photo.caption}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {!hidden.has('letter') && (
              <section
                id="sec-letter"
                onClick={() => onSelectSection?.('letter')}
                className={sectionWrapperClass('letter')}
              >
                <div className="rounded-xl border border-gift-line bg-gift-card p-8 paper-ruled">
                  <p className="font-[family-name:var(--font-hand)] text-3xl" style={{ color: accent }}>
                    {content.letterSalutation}
                  </p>
                  <p className="mt-4 whitespace-pre-line text-base leading-[32px]">
                    {content.letterBody}
                  </p>
                  <p
                    className="mt-6 whitespace-pre-line font-[family-name:var(--font-hand)] text-2xl"
                    style={{ color: accent }}
                  >
                    {content.letterSignOff}
                  </p>
                </div>
              </section>
            )}

            {!hidden.has('secret') && (
              <section
                id="sec-secret"
                onClick={() => onSelectSection?.('secret')}
                className={sectionWrapperClass('secret')}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSecretOpen((s) => !s);
                  }}
                  className="w-full rounded-xl border border-dashed border-[#762C3D]/50 bg-gift-card p-6 text-center"
                >
                  <Sparkles className="mx-auto h-5 w-5" style={{ color: accent }} />
                  <p className="mt-2 font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                    {secretOpen ? 'Unfolded promise' : 'Tap to reveal a secret promise'}
                  </p>
                  {secretOpen && (
                    <p className="mt-3 font-serif text-lg text-gift-text">{content.secretNote}</p>
                  )}
                </button>
              </section>
            )}

            {!hidden.has('finale') && (
              <section
                id="sec-finale"
                onClick={() => onSelectSection?.('finale')}
                className={sectionWrapperClass('finale')}
              >
                <div className="rounded-2xl border border-gift-line bg-gift-card p-8 text-center">
                  <h2 className={`${headingClass} text-3xl font-semibold`}>{content.finalHeadline}</h2>
                  <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-gift-muted">
                    {content.finalLetter}
                  </p>
                  <p className="mt-5 font-[family-name:var(--font-hand)] text-2xl" style={{ color: accent }}>
                    always yours, {content.senderName}
                  </p>
                </div>
              </section>
            )}
          </>
        )}

        {showAttribution && (
          <div className="pt-8 text-center text-xs text-gift-muted/80">
            <span className="inline-flex items-center gap-1.5">
              <Music className="h-3 w-3" aria-hidden="true" />
              Made on ForMyPerson
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
