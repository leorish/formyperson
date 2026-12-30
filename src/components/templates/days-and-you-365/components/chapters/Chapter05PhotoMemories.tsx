import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Lock,
  RotateCw,
  Shuffle,
  Sparkles,
  Upload,
} from 'lucide-react';
import { MemoryPhotoFrame } from '../VintageArtwork';
import type { CuratedChapterProps } from './CuratedChapters01To04';
import { soundEngine } from '../../utils/soundEngine';
import { downloadDaysAndYouPolaroidPng } from '../../utils/polaroidExport';

interface Chapter05PhotoMemoriesProps extends CuratedChapterProps {
  shuffleEnabled?: boolean;
  polaroidDownloadEnabled?: boolean;
  isEditorOrPreview?: boolean;
  onPhotoUploaded?: (photoId: string, dataUrl: string) => void;
}

export const Chapter05PhotoMemories: React.FC<Chapter05PhotoMemoriesProps> = ({
  config,
  progress,
  mediaMap,
  shuffleEnabled = false,
  polaroidDownloadEnabled = false,
  isEditorOrPreview = false,
  onNext,
  onUpdateProgress,
  onCollectStar,
  onDiscoverSecret,
  onPhotoUploaded,
}) => {
  const photos = useMemo(() => config.photos.slice(0, 12), [config.photos]);
  const [orderedIds, setOrderedIds] = useState<string[]>(() => photos.map((p) => p.id));
  const [activeIdx, setActiveIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'favourites'>('all');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [savingPolaroidId, setSavingPolaroidId] = useState<string | null>(null);
  const [heartBurst, setHeartBurst] = useState(false);
  const [shuffledNotice, setShuffledNotice] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  // Sync order when photos are added/removed in the Studio
  useEffect(() => {
    const incomingIds = photos.map((p) => p.id);
    setOrderedIds((prev) => {
      const kept = prev.filter((id) => incomingIds.includes(id));
      const added = incomingIds.filter((id) => !kept.includes(id));
      return [...kept, ...added];
    });
  }, [photos]);

  const orderedPhotos = useMemo(() => {
    const map = new Map(photos.map((p) => [p.id, p]));
    const list = orderedIds.map((id) => map.get(id)).filter((p): p is typeof photos[number] => Boolean(p));
    return list.length ? list : photos;
  }, [photos, orderedIds]);

  const visiblePhotos =
    filterMode === 'favourites'
      ? orderedPhotos.filter((p) => progress.favoritePhotoIds.includes(p.id))
      : orderedPhotos;

  const safeIdx = Math.min(activeIdx, Math.max(0, visiblePhotos.length - 1));
  const activePhoto = visiblePhotos[safeIdx] || orderedPhotos[0];
  const isFav = activePhoto ? progress.favoritePhotoIds.includes(activePhoto.id) : false;

  const selectMemory = (index: number) => {
    soundEngine.playSfx('photo');
    setActiveIdx(index);
    setFlipped(false);
    setExportError(null);
    onUpdateProgress((prev) => {
      const nextExplored = prev.exploredConstellationMonths.includes(index)
        ? prev.exploredConstellationMonths
        : [...prev.exploredConstellationMonths, index];
      if (nextExplored.length >= 2 && !prev.collectedStars.includes(5)) {
        window.setTimeout(() => onCollectStar(5), 140);
      }
      return { ...prev, exploredConstellationMonths: nextExplored };
    });
  };

  const handleStep = (delta: number) => {
    if (visiblePhotos.length === 0) return;
    const next = (safeIdx + delta + visiblePhotos.length) % visiblePhotos.length;
    selectMemory(next);
  };

  const handleFlip = () => {
    soundEngine.playSfx('paper');
    setFlipped((f) => !f);
    onCollectStar(5);
  };

  const handleToggleFav = (photoId: string) => {
    soundEngine.playSfx('chime');
    const willBeFav = !progress.favoritePhotoIds.includes(photoId);
    if (willBeFav) {
      setHeartBurst(true);
      window.setTimeout(() => setHeartBurst(false), 850);
    }
    onUpdateProgress((prev) => {
      const exists = prev.favoritePhotoIds.includes(photoId);
      return {
        ...prev,
        favoritePhotoIds: exists
          ? prev.favoritePhotoIds.filter((id) => id !== photoId)
          : [...prev.favoritePhotoIds, photoId],
      };
    });
    onCollectStar(5);
  };

  const handleShuffle = () => {
    if (!shuffleEnabled || orderedPhotos.length <= 1) return;
    soundEngine.playSfx('chime');
    setOrderedIds((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      // Guarantee visible change when there are at least 2 photos
      if (next.length > 1 && next[0] === prev[0]) {
        [next[0], next[1]] = [next[1], next[0]];
      }
      return next;
    });
    setActiveIdx(0);
    setFlipped(false);
    setShuffledNotice(true);
    window.setTimeout(() => setShuffledNotice(false), 1800);
    onCollectStar(5);
  };

  const handleDownloadPolaroid = async (
    photo: typeof photos[number],
    indexNumber: number,
  ) => {
    if (!polaroidDownloadEnabled) return;
    setSavingPolaroidId(photo.id);
    setExportError(null);
    soundEngine.playSfx('chime');
    try {
      await downloadDaysAndYouPolaroidPng(photo, config.recipientName, indexNumber, mediaMap);
    } catch {
      setExportError('Could not export that image (CORS or unsupported photo).');
    } finally {
      setSavingPolaroidId(null);
    }
  };

  const handleDirectUpload = async (photoId: string, file?: File) => {
    if (!file || !onPhotoUploaded) return;
    setUploadingId(photoId);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      if (dataUrl) {
        onPhotoUploaded(photoId, dataUrl);
        soundEngine.playSfx('chime');
      }
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <section
      aria-label="Chapter 05: Our Sweetest Photo Memories"
      className="relative min-h-screen w-full flex flex-col items-center px-4 pt-20 pb-36 overflow-hidden"
    >
      {/* Soft ambient bokeh glow behind the scrapbook */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed dy-fixed-local top-28 left-10 w-56 h-56 rounded-full opacity-20 animate-candle"
        style={{ background: 'radial-gradient(circle, rgba(234,186,195,0.6), transparent 72%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed dy-fixed-local bottom-28 right-10 w-64 h-64 rounded-full opacity-20 animate-candle"
        style={{
          background: 'radial-gradient(circle, rgba(216,184,122,0.55), transparent 72%)',
          animationDelay: '1.3s',
        }}
      />

      <div className="relative z-10 w-full max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center animate-stagger-rise">
          <p className="font-typewriter text-xs tracking-[0.22em] text-[#D8B87A]">
            CHAPTER 05 · MEMORY SCRAPBOOK &amp; POLAROIDS ({photos.length}/12)
          </p>
          <h2 className="font-script text-5xl sm:text-6xl text-[#FFF5E3] mt-1">
            Our Sweetest Photo Memories
          </h2>
          <p className="font-editorial text-lg text-[#F5E9D3]/85 max-w-xl mx-auto mt-1">
            Tap any Polaroid to relive the moment, flip it over for the secret note inked on the back
            {polaroidDownloadEnabled ? ', or save printable Polaroid PNGs.' : '.'}
          </p>

          {/* Filter, Shuffle (₹25), & Hidden Camera Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <div
              role="group"
              aria-label="Filter photo memories"
              className="inline-flex items-center rounded-md bg-[#160a14]/70 border border-[#D8B87A]/35 p-1"
            >
              <button
                type="button"
                onClick={() => {
                  setFilterMode('all');
                  setActiveIdx(0);
                  setFlipped(false);
                }}
                className={`px-3 py-1.5 rounded text-xs font-typewriter transition-colors cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-[#D8B87A] text-[#2C1A15] font-bold'
                    : 'text-[#F5E9D3] hover:text-[#D8B87A]'
                }`}
              >
                All Memories ({photos.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterMode('favourites');
                  setActiveIdx(0);
                  setFlipped(false);
                }}
                className={`px-3 py-1.5 rounded text-xs font-typewriter transition-colors cursor-pointer ${
                  filterMode === 'favourites'
                    ? 'bg-[#D8B87A] text-[#2C1A15] font-bold'
                    : 'text-[#F5E9D3] hover:text-[#D8B87A]'
                }`}
              >
                Favourites ({progress.favoritePhotoIds.length})
              </button>
            </div>

            {/* Premium ₹25 Shuffle Memories Control */}
            {shuffleEnabled ? (
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#D8B87A] bg-[#4B1022]/90 hover:bg-[#66162E] text-xs font-typewriter text-[#FFF5E3] shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#D8B87A]" />
                <span>{shuffledNotice ? 'Shuffled ✦' : 'Shuffle Memories'}</span>
              </button>
            ) : isEditorOrPreview ? (
              <span
                title="Enable Shuffle Memories add-on (₹25) in the Chapter 05 editor"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-dashed border-[#D8B87A]/35 bg-[#1a0b16]/50 text-[11px] font-typewriter text-[#D8B87A]/75"
              >
                <Lock className="w-3 h-3" />
                <span>Shuffle · ₹25 add-on</span>
              </span>
            ) : null}

            {/* Premium ₹75 Polaroid Download Status (only in editor/preview when locked) */}
            {!polaroidDownloadEnabled && isEditorOrPreview && (
              <span
                title="Enable Polaroid Download add-on (₹75) in the Chapter 05 editor"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-dashed border-[#D8B87A]/35 bg-[#1a0b16]/50 text-[11px] font-typewriter text-[#D8B87A]/75"
              >
                <Lock className="w-3 h-3" />
                <span>Save PNG · ₹75 add-on</span>
              </span>
            )}

            {/* Hidden Discovery #4: Vintage Camera Glint */}
            <button
              type="button"
              onClick={() => onDiscoverSecret('stolen_photograph')}
              aria-label="Vintage camera charm — tap for a hidden photography note"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#D8B87A]/30 bg-[#1a0b16]/65 text-xs font-hand text-[#EABAC3] hover:border-[#D8B87A] hover:text-[#FFF5E3] transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-[#D8B87A]" />
              <span>behind the lens ♡</span>
            </button>
          </div>
        </div>

        {exportError && (
          <p className="text-center font-typewriter text-xs text-[#EABAC3]" role="alert">
            {exportError}
          </p>
        )}

        {/* Empty favourites gentle fallback */}
        {visiblePhotos.length === 0 ? (
          <div className="max-w-lg mx-auto paper-card rounded-xl border-2 border-[#D8B87A]/80 p-8 text-center animate-paper-unfold">
            <p className="font-hand text-3xl text-[#4B1022]">
              No favourite memories pinned yet ♡
            </p>
            <p className="font-editorial text-lg text-[#5C4034] mt-2">
              Tap the little heart on any Polaroid to save it here and echo it in your final letter.
            </p>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className="mt-5 px-5 py-2 rounded-md bg-[#4B1022] text-[#FFF5E3] font-editorial font-semibold cursor-pointer"
            >
              View all memories
            </button>
          </div>
        ) : (
          <>
            {/* MAIN ANIMATED 3D SPOTLIGHT POLAROID STAGE */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
              {/* Spotlight 3D Flippable Polaroid */}
              <div className="lg:col-span-7 perspective-1000 relative">
                {heartBurst && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
                  >
                    {[
                      { tx: '-65px', ty: '-52px' },
                      { tx: '68px', ty: '-48px' },
                      { tx: '-42px', ty: '-76px' },
                      { tx: '45px', ty: '-72px' },
                      { tx: '0px', ty: '-85px' },
                    ].map((c, i) => (
                      <span
                        key={i}
                        style={{ '--tx': c.tx, '--ty': c.ty } as React.CSSProperties}
                        className="absolute text-2xl text-[#EABAC3] animate-confetti-pop"
                      >
                        ♡
                      </span>
                    ))}
                  </div>
                )}

                <div
                  key={activePhoto.id}
                  className={`relative w-full max-w-[520px] mx-auto preserve-3d transition-transform duration-700 ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* FRONT OF POLAROID */}
                  <article
                    className={`backface-hidden relative paper-card rounded-xl border-2 border-[#D8B87A]/90 p-5 sm:p-6 shadow-2xl flex flex-col justify-between animate-paper-unfold ${
                      flipped ? 'pointer-events-none' : ''
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="tape-strip absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 -rotate-1"
                    />

                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-typewriter text-[#684737] mb-3">
                        <span>
                          MEMORY {String(safeIdx + 1).padStart(2, '0')} OF{' '}
                          {String(visiblePhotos.length).padStart(2, '0')}
                        </span>
                        <span>{activePhoto.date}</span>
                      </div>

                      <div className="bg-[#FFF9F3] p-2.5 pb-4 rounded border border-[#684737]/20 shadow-inner">
                        <MemoryPhotoFrame
                          photo={activePhoto}
                          mediaMap={mediaMap}
                          className="w-full aspect-[4/3] rounded-sm"
                        />
                        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                          <p className="font-hand text-2xl text-[#4B1022] leading-tight">
                            {activePhoto.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleToggleFav(activePhoto.id)}
                            aria-label={isFav ? 'Remove favourite memory' : 'Save favourite memory'}
                            className={`inline-flex items-center gap-1 text-xs font-typewriter cursor-pointer transition-transform hover:scale-105 ${
                              isFav ? 'text-[#77182D] font-bold' : 'text-[#684737] hover:text-[#77182D]'
                            }`}
                          >
                            <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                            <span>{isFav ? 'Saved' : 'Favourite'}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#684737]/20 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleFlip}
                        className="inline-flex items-center gap-1.5 text-sm font-editorial font-semibold text-[#77182D] underline hover:text-[#4B1022] cursor-pointer"
                      >
                        <RotateCw className="w-4 h-4" />
                        Flip for handwritten note
                      </button>

                      <div className="flex items-center gap-3">
                        {polaroidDownloadEnabled && (
                          <button
                            type="button"
                            disabled={savingPolaroidId === activePhoto.id}
                            onClick={() => void handleDownloadPolaroid(activePhoto, safeIdx + 1)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#4B1022] hover:bg-[#66162E] px-3 py-1.5 text-xs font-typewriter text-[#FFF5E3] transition-colors cursor-pointer disabled:opacity-60"
                          >
                            <Download className="w-3.5 h-3.5 text-[#D8B87A]" />
                            <span>
                              {savingPolaroidId === activePhoto.id ? 'Saving...' : 'Save Polaroid'}
                            </span>
                          </button>
                        )}

                        {onPhotoUploaded && (
                          <label className="inline-flex items-center gap-1.5 text-xs font-typewriter text-[#5C4034] hover:text-[#4B1022] underline cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            {uploadingId === activePhoto.id ? 'Saving...' : 'Replace'}
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => handleDirectUpload(activePhoto.id, e.target.files?.[0])}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  </article>

                  {/* BACK OF POLAROID (SECRET HANDWRITTEN MEMORY) */}
                  <article
                    className={`backface-hidden rotate-y-180 absolute inset-0 paper-card rounded-xl border-2 border-[#D8B87A] p-7 sm:p-9 shadow-2xl flex flex-col justify-between text-center ${
                      !flipped ? 'pointer-events-none' : ''
                    }`}
                  >
                    <p className="font-typewriter text-xs tracking-[0.22em] text-[#77182D]">
                      WRITTEN ON THE BACK · {activePhoto.date.toUpperCase()}
                    </p>
                    <div className="space-y-4 my-auto">
                      <span className="text-3xl text-[#D8B87A] inline-block animate-heartbeat">
                        ♡
                      </span>
                      <p className="font-hand text-3xl sm:text-4xl text-[#4B1022] leading-snug">
                        &ldquo;{activePhoto.backNote || activePhoto.caption}&rdquo;
                      </p>
                      <p className="font-editorial italic text-lg text-[#5C4034]">
                        {activePhoto.caption}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleFlip}
                      className="mx-auto px-5 py-2 rounded-md bg-[#4B1022] hover:bg-[#66162E] text-[#FFF5E3] text-sm font-editorial font-semibold cursor-pointer"
                    >
                      ← Turn Polaroid back
                    </button>
                  </article>
                </div>
              </div>

              {/* Right Column: Story Caption & Memory Controls */}
              <div className="lg:col-span-5 space-y-5 animate-stagger-rise">
                <div className="rounded-xl border border-[#D8B87A]/40 bg-[#1a0a16]/70 backdrop-blur-sm p-6 space-y-4 shadow-xl">
                  <p className="font-typewriter text-[11px] tracking-[0.22em] text-[#D8B87A]">
                    WHY THIS MEMORY STAYS WITH ME
                  </p>
                  <h3 className="font-display text-3xl text-[#FFF5E3] font-semibold leading-snug">
                    {activePhoto.title}
                  </h3>
                  <p className="font-editorial italic text-xl text-[#F5E9D3]/92 leading-relaxed">
                    &ldquo;{activePhoto.caption}&rdquo;
                  </p>
                  <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#D8B87A]/20">
                    <button
                      type="button"
                      onClick={() => handleStep(-1)}
                      aria-label="Previous memory photo"
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-[#D8B87A]/40 text-xs font-typewriter text-[#FFF5E3] hover:bg-white/10 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev photo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStep(1)}
                      aria-label="Next memory photo"
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md bg-[#D8B87A] hover:bg-[#ebd09c] text-xs font-typewriter text-[#2C1A15] font-bold cursor-pointer"
                    >
                      Next photo <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="font-hand text-2xl text-[#EABAC3] text-center lg:text-left">
                  Tip: Tap any favourite heart and I will mention that memory in your final 2027 letter ♡
                </p>
              </div>
            </div>

            {/* ANIMATED SCRAPBOOK POLAROID WALL STRIP (SUPPORTS UP TO 12 PHOTOS) */}
            <div>
              <p className="font-typewriter text-xs tracking-[0.2em] text-[#D8B87A]/90 text-center mb-4">
                PINNED MEMORY STRIP · {visiblePhotos.length} OF 12 · TAP ANY POLAROID TO FOCUS
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {visiblePhotos.map((photo, idx) => {
                  const isCurrent = photo.id === activePhoto.id;
                  const saved = progress.favoritePhotoIds.includes(photo.id);
                  const tiltClass =
                    idx % 3 === 0
                      ? '-rotate-2'
                      : idx % 3 === 1
                      ? 'rotate-2'
                      : '-rotate-1';
                  return (
                    <div
                      key={photo.id}
                      style={{ animationDelay: `${Math.min(idx, 8) * 65}ms` }}
                      className={`animate-stagger-rise group relative bg-[#F5E9D3] p-2 pb-3 rounded-md border-2 text-left transition-all duration-300 hover:rotate-0 hover:-translate-y-2 shadow-lg ${tiltClass} ${
                        isCurrent
                          ? 'border-[#D8B87A] ring-2 ring-[#FFF3D1]/70 rotate-0 -translate-y-1.5 shadow-[0_14px_30px_rgba(216,184,122,0.35)]'
                          : 'border-[#B68D4C]/45 opacity-90 hover:opacity-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectMemory(idx)}
                        className="w-full text-left cursor-pointer"
                      >
                        <MemoryPhotoFrame
                          photo={photo}
                          mediaMap={mediaMap}
                          className="w-full aspect-[4/3] rounded-xs"
                        />
                        <div className="mt-1.5 flex items-center justify-between gap-1">
                          <span className="font-hand text-base text-[#4B1022] truncate leading-tight">
                            {photo.title}
                          </span>
                          {saved && (
                            <Heart
                              className="w-3.5 h-3.5 text-[#77182D] shrink-0"
                              fill="currentColor"
                              aria-label="Saved favourite"
                            />
                          )}
                        </div>
                      </button>

                      {polaroidDownloadEnabled && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleDownloadPolaroid(photo, idx + 1);
                          }}
                          disabled={savingPolaroidId === photo.id}
                          aria-label={`Save Polaroid PNG for ${photo.title}`}
                          className="mt-1.5 flex w-full items-center justify-center gap-1 rounded bg-[#4B1022]/90 py-1 text-[10px] font-typewriter text-[#FFF5E3] hover:bg-[#66162E] cursor-pointer disabled:opacity-60"
                        >
                          <Download className="w-3 h-3 text-[#D8B87A]" />
                          <span>{savingPolaroidId === photo.id ? '...' : 'Save PNG'}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <div className="text-center pt-3">
          <button
            type="button"
            onClick={() => {
              onCollectStar(5);
              onNext();
            }}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-md bg-[#D8B87A] hover:bg-[#ebd09c] text-[#2C1A15] font-editorial text-lg font-semibold transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Open When Your Heart Needs Me →
          </button>
        </div>
      </div>
    </section>
  );
};
