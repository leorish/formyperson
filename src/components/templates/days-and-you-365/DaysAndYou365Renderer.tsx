import { ChevronLeft, ChevronRight, Music, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GiftContent, GiftTheme } from '../../../shared/templateRegistry';
import './daysAndYou365.css';
import { AmbientParticles } from './components/AmbientParticles';
import { Chapter05PhotoMemories } from './components/chapters/Chapter05PhotoMemories';
import {
  Chapter01SecretDoor,
  Chapter02BeforeMidnight,
  Chapter03HeartCheckIn,
} from './components/chapters/CuratedChapters01To04';
import {
  Chapter05ReasonsAndPromises,
  Chapter06OpenWhen,
  Chapter07WishLake,
  Chapter08MidnightFinale,
} from './components/chapters/CuratedChapters05To08';
import { DEFAULT_CONFIG, INITIAL_PROGRESS, TOTAL_CHAPTERS } from './data/defaultConfig';
import type { MemoryPhoto, NewYearConfig, UserProgress } from './types/story';
import { soundEngine } from './utils/soundEngine';
import { getChapterThemePhase } from './utils/storyLogic';

const CHAPTER_IDS = [
  'door',
  'prelude',
  'checkin',
  'promises',
  'memories',
  'envelopes',
  'lantern',
  'finale',
] as const;

const CHAPTER_SHORT_LABELS = [
  '01 Door',
  '02 Moon',
  '03 Heart',
  '04 Promises',
  '05 Photos',
  '06 Letters',
  '07 Lantern',
  '08 2027',
];

const SECTION_ID_TO_CHAPTER: Record<string, number> = CHAPTER_IDS.reduce(
  (acc, id, idx) => {
    acc[id] = idx + 1;
    return acc;
  },
  {} as Record<string, number>,
);

