import React, { useEffect, useMemo, useRef, useState } from 'react';
import { COLLECTIBLE_STARS, FINAL_TEN_SECONDS } from '../../data/defaultConfig';
import type { ScratchReward } from '../../types/story';
import {
  buildPersonalizedFinalAdditions,
  computeCountdown,
  interpolateTemplate,
} from '../../utils/storyLogic';
import {
  downloadCouponImage,
  downloadNewYearKeepsake,
  downloadWishImage,
} from '../../utils/exportHelpers';
import { CrescentMoonSvg } from '../VintageArtwork';
import type { CuratedChapterProps } from './CuratedChapters01To04';
import {
  Bookmark,
  Download,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

// =========================================================================
// CHAPTER 05 — LITTLE REASONS & GOLDEN PROMISES (ANIMATED JAR + SCRATCH CARDS)
// =========================================================================
const ScratchCardAnimated: React.FC<{
  reward: ScratchReward;
  recipientName: string;
  revealed: boolean;
  onReveal: () => void;
}> = ({ reward, recipientName, revealed, onReveal }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef(0);
  const [justPopped, setJustPopped] = useState(false);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = 360);
    const h = (canvas.height = 195);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#C8A464');
    grad.addColorStop(0.45, '#F0D9A3');
    grad.addColorStop(0.75, '#B8914E');
    grad.addColorStop(1, '#E2C58A');
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 150; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,249,243,0.48)' : 'rgba(104,71,55,0.22)';
      ctx.fillRect((i * 73) % w, (i * 41) % h, 2, 2);
    }

    ctx.fillStyle = '#4B1022';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(reward.code, w / 2, h / 2 - 12);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Scratch gently to unveil ♡', w / 2, h / 2 + 18);
  }, [revealed, reward.code]);

  const triggerReveal = () => {
    setJustPopped(true);
    onReveal();
    window.setTimeout(() => setJustPopped(false), 950);
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    strokesRef.current += 1;
    if (strokesRef.current % 8 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const total = data.length / 4;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] === 0) cleared++;
      }
      if (cleared / (total / 4) >= 0.48) {
        triggerReveal();
      }
    }
  };

  return (
    <div className="relative paper-card rounded-lg border-2 border-[#77182D]/65 p-4 flex flex-col justify-between shadow-xl transition-transform duration-300 hover:-translate-y-1">
      {/* Confetti star burst on reveal */}
      {justPopped && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center z-30">
          {[
            { tx: '-60px', ty: '-55px' },
            { tx: '65px', ty: '-50px' },
            { tx: '-70px', ty: '20px' },
            { tx: '72px', ty: '18px' },
            { tx: '0px', ty: '-68px' },
          ].map((c, idx) => (
            <span
              key={idx}
              style={{ '--tx': c.tx, '--ty': c.ty } as React.CSSProperties}
              className="absolute text-xl text-[#D8B87A] animate-confetti-pop"
            >
              ✦
            </span>
          ))}
        </div>
      )}

      <div className="relative h-44 rounded overflow-hidden border border-[#B68D4C]/55 bg-[#FFF9F3] flex flex-col items-center justify-center p-4 text-center">
        <p className="font-typewriter text-[10px] tracking-widest text-[#684737] mb-1">
          {reward.code}
        </p>
        <h4 className="font-display text-lg text-[#4B1022] font-semibold leading-snug">
          {reward.title}
        </h4>
        <p className="font-editorial italic text-sm text-[#5C4034] mt-1">{reward.subtitle}</p>

        {!revealed && (
          <canvas
            ref={canvasRef}
            data-testid={`scratch-canvas-${reward.id}`}
            onPointerDown={(e) => {
              drawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (drawingRef.current) scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawingRef.current = false;
            }}
            onPointerLeave={() => {
              drawingRef.current = false;
            }}
            className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
          />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        {revealed ? (
          <>
            <span className="font-hand text-lg text-[#77182D] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Unlocked!
            </span>
            <button
              type="button"
              onClick={() => downloadCouponImage(reward, recipientName)}
              className="inline-flex items-center gap-1 text-xs font-typewriter text-[#4B1022] underline hover:text-[#77182D] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Save keepsake
            </button>
          </>
        ) : (
          <>
            <span className="font-typewriter text-[11px] text-[#684737]">Rub foil gently</span>
            <button
              type="button"
              onClick={triggerReveal}
              className="text-xs font-typewriter text-[#77182D] underline hover:text-[#4B1022] cursor-pointer"
            >
              Tap to reveal
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export const Chapter05ReasonsAndPromises: React.FC<CuratedChapterProps> = ({
  config,
  progress,
  onNext,
  onUpdateProgress,
  onCollectStar,
  onDiscoverSecret,
}) => {
  const [activeNoteIdx, setActiveNoteIdx] = useState<number>(0);
  const notes = config.appreciationNotes;

  const drawNextNote = () => {
    soundEngine.playSfx('paper');
    const nextIdx = (activeNoteIdx + 1) % notes.length;
    setActiveNoteIdx(nextIdx);
    onUpdateProgress((prev) => ({
      ...prev,
      openedNotes: prev.openedNotes.includes(nextIdx)
        ? prev.openedNotes
        : [...prev.openedNotes, nextIdx],
    }));
    onCollectStar(4);
  };

  const handleRevealCard = (id: string) => {
    soundEngine.playSfx('chime');
    onUpdateProgress((prev) => ({
      ...prev,
      scratchedCards: prev.scratchedCards.includes(id)
        ? prev.scratchedCards
        : [...prev.scratchedCards, id],
    }));
    onCollectStar(4);
  };

  return (
    <section
      aria-label="Chapter 04: Little Reasons and Golden Promises"
      className="relative min-h-screen w-full flex flex-col items-center px-4 pt-20 pb-36"
    >
      <div className="w-full max-w-5xl mx-auto space-y-10">
        <div className="text-center animate-stagger-rise">
          <p className="font-typewriter text-xs tracking-[0.22em] text-[#D8B87A]">
            CHAPTER 04 · SWEET NOTES &amp; 2027 PROMISES
          </p>
          <h2 className="font-script text-5xl sm:text-6xl text-[#FFF5E3] mt-1">
            Little Reasons &amp; Golden Promises
          </h2>
          <p className="font-editorial text-lg text-[#F5E9D3]/85 mt-1">
            Pull a folded note from the glowing jar, then scratch away the champagne foil below.
          </p>
        </div>

        {/* Enchanted Appreciation Jar */}
        <div className="max-w-2xl mx-auto rounded-2xl border-2 border-[#D8B87A]/60 bg-gradient-to-b from-[#4B1022]/55 via-[#2a0a16]/75 to-[#1f0610]/85 p-6 sm:p-8 shadow-2xl relative">
          {/* Hidden Discovery #4: Tiny Gilded Heart on Lid */}
          <button
            type="button"
            onClick={() => onDiscoverSecret('hidden_heart')}
            aria-label="Tiny gilded heart resting on top of the jar"
            className="absolute -top-4 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#4B1022] border-2 border-[#D8B87A] text-[#FFF3D1] flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform"
          >
            <span className="inline-block animate-heartbeat">♡</span>
          </button>

          <div
            key={activeNoteIdx}
            className="paper-card rounded-lg border border-[#D8B87A] p-6 sm:p-7 text-center animate-paper-unfold"
          >
            <p className="font-typewriter text-[11px] tracking-[0.2em] text-[#684737]">
              SWEET REASON {String(activeNoteIdx + 1).padStart(2, '0')} OF {notes.length}
            </p>
            <p className="font-hand text-3xl sm:text-4xl text-[#4B1022] leading-snug my-4">
              &ldquo;{notes[activeNoteIdx]}&rdquo;
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={drawNextNote}
                className="px-6 py-2.5 rounded-md bg-[#4B1022] hover:bg-[#66162E] text-[#FFF5E3] font-editorial text-lg font-semibold transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                Unfold another sweet reason ✦
              </button>
            </div>
          </div>
        </div>

        {/* 4 Tactile Golden Scratch Cards */}
        <div>
          <h3 className="font-hand text-3xl text-center text-[#EABAC3] mb-5">
            Four Golden Promises Waiting For Us in 2027
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {config.scratchRewards.map((reward) => (
              <ScratchCardAnimated
                key={reward.id}
                reward={reward}
                recipientName={config.recipientName}
                revealed={progress.scratchedCards.includes(reward.id)}
                onReveal={() => handleRevealCard(reward.id)}
              />
            ))}
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onNext}
            className="px-7 py-3 rounded-md bg-[#D8B87A] hover:bg-[#ebd09c] text-[#2C1A15] font-editorial text-lg font-semibold transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            Open Our Photo Memories →
          </button>
        </div>
      </div>
    </section>
  );
};

// =========================================================================
// CHAPTER 06 — OPEN WHEN YOUR HEART NEEDS ME (5 ANIMATED ENVELOPES)
// =========================================================================
const STATIONERY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  ivory: { bg: 'bg-[#F5E9D3]', text: 'text-[#4B1022]', border: 'border-[#C8A66D]' },
  'dusty-pink': { bg: 'bg-[#EED2D8]', text: 'text-[#4B1022]', border: 'border-[#C48292]' },
  burgundy: { bg: 'bg-[#5B172B]', text: 'text-[#FFF5E3]', border: 'border-[#D8B87A]' },
  'faded-blue': { bg: 'bg-[#D7DFE8]', text: 'text-[#1E2B44]', border: 'border-[#8C9FB5]' },
};

export const Chapter06OpenWhen: React.FC<CuratedChapterProps> = ({
  config,
  progress,
  mediaMap,
  onNext,
  onUpdateProgress,
  onCollectStar,
  onDiscoverSecret,
}) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const [sealClicks, setSealClicks] = useState<Record<string, number>>({});
  const [showSecretSealLetter, setShowSecretSealLetter] = useState(false);

  const activeLetter = config.letters.find((l) => l.id === openId) || null;
  const activeVoice = config.voiceNotes.find((v) => v.chapter === 6 || v.chapter === 5 || v.chapter === 11);

  const handleOpenEnvelope = (id: string) => {
    soundEngine.playSfx('envelope');
    setOpenId(id);
    onUpdateProgress((prev) => ({
      ...prev,
      openedEnvelopes: prev.openedEnvelopes.includes(id)
        ? prev.openedEnvelopes
        : [...prev.openedEnvelopes, id],
    }));
    onCollectStar(6);
  };

  const handleWaxSealClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const count = (sealClicks[id] || 0) + 1;
    setSealClicks((prev) => ({ ...prev, [id]: count }));
    if (count >= 2) {
      soundEngine.playSfx('chime');
      setShowSecretSealLetter(true);
      onDiscoverSecret('double_wax_seal');
    } else {
      handleOpenEnvelope(id);
    }
  };

  const toggleBookmark = (id: string) => {
    onUpdateProgress((prev) => {
      const exists = prev.bookmarkedEnvelopes.includes(id);
      return {
        ...prev,
        bookmarkedEnvelopes: exists
          ? prev.bookmarkedEnvelopes.filter((x) => x !== id)
          : [...prev.bookmarkedEnvelopes, id],
      };
    });
  };

  return (
    <section
      aria-label="Chapter 06: Open When Your Heart Needs Me"
      className="relative min-h-screen w-full flex flex-col items-center px-4 pt-20 pb-36"
    >
      <div className="w-full max-w-5xl mx-auto">
        <div className="text-center mb-8 animate-stagger-rise">
          <p className="font-typewriter text-xs tracking-[0.22em] text-[#D8B87A]">
            CHAPTER 06 · FIVE SEALED ENVELOPES FOR EVERY MOOD
          </p>
          <h2 className="font-script text-5xl sm:text-6xl text-[#FFF5E3] mt-1">
            Open When Your Heart Needs Me
          </h2>
          <p className="font-editorial text-lg text-[#F5E9D3]/85 mt-1">
            Tap any envelope to lift the letter inside — or tap a crimson wax seal twice for a hidden note.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {config.letters.map((letter, idx) => {
            const st = STATIONERY_STYLES[letter.stationery] || STATIONERY_STYLES.ivory;
            const isOpened = progress.openedEnvelopes.includes(letter.id);
            const isBookmarked = progress.bookmarkedEnvelopes.includes(letter.id);
            return (
              <div
                key={letter.id}
                style={{ animationDelay: `${idx * 80}ms` }}
                className={`animate-stagger-rise relative rounded-lg border-2 ${st.bg} ${st.border} p-5 shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between min-h-[178px]`}
              >
                <svg
                  viewBox="0 0 300 60"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 w-full h-14 opacity-25"
                >
                  <polyline
                    points="0,0 150,52 300,0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className={st.text}
                  />
                </svg>

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <span className={`font-typewriter text-[10px] opacity-75 ${st.text}`}>
                    {isOpened ? 'OPENED · KEEP CLOSE' : 'WAX-SEALED LETTER'}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(letter.id)}
                    aria-label={isBookmarked ? `Remove bookmark on ${letter.label}` : `Bookmark ${letter.label}`}
                    className={`p-1 rounded cursor-pointer ${st.text}`}
                  >
                    <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenEnvelope(letter.id)}
                  className={`relative z-10 my-3 text-left font-hand text-3xl leading-snug cursor-pointer bg-transparent border-0 p-0 ${st.text}`}
                >
                  {letter.label}
                </button>

                <div className="relative z-10 flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={(e) => handleWaxSealClick(e, letter.id)}
                    aria-label={`Red wax seal on ${letter.label}`}
                    className="w-10 h-10 rounded-full bg-[#77182D] border-2 border-[#D8B87A] text-[#FFF5E3] font-script text-lg shadow-md hover:scale-110 transition-transform cursor-pointer flex items-center justify-center"
                  >
                    ♡
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEnvelope(letter.id)}
                    className={`text-xs font-typewriter underline cursor-pointer ${st.text}`}
                  >
                    Unfold letter →
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Unfolded Letter Modal */}
        {activeLetter && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeLetter.label}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            <div className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto paper-card rounded-xl border-2 border-[#D8B87A] p-7 sm:p-10 animate-envelope-lift">
              <button
                type="button"
                onClick={() => setOpenId(null)}
                aria-label="Close letter"
                className="absolute top-4 right-4 p-2 rounded-full text-[#4B1022] hover:bg-[#684737]/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <p className="font-typewriter text-xs tracking-[0.2em] text-[#684737]">
                UNFOLDED WITH LOVE
              </p>
              <h3 className="font-script text-4xl sm:text-5xl text-[#4B1022] mt-1 mb-5">
                {activeLetter.label}
              </h3>
              <div className="font-editorial text-xl text-[#2C1A15] leading-relaxed whitespace-pre-line">
                {activeLetter.body}
              </div>

              {activeVoice && (activeVoice.src || (activeVoice.mediaKey && mediaMap[activeVoice.mediaKey])) && (
                <div className="mt-6 pt-4 border-t border-[#684737]/20">
                  <p className="font-typewriter text-xs text-[#684737] mb-2">
                    VOICE NOTE · {activeVoice.label}
                  </p>
                  <audio
                    controls
                    src={activeVoice.mediaKey ? mediaMap[activeVoice.mediaKey] : activeVoice.src}
                    onPlay={() => soundEngine.setDucked(true)}
                    onPause={() => soundEngine.setDucked(false)}
                    onEnded={() => soundEngine.setDucked(false)}
                    className="w-full"
                  />
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-[#684737]/20 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeLetter.id)}
                  className="text-sm font-editorial underline text-[#77182D] cursor-pointer"
                >
                  {progress.bookmarkedEnvelopes.includes(activeLetter.id)
                    ? 'Bookmarked ✓'
                    : 'Bookmark letter'}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  className="px-5 py-2 rounded bg-[#4B1022] text-[#FFF5E3] font-editorial cursor-pointer"
                >
                  Fold back gently
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Double-Tap Secret Wax Seal Letter */}
        {showSecretSealLetter && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Extra secret letter beneath the wax seal"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            <div className="relative w-full max-w-lg paper-card rounded-xl border-2 border-[#D8B87A] p-7 text-center animate-envelope-lift">
              <p className="font-typewriter text-xs tracking-[0.2em] text-[#77182D]">
                HIDDEN DISCOVERY · BENEATH THE WAX SEAL
              </p>
              <h3 className="font-script text-4xl text-[#4B1022] mt-2 mb-4">
                An Extra Whisper Just For You
              </h3>
              <p className="font-editorial italic text-xl text-[#2C1A15] leading-relaxed">
                {config.extraSecretLetter}
              </p>
              <button
                type="button"
                onClick={() => setShowSecretSealLetter(false)}
                className="mt-6 px-5 py-2 rounded bg-[#4B1022] text-[#FFF5E3] font-editorial cursor-pointer"
              >
                Keep close ♡
              </button>
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={onNext}
            className="px-7 py-3 rounded-md bg-[#D8B87A] hover:bg-[#ebd09c] text-[#2C1A15] font-editorial text-lg font-semibold transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            Send a Lantern Into 2027 →
          </button>
        </div>
      </div>
    </section>
  );
};

// =========================================================================
// CHAPTER 07 — SEND A LANTERN INTO 2027 (ANIMATED MIDNIGHT LAKE)
// =========================================================================
export const Chapter07WishLake: React.FC<CuratedChapterProps> = ({
  config,
  progress,
  onNext,
  onUpdateProgress,
  onCollectStar,
}) => {
  const [wishInput, setWishInput] = useState(progress.releasedWish);
  const [released, setReleased] = useState(Boolean(progress.releasedWish));

  const handleRelease = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = wishInput.trim();
    if (!cleaned) return;
    soundEngine.playSfx('chime');
    setReleased(true);
    onCollectStar(7);
    onUpdateProgress((prev) => ({
      ...prev,
      releasedWish: cleaned,
      wishSaved: true,
    }));
  };

  return (
    <section
      aria-label="Chapter 07: Send a Lantern Into 2027"
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 pt-20 pb-36 overflow-hidden"
    >
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-6 animate-stagger-rise">
          <p className="font-typewriter text-xs tracking-[0.22em] text-[#D8B87A]">
            CHAPTER 07 · MIDNIGHT WISHING LAKE
          </p>
          <h2 className="font-script text-5xl sm:text-6xl text-[#FFF5E3] mt-1">
            Send a Lantern Into 2027
          </h2>
          <p className="font-editorial italic text-xl sm:text-2xl text-[#F5E9D3]/90 max-w-xl mx-auto mt-2">
            &ldquo;If midnight granted your heart one quiet, shining wish for 2027, what would you
            whisper into the sky?&rdquo;
          </p>
        </div>

        <div className="relative rounded-xl overflow-hidden border border-[#D8B87A]/45 bg-gradient-to-b from-[#080C20] via-[#151D44] to-[#0A0F26] shadow-2xl p-6 sm:p-10">
          {/* Glowing Moon */}
          <div className="absolute top-6 right-8 opacity-90 animate-float-slow">
            <CrescentMoonSvg className="w-16 h-16" glowing />
          </div>

          {/* Ambient Floating Background Paper Lanterns */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {[
              { left: '14%', delay: '0s', scale: 0.72 },
              { left: '28%', delay: '2.6s', scale: 0.56 },
              { left: '72%', delay: '1.4s', scale: 0.65 },
              { left: '84%', delay: '4.1s', scale: 0.52 },
            ].map((lt, idx) => (
              <div
                key={idx}
                style={{ left: lt.left, animationDelay: lt.delay }}
                className="absolute bottom-24 animate-lantern-bg"
              >
                <div
                  style={{ transform: `scale(${lt.scale})` }}
                  className="w-9 h-12 rounded-t-xl rounded-b-md bg-gradient-to-b from-[#FFF3D1] to-[#D89458] shadow-[0_0_24px_rgba(242,201,125,0.75)] opacity-75"
                />
              </div>
            ))}
          </div>

          {/* Lake & Main Rising Lantern */}
          <div className="relative h-60 sm:h-68 flex flex-col items-center justify-end pb-8 overflow-hidden">
            <svg
              viewBox="0 0 800 180"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-36"
              aria-hidden="true"
            >
              <path d="M0 90 Q180 42 400 84 Q620 120 800 72 L800 120 L0 120 Z" fill="#0D122C" />
              <rect x="0" y="116" width="800" height="64" fill="#080C1F" />
              <ellipse
                cx="400"
                cy="144"
                rx={released ? '96' : '48'}
                ry="8"
                fill="#D8B87A"
                className="animate-water-ripple"
                style={{ transformOrigin: '400px 144px' }}
              />
              <ellipse
                cx="400"
                cy="160"
                rx="54"
                ry="4"
                fill="#FFF3D1"
                className="animate-water-ripple"
                style={{ transformOrigin: '400px 160px', animationDelay: '1.1s' }}
              />
            </svg>

            <div
              className={`relative z-10 flex flex-col items-center transition-all duration-[2200ms] ease-out ${
                released ? '-translate-y-20 scale-80' : 'translate-y-0 scale-100 animate-float-slow'
              }`}
            >
              <div className="w-28 h-32 rounded-t-[30px] rounded-b-xl bg-gradient-to-b from-[#FFF3D1] via-[#F2C97D] to-[#C97B48] border border-[#FFF9F3]/85 shadow-[0_0_52px_rgba(242,201,125,0.9)] flex items-center justify-center p-3 text-center">
                <span className="font-hand text-base text-[#4B1022] leading-tight line-clamp-3">
                  {wishInput.trim() || 'Your wish glows here'}
                </span>
              </div>
              <div className="w-11 h-1.5 bg-[#684737] rounded-full mt-0.5" />
            </div>
          </div>

          {released ? (
            <div className="relative z-10 mt-4 text-center space-y-4 animate-paper-unfold">
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#FFF5E3]">
                &ldquo;Watch it rise — I hope the universe listens with both hands open tonight.&rdquo;
              </p>
              <p className="font-hand text-2xl text-[#D8B87A]">
                Floating toward 2027: &ldquo;{wishInput.trim()}&rdquo;
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => downloadWishImage(wishInput.trim(), config.recipientName)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md border border-[#D8B87A]/70 text-[#FFF5E3] font-editorial hover:bg-white/10 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Save wish keepsake
                </button>
                <button
                  type="button"
                  onClick={() => setReleased(false)}
                  className="px-4 py-2.5 rounded-md text-sm font-typewriter underline text-[#F5E9D3]/80 cursor-pointer"
                >
                  Release another wish
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="px-7 py-2.5 rounded-md bg-[#D8B87A] hover:bg-[#ebd09c] text-[#2C1A15] font-editorial text-lg font-semibold cursor-pointer"
                >
                  Step Into 2027 Celebration →
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRelease} className="relative z-10 mt-4 max-w-xl mx-auto space-y-4">
              <label htmlFor="wish-textarea" className="sr-only">
                Write your wish for 2027
              </label>
              <textarea
                id="wish-textarea"
                rows={3}
                value={wishInput}
                onChange={(e) => setWishInput(e.target.value)}
                placeholder="Write one tender hope you want to carry into 2027..."
                className="w-full rounded-lg bg-[#F5E9D3] text-[#2C1A15] border-2 border-[#D8B87A] p-4 font-hand text-2xl placeholder:text-[#7D6354]"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onNext}
                  className="text-xs font-typewriter underline text-[#F5E9D3]/75 hover:text-[#FFF5E3] cursor-pointer"
                >
                  Skip to 2027 celebration
                </button>
                <button
                  type="submit"
                  disabled={!wishInput.trim()}
                  className="px-7 py-2.5 rounded-md bg-[#D8B87A] hover:bg-[#ebd09c] text-[#2C1A15] font-editorial text-lg font-semibold disabled:opacity-45 cursor-pointer"
                >
                  Release my lantern ✦
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

// =========================================================================
// CHAPTER 08 — WELCOME TO 2027, ALWAYS YOURS (COUNTDOWN + FIREWORKS + HEART + SUNRISE)
// =========================================================================
interface Chapter08Props extends CuratedChapterProps {
  sunriseMode: boolean;
  onSetSunriseMode: (val: boolean) => void;
}

export const Chapter08MidnightFinale: React.FC<Chapter08Props> = ({
  config,
  progress,
  mediaMap,
  onJumpToChapter,
  onCollectStar,
  onResetStory,
  sunriseMode,
  onSetSunriseMode,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [countdownSec, setCountdownSec] = useState<number | null>(null);

  useEffect(() => {
    onCollectStar(8);
  }, [onCollectStar]);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (countdownSec === null) return;
    if (countdownSec > 0) {
      soundEngine.playSfx('tick');
      const timer = window.setTimeout(() => setCountdownSec(countdownSec - 1), 900);
      return () => window.clearTimeout(timer);
    }
    soundEngine.playSfx('firework');
    const clearTimer = window.setTimeout(() => setCountdownSec(null), 650);
    return () => window.clearTimeout(clearTimer);
  }, [countdownSec]);

  const countdown = computeCountdown(config.targetDate, nowMs);
  const activeTen =
    countdownSec !== null ? FINAL_TEN_SECONDS.find((x) => x.sec === countdownSec) : null;

  const favoritePhotoTitle = useMemo(() => {
    const favId = progress.favoritePhotoIds[0];
    return favId ? config.photos.find((p) => p.id === favId)?.title || null : null;
  }, [progress.favoritePhotoIds, config.photos]);

  const personalAdditions = useMemo(
    () =>
      buildPersonalizedFinalAdditions({
        emotion: progress.selectedEmotion,
        favoritePhotoTitle,
        releasedWish: progress.releasedWish || null,
      }),
    [progress.selectedEmotion, favoritePhotoTitle, progress.releasedWish]
  );

  const renderedFinalLetter = interpolateTemplate(
    config.finalLetter,
    config.recipientName,
    config.senderName
  );

  const finaleVoice = config.voiceNotes.find((v) => v.chapter === 8 || v.chapter === 7 || v.chapter === 20) || config.voiceNotes[0];

  // Sweeping Champagne-Gold & Blush-Rose Fireworks Canvas
  useEffect(() => {
    if (sunriseMode || !config.enableAnimations) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = Math.min(window.innerHeight, 660));
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = Math.min(window.innerHeight, 660);
    };
    window.addEventListener('resize', onResize);

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      color: string;
      r: number;
    }

    const sparks: Spark[] = [];
    const palette = ['#D8B87A', '#FFF5E3', '#EABAC3', '#F5D69E', '#D892A2'];

    const burst = () => {
      const cx = w * (0.16 + Math.random() * 0.68);
      const cy = h * (0.14 + Math.random() * 0.44);
      const color = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < 32; i++) {
        const angle = (Math.PI * 2 * i) / 32 + Math.random() * 0.14;
        const speed = 1.2 + Math.random() * 2.6;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 68 + Math.random() * 35,
          color,
          r: 1.8 + Math.random() * 1.2,
        });
      }
    };

    burst();
    const interval = window.setInterval(burst, 1500);

    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.025;
        s.vx *= 0.985;
        s.life++;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const alpha = 1 - s.life / s.maxLife;
        ctx.globalAlpha = alpha * 0.88;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.clearInterval(interval);
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [sunriseMode, config.enableAnimations]);

  const handleDownloadKeepsake = async () => {
    setDownloading(true);
    try {
      await downloadNewYearKeepsake({
        recipientName: config.recipientName,
        senderName: config.senderName,
        starsCount: progress.collectedStars.length,
        releasedWish: progress.releasedWish || undefined,
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      aria-label="Chapter 08: Welcome to 2027, Always Yours"
      className="relative min-h-screen w-full flex flex-col items-center px-4 pt-20 pb-36 overflow-hidden"
    >
      {/* Fireworks Canvas */}
      {!sunriseMode && (
        <canvas
          ref={canvasRef}
          data-testid="fireworks-canvas"
          aria-hidden="true"
          className="pointer-events-none fixed dy-fixed-local top-0 inset-x-0 z-0 opacity-90 w-full"
        />
      )}

      {/* Optional 10-Second Poetic Midnight Crescendo Overlay */}
      {activeTen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Final 10-second midnight countdown"
          className="fixed inset-0 z-50 bg-[#070917]/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
        >
          <div
            key={activeTen.sec}
            className="animate-paper-unfold space-y-4 max-w-xl"
          >
            <div className="font-display text-8xl sm:text-9xl gold-foil-text font-bold tabular-nums">
              {activeTen.sec}
            </div>
            <p className="font-editorial italic text-2xl sm:text-3xl text-[#FFF5E3]">
              {activeTen.text}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCountdownSec(null)}
            className="mt-10 font-typewriter text-xs underline text-[#D8B87A] cursor-pointer"
          >
            Skip straight to 2027 celebration
          </button>
        </div>
      )}

      <div className="relative z-10 w-full max-w-4xl mx-auto space-y-12">
        {/* Hero 2027 Reveal */}
        <div className="text-center pt-4 animate-stagger-rise">
          <p className="font-typewriter text-xs tracking-[0.28em] text-[#D8B87A]">
            CHAPTER 08 · MIDNIGHT TO SUNRISE
          </p>
          <div className="font-display text-7xl sm:text-9xl font-bold gold-foil-text tracking-wider leading-none mt-2">
            2027
          </div>
          <h1
            className="font-script text-5xl sm:text-7xl text-[#FFF5E3] mt-3 leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Happy New Year, {config.recipientName}
          </h1>

          {/* Compact Live IST Countdown Strip + Replayable 10s Poetic Countdown */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs font-typewriter text-[#F5E9D3]/85">
            {!countdown.isComplete ? (
              <span className="tabular-nums">
                IST Midnight in {countdown.days}d {String(countdown.hours).padStart(2, '0')}h{' '}
                {String(countdown.minutes).padStart(2, '0')}m{' '}
                {String(countdown.seconds).padStart(2, '0')}s
              </span>
            ) : (
              <span>2027 Has Officially Begun ✦</span>
            )}
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setCountdownSec(10)}
              className="underline text-[#D8B87A] hover:text-[#FFF5E3] cursor-pointer"
            >
              Play poetic 10-second countdown
            </button>
          </div>
        </div>

        {/* Self-Drawing 8-Star Heart Constellation + Celestial Monogram Medallion */}
        <div className="relative max-w-md mx-auto flex flex-col items-center justify-center py-2">
          <CrescentMoonSvg className="w-10 h-10 mb-2 animate-float-slow" glowing />
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-label="8-star heart constellation"
            >
              {COLLECTIBLE_STARS.map((star, idx) => {
                const next = COLLECTIBLE_STARS[(idx + 1) % COLLECTIBLE_STARS.length];
                return (
                  <line
                    key={`h-${star.id}`}
                    x1={star.heartX}
                    y1={star.heartY}
                    x2={next.heartX}
                    y2={next.heartY}
                    stroke="#D8B87A"
                    strokeWidth="0.75"
                    className="animate-draw-line"
                  />
                );
              })}
              {COLLECTIBLE_STARS.map((star) => (
                <g key={star.id}>
                  <circle cx={star.heartX} cy={star.heartY} r="3.8" fill="#D8B87A" opacity="0.3" />
                  <circle cx={star.heartX} cy={star.heartY} r="2.1" fill="#FFF5E3" className="animate-twinkle" />
                </g>
              ))}
            </svg>

            <div className="relative z-10 w-36 h-36 sm:w-40 sm:h-40 rounded-full border-2 border-[#D8B87A] bg-gradient-to-b from-[#4B1022]/95 via-[#2D0916]/95 to-[#150610] shadow-[0_0_44px_rgba(216,184,122,0.45)] flex flex-col items-center justify-center text-center px-3">
              <span className="text-3xl text-[#EABAC3] animate-heartbeat inline-block">♡</span>
              <span className="font-script text-3xl text-[#FFF5E3] leading-none mt-1">
                Always
              </span>
              <span className="font-typewriter text-[10px] tracking-[0.22em] text-[#D8B87A] mt-1">
                2026 · 2027
              </span>
            </div>
          </div>
          <p className="font-typewriter text-xs text-[#D8B87A] mt-2">
            {progress.collectedStars.length}/{COLLECTIBLE_STARS.length} golden stars united into our heart
          </p>
        </div>

        {/* Sweet Original Final Letter */}
        <article className="paper-card rounded-xl border-2 border-[#D8B87A] p-7 sm:p-12 relative max-w-2xl mx-auto animate-paper-unfold">
          <div
            aria-hidden="true"
            className="w-14 h-14 rounded-full bg-[#77182D] border-2 border-[#D8B87A] text-[#FFF5E3] font-script text-2xl flex items-center justify-center shadow-lg mx-auto -mt-14 mb-6 animate-heartbeat"
          >
            ♡
          </div>
          <div className="font-editorial text-xl sm:text-2xl text-[#2C1A15] leading-[1.85] whitespace-pre-line">
            {renderedFinalLetter}
          </div>

          {personalAdditions.length > 0 && (
            <div className="mt-7 pt-6 border-t border-[#684737]/25 space-y-3">
              <p className="font-typewriter text-[11px] tracking-[0.2em] text-[#77182D]">
                SWEET POSTSCRIPTS FROM TONIGHT
              </p>
              {personalAdditions.map((line, i) => (
                <p key={i} className="font-hand text-2xl text-[#4B1022] leading-snug">
                  {line}
                </p>
              ))}
            </div>
          )}
        </article>

        {/* Golden Sunrise Final Surprise */}
        {!sunriseMode ? (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('chime');
                onSetSunriseMode(true);
              }}
              className="px-8 py-4 rounded-md bg-[#D8B87A] hover:bg-[#ecd3a1] text-[#2C1A15] font-hand text-3xl font-bold shadow-[0_0_40px_rgba(216,184,122,0.45)] cursor-pointer transition-transform hover:scale-105 inline-flex items-center gap-2"
            >
              <span>One last surprise...</span>
              <span className="inline-block animate-heartbeat">♡</span>
            </button>
          </div>
        ) : (
          <div className="text-center space-y-6 pt-4 animate-paper-unfold">
            <div className="relative max-w-lg mx-auto rounded-xl overflow-hidden border border-[#FFF5E3]/45 bg-gradient-to-b from-[#3A2246] via-[#C6746E] to-[#F3BE7A] shadow-2xl">
              <svg
                viewBox="0 0 600 280"
                className="w-full h-56 sm:h-64 block"
                role="img"
                aria-label="Two figures sitting side by side watching the first golden sunrise of 2027"
              >
                <circle
                  cx="300"
                  cy="190"
                  r="116"
                  fill="#FFF3D1"
                  opacity="0.24"
                  className="animate-sunrise-rays"
                  style={{ transformOrigin: '300px 190px' }}
                />
                <circle cx="300" cy="190" r="76" fill="#FFF3D1" opacity="0.92" />
                <path d="M0 218 Q160 185 310 205 Q470 222 600 190 L600 280 L0 280 Z" fill="#2A1424" />
                <circle cx="278" cy="186" r="12" fill="#180A14" />
                <path d="M262 222 Q278 196 294 222 Z" fill="#180A14" />
                <circle cx="316" cy="190" r="11" fill="#180A14" />
                <path d="M300 222 Q316 198 332 222 Z" fill="#180A14" />
              </svg>
            </div>

            <div className="space-y-3 max-w-xl mx-auto">
              <p className="font-editorial italic text-2xl sm:text-3xl text-[#FFF5E3]">
                &ldquo;Out of every bright morning waiting inside 2027...&rdquo;
              </p>
              <p className="font-script text-5xl sm:text-6xl text-[#FFF3D1]">
                Waking up to more memories with you is still my favourite wish.
              </p>
              <p className="font-hand text-3xl text-[#F5E9D3] pt-2">
                Crafted slowly, with all my heart — just for you.
              </p>
            </div>
          </div>
        )}

        {finaleVoice && (finaleVoice.src || (finaleVoice.mediaKey && mediaMap[finaleVoice.mediaKey])) && (
          <div className="max-w-md mx-auto paper-card rounded-lg border border-[#D8B87A] p-4 text-center">
            <p className="font-typewriter text-xs text-[#684737] mb-2">
              PERSONAL VOICE MESSAGE · {finaleVoice.label}
            </p>
            <audio
              controls
              src={finaleVoice.mediaKey ? mediaMap[finaleVoice.mediaKey] : finaleVoice.src}
              onPlay={() => soundEngine.setDucked(true)}
              onPause={() => soundEngine.setDucked(false)}
              onEnded={() => soundEngine.setDucked(false)}
              className="w-full"
            />
          </div>
        )}

        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadKeepsake}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#D8B87A] hover:bg-[#ebd09c] text-[#2C1A15] font-editorial font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Preparing keepsake...' : 'Download my 2027 keepsake'}
          </button>
          <button
            type="button"
            onClick={() => onJumpToChapter(5)}
            className="px-5 py-2.5 rounded-md border border-[#FFF5E3]/45 text-[#FFF5E3] font-editorial hover:bg-white/10 cursor-pointer"
          >
            Revisit photo memories
          </button>
          <button
            type="button"
            onClick={() => {
              onSetSunriseMode(false);
              onResetStory();
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md border border-[#FFF5E3]/30 text-[#F5E9D3]/90 font-editorial hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Read our story again
          </button>
        </div>
      </div>
    </section>
  );
};