function appendAccessToken(url: string, token?: string): string {
  if (!token || !url.startsWith('/api/media/')) return url;
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}access=${encodeURIComponent(token)}`;
}

interface DaysAndYou365RendererProps {
  content: GiftContent;
  theme: GiftTheme;
  mode?: 'live-demo' | 'editor' | 'preview' | 'published';
  mediaAccessToken?: string;
  activeSectionId?: string;
  onSelectSection?: (sectionId: string) => void;
  showAttribution?: boolean;
}

export function DaysAndYou365Renderer({
  content,
  mode = 'preview',
  mediaAccessToken,
  activeSectionId,
  onSelectSection,
  showAttribution = false,
}: DaysAndYou365RendererProps) {
  const isEmbedded = mode === 'editor' || mode === 'preview';

  const [currentChapter, setCurrentChapter] = useState<number>(() => {
    if (activeSectionId && typeof SECTION_ID_TO_CHAPTER[activeSectionId] === 'number') {
      return SECTION_ID_TO_CHAPTER[activeSectionId];
    }
    return 1;
  });
  const [progress, setProgress] = useState<UserProgress>(() => ({
    ...INITIAL_PROGRESS,
    unlocked: isEmbedded,
  }));
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [sunriseMode, setSunriseMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Jump whenever Studio sidebar selects a chapter
  useEffect(() => {
    if (!activeSectionId) return;
    const mapped = SECTION_ID_TO_CHAPTER[activeSectionId];
    if (typeof mapped === 'number' && mapped !== currentChapter) {
      setCurrentChapter(mapped);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSectionId]);

  useEffect(() => {
    return () => {
      soundEngine.pauseAmbient();
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const config = useMemo<NewYearConfig>(() => {
    const incomingPhotos = content.photos ?? [];
    const fallbackPresets = DEFAULT_CONFIG.photos.map((p) => p.artPreset);
    const mappedPhotos: MemoryPhoto[] = incomingPhotos.length
      ? incomingPhotos.slice(0, 12).map((p, idx) => {
          const base = DEFAULT_CONFIG.photos[idx % DEFAULT_CONFIG.photos.length];
          return {
            id: p.id || `dy_${idx + 1}`,
            title: p.caption ? p.caption.slice(0, 42) : base.title,
            date: p.filter && p.filter !== 'none' ? `Memory ${String(idx + 1).padStart(2, '0')} · ${p.filter}` : base.date,
            caption: p.caption || base.caption,
            backNote: p.backNote || base.backNote,
            artPreset: fallbackPresets[idx % fallbackPresets.length],
            imageUrl: p.url ? appendAccessToken(p.url, mediaAccessToken) : undefined,
            rotation: p.rotation ?? base.rotation,
          };
        })
      : DEFAULT_CONFIG.photos;

    const introLines = content.letterBody
      ? content.letterBody
          .split(/\n+/)
          .map((l) => l.trim())
          .filter(Boolean)
      : DEFAULT_CONFIG.introLines;

    return {
      ...DEFAULT_CONFIG,
      recipientName: content.recipientName || DEFAULT_CONFIG.recipientName,
      senderName: content.senderName || DEFAULT_CONFIG.senderName,
      secretWord: content.ticketNumber?.trim() || DEFAULT_CONFIG.secretWord,
      passwordHint: content.subtitle?.trim() || DEFAULT_CONFIG.passwordHint,
      meaningfulDate: content.importantDate || DEFAULT_CONFIG.meaningfulDate,
      introLines: introLines.length ? introLines : DEFAULT_CONFIG.introLines,
      photos: mappedPhotos,
      appreciationNotes:
        content.wishes && content.wishes.length > 0
          ? content.wishes
          : DEFAULT_CONFIG.appreciationNotes,
      extraSecretLetter: content.secretNote || DEFAULT_CONFIG.extraSecretLetter,
      finalLetter: content.finalLetter || DEFAULT_CONFIG.finalLetter,
      enableSound: content.musicEnabled !== false,
    };
  }, [content, mediaAccessToken]);

  const shuffleEnabled = Boolean(content.addons?.shuffleEnabled);
  const polaroidDownloadEnabled = Boolean(content.addons?.polaroidDownloadEnabled);

  const navigateChapter = useCallback(
    (target: number) => {
      const clamped = Math.max(1, Math.min(TOTAL_CHAPTERS, target));
      setCurrentChapter(clamped);
      onSelectSection?.(CHAPTER_IDS[clamped - 1]);
      setProgress((prev) => ({
        ...prev,
        unlocked: true,
        currentChapter: clamped,
        highestChapter: Math.max(prev.highestChapter, clamped),
        completedChapters: prev.completedChapters.includes(clamped)
          ? prev.completedChapters
          : [...prev.completedChapters, clamped],
      }));
    },
    [onSelectSection],
  );

  const collectStar = useCallback(
    (starId: number) => {
      setProgress((prev) => {
        if (prev.collectedStars.includes(starId)) return prev;
        return { ...prev, collectedStars: [...prev.collectedStars, starId] };
      });
    },
    [],
  );

  const discoverSecret = useCallback(
    (secretId: string) => {
      setProgress((prev) => {
        if (prev.discoveredSecrets.includes(secretId)) return prev;
        return { ...prev, discoveredSecrets: [...prev.discoveredSecrets, secretId] };
      });
      showToast('You found a quiet hidden note ✦');
    },
    [showToast],
  );

  const toggleSound = () => {
    if (soundPlaying) {
      soundEngine.pauseAmbient();
      setSoundPlaying(false);
    } else {
      soundEngine.setVolume(content.musicVolume ?? 0.45);
      soundEngine.startAmbient();
      setSoundPlaying(true);
    }
  };

  const resetStory = () => {
    setSunriseMode(false);
    setProgress({ ...INITIAL_PROGRESS, unlocked: isEmbedded });
    navigateChapter(1);
  };

  if (mode === 'live-demo') {
    const heroImg = config.photos[0]?.imageUrl;
    return (
      <div className="dy-scope relative overflow-hidden rounded-2xl border border-[#D8B87A]/45 bg-gradient-to-br from-[#310B18] via-[#4B1022] to-[#11152C] p-6 text-center shadow-md">
        <p className="font-typewriter text-[11px] uppercase tracking-[0.22em] text-[#D8B87A]">
          365 Days &amp; You · For {config.recipientName}
        </p>
        <h3 className="mt-2 font-script text-4xl text-[#FFF5E3]">
          For {config.recipientName} Only
        </h3>
        {heroImg && (
          <img
            src={heroImg}
            alt={config.photos[0]?.title}
            className="mx-auto mt-4 aspect-[4/3] max-w-[220px] rounded-sm border-2 border-[#D8B87A] bg-[#F5E9D3] object-cover p-1 shadow-lg -rotate-2"
          />
        )}
        <p className="mx-auto mt-4 max-w-sm font-editorial italic text-base leading-relaxed text-[#F5E9D3]/90">
          {config.introLines[1] || config.introLines[0]}
        </p>
        <p className="mt-3 font-hand text-2xl text-[#EABAC3]">— {config.senderName}</p>
      </div>
    );
  }

  const themeClass = getChapterThemePhase(currentChapter, sunriseMode);
  const particleMode: 'dust' | 'stars' | 'sunrise' = sunriseMode
    ? 'sunrise'
    : currentChapter >= 5
    ? 'stars'
    : 'dust';
  const progressPct = (currentChapter / TOTAL_CHAPTERS) * 100;

  const commonProps = {
    config,
    progress,
    mediaMap: {},
    onNext: () => navigateChapter(currentChapter + 1),
    onJumpToChapter: navigateChapter,
    onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => setProgress(updater),
    onCollectStar: collectStar,
    onDiscoverSecret: discoverSecret,
    onResetStory: resetStory,
    onEnableSound: () => {
      soundEngine.setVolume(content.musicVolume ?? 0.45);
      soundEngine.startAmbient();
      setSoundPlaying(true);
      setProgress((prev) => ({ ...prev, soundPreference: 'on' }));
    },
    onContinueQuietly: () => {
      soundEngine.pauseAmbient();
      setSoundPlaying(false);
      setProgress((prev) => ({ ...prev, soundPreference: 'quiet' }));
    },
  };

  const renderChapter = () => {
    switch (currentChapter) {
      case 1:
        return <Chapter01SecretDoor {...commonProps} />;
      case 2:
        return <Chapter02BeforeMidnight {...commonProps} />;
      case 3:
        return <Chapter03HeartCheckIn {...commonProps} />;
      case 4:
        return <Chapter05ReasonsAndPromises {...commonProps} />;
      case 5:
        return (
          <Chapter05PhotoMemories
            {...commonProps}
            shuffleEnabled={shuffleEnabled}
            polaroidDownloadEnabled={polaroidDownloadEnabled}
            isEditorOrPreview={isEmbedded}
          />
        );
      case 6:
        return <Chapter06OpenWhen {...commonProps} />;
      case 7:
        return <Chapter07WishLake {...commonProps} />;
      case 8:
      default:
        return (
          <Chapter08MidnightFinale
            {...commonProps}
            sunriseMode={sunriseMode}
            onSetSunriseMode={setSunriseMode}
          />
        );
    }
  };

  return (
    <div
      className={`dy-scope relative w-full overflow-x-hidden ${
        isEmbedded ? 'dy-embedded' : 'min-h-[100dvh]'
      }`}
    >
      {/* Top champagne-gold story progress hairline */}
      <div
        aria-hidden="true"
        className={`${isEmbedded ? 'relative' : 'fixed top-0'} inset-x-0 z-30 h-[3px] bg-[#D8B87A]/25 pointer-events-none`}
      >
        <div
          className="h-full bg-[#D8B87A] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Embedded clean single-line chapter switcher bar */}
      {isEmbedded ? (
        <div className="flex items-center justify-between gap-2 border-b border-[#D8B87A]/30 bg-[#1B0710] px-3 py-2">
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto hide-scrollbar">
            <button
              type="button"
              onClick={() => navigateChapter(currentChapter - 1)}
              disabled={currentChapter <= 1}
              aria-label="Previous chapter"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8B87A]/40 bg-[#310B18] text-[#FFF5E3] hover:bg-[#4B1022] disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            {CHAPTER_SHORT_LABELS.map((label, idx) => {
              const num = idx + 1;
              return (
                <button
                  key={label}
                  type="button"
                  title={label}
                  aria-label={`Chapter ${label}`}
                  onClick={() => navigateChapter(num)}
                  className={`h-8 shrink-0 rounded-full px-2.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                    num === currentChapter
                      ? 'bg-[#D8B87A] text-[#2C1A15]'
                      : 'bg-[#310B18] text-[#F5E9D3]/85 hover:bg-[#4B1022]'
                  }`}
                >
                  {String(num).padStart(2, '0')}
                </button>
              );
            })}
            <span className="ml-1.5 hidden truncate font-sans text-xs font-medium text-[#D8B87A] sm:inline">
              {CHAPTER_SHORT_LABELS[currentChapter - 1].slice(3)}
            </span>
            <button
              type="button"
              onClick={() => navigateChapter(currentChapter + 1)}
              disabled={currentChapter >= TOTAL_CHAPTERS}
              aria-label="Next chapter"
              className="ml-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8B87A]/40 bg-[#310B18] text-[#FFF5E3] hover:bg-[#4B1022] disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {content.musicEnabled !== false && (
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundPlaying ? 'Mute ambient music' : 'Play ambient music'}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[#D8B87A]/40 bg-[#310B18] px-3 text-[11px] font-medium text-[#FFF5E3] hover:bg-[#4B1022] whitespace-nowrap"
            >
              {soundPlaying ? (
                <Music className="h-3.5 w-3.5 text-[#D8B87A]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#F5E9D3]/70" />
              )}
              <span>{soundPlaying ? 'On' : 'Sound'}</span>
            </button>
          )}
        </div>
      ) : (
        /* Full-screen published floating counter, prev/next, & sound pill */
        <>
          <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
            <span className="font-typewriter text-xs text-[#FFF5E3] bg-[#1a0710]/80 border border-[#D8B87A]/40 px-3 py-1.5 rounded-full tabular-nums backdrop-blur-md">
              {String(currentChapter).padStart(2, '0')} / {String(TOTAL_CHAPTERS).padStart(2, '0')}
            </span>
            {content.musicEnabled !== false && (
              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundPlaying ? 'Mute ambient music' : 'Play ambient music'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1a0710]/80 hover:bg-[#2a0c1a] text-[#FFF5E3] border border-[#D8B87A]/40 text-xs font-typewriter backdrop-blur-md cursor-pointer"
              >
                {soundPlaying ? (
                  <Music className="w-3.5 h-3.5 text-[#D8B87A]" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#F5E9D3]/75" />
                )}
                <span>{soundPlaying ? 'Music On' : 'Sound'}</span>
              </button>
            )}
          </div>

          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 rounded-full bg-[#160710]/82 backdrop-blur-md border border-[#D8B87A]/35 px-3.5 py-2 shadow-xl">
            <button
              type="button"
              disabled={currentChapter <= 1}
              onClick={() => navigateChapter(currentChapter - 1)}
              className="inline-flex items-center gap-1 text-xs font-typewriter text-[#F5E9D3] hover:text-[#D8B87A] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <span className="font-hand text-lg text-[#D8B87A] whitespace-nowrap">
              {CHAPTER_SHORT_LABELS[currentChapter - 1]}
            </span>
            <button
              type="button"
              disabled={currentChapter >= TOTAL_CHAPTERS}
              onClick={() => navigateChapter(currentChapter + 1)}
              className="inline-flex items-center gap-1 text-xs font-typewriter text-[#F5E9D3] hover:text-[#D8B87A] disabled:opacity-35 cursor-pointer"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}

      {/* Main animated stage */}
      <div className={`dy-stage velvet-grain relative transition-colors duration-700 ${themeClass}`}>
        <AmbientParticles mode={particleMode} enabled={!isEmbedded || currentChapter >= 7} embedded={isEmbedded} />
        <div key={currentChapter} className="relative z-10 w-full animate-scene-enter">
          {renderChapter()}
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`${isEmbedded ? 'absolute' : 'fixed'} bottom-14 left-1/2 -translate-x-1/2 z-50 rounded-full border border-[#D8B87A] bg-[#2a0c1a]/95 px-4 py-2 font-hand text-lg text-[#FFF5E3] shadow-lg whitespace-nowrap`}
        >
          {toast}
        </div>
      )}

      {showAttribution && (
        <div className="bg-[#1a0710] py-2 text-center font-sans text-[11px] text-[#D8B87A]/75">
          Made with love on ForMyPerson
        </div>
      )}
    </div>
  );
}
