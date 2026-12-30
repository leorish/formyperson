import React, { useEffect, useState } from 'react';
import type { EmotionId, NewYearConfig, UserProgress } from '../../types/story';
import { interpolateTemplate, validateSecretWord } from '../../utils/storyLogic';
import {
  CrescentMoonSvg,
  DustyRoseFlower,
  EmotionDrawing,
  VintageKeySvg,
  WineBotanicalFlower,
} from '../VintageArtwork';
import { Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

export interface CuratedChapterProps {
  config: NewYearConfig;
  progress: UserProgress;
  mediaMap: Record<string, string>;
  onNext: () => void;
  onJumpToChapter: (ch: number) => void;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onCollectStar: (starId: number) => void;
  onDiscoverSecret: (secretId: string) => void;
  onResetStory: () => void;
  onEnableSound: () => void;
  onContinueQuietly: () => void;
}

// =========================================================================
// CHAPTER 01 — A SECRET WRITTEN JUST FOR YOU
// =========================================================================
export const Chapter01SecretDoor: React.FC<CuratedChapterProps> = ({
  config,
  progress,
  onNext,
  onJumpToChapter,
  onUpdateProgress,
  onCollectStar,
  onDiscoverSecret,
  onResetStory,
  onEnableSound,
  onContinueQuietly,
}) => {
  const [input, setInput] = useState('');
  const [showWord, setShowWord] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  const hasSavedReturn = progress.unlocked && progress.highestChapter > 1;

  const wrongMessages = [
    'So close — think of what shines gently above us at midnight.',
    'Almost there, sweetheart. One tiny hint is waiting below.',
    'Need a little whisper? Tap "Need a tiny hint?" anytime.',
  ];

  const triggerUnlock = () => {
    setUnlocking(true);
    soundEngine.playSfx('chime');
    onCollectStar(1);
    onUpdateProgress((prev) => ({
      ...prev,
      unlocked: true,
      completedChapters: prev.completedChapters.includes(1)
        ? prev.completedChapters
        : [...prev.completedChapters, 1],
    }));
    window.setTimeout(() => {
      setUnlocking(false);
      onNext();
    }, 820);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateSecretWord(input, config.secretWord)) {
      setFeedback('');
      triggerUnlock();
    } else {
      const msg = wrongMessages[Math.min(attempts, wrongMessages.length - 1)];
      setAttempts((a) => a + 1);
      setFeedback(msg);
      if (attempts >= 1) setShowHint(true);
    }
  };

  return (
    <section
      aria-label="Chapter 01: A Secret Written Just For You"
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 py-14 sm:py-10 overflow-hidden"
    >
      {/* Pulsing candlelight halo behind stationery */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed dy-fixed-local inset-0 animate-candle"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(216,184,122,0.22) 0%, transparent 45%), radial-gradient(circle at 50% 50%, transparent 55%, rgba(12,2,6,0.72) 100%)',
        }}
      />

      {/* Swaying botanical flowers (Hidden Discovery #1) */}
      <WineBotanicalFlower
        onClick={() => onDiscoverSecret('pressed_flower')}
        ariaLabel="Pressed wine-red botanical flower — tap for a hidden note"
        className="fixed dy-fixed-local top-18 left-2 sm:top-20 sm:left-7 w-24 h-24 sm:w-40 sm:h-40 opacity-90 z-10 animate-sway-petal"
      />
      <DustyRoseFlower
        onClick={() => onDiscoverSecret('pressed_flower')}
        ariaLabel="Dusty rose botanical illustration"
        className="fixed dy-fixed-local bottom-12 right-2 sm:bottom-6 sm:right-8 w-24 h-24 sm:w-40 sm:h-40 opacity-90 z-10 animate-float-slow"
      />

      {/* Returning Visitor Choice */}
      {hasSavedReturn && (
        <div className="relative z-20 mb-4 w-full max-w-lg rounded-lg bg-[#1d0710]/85 border border-[#D8B87A]/45 px-5 py-3 text-center backdrop-blur-md shadow-lg animate-stagger-rise">
          <p className="font-editorial text-base text-[#FFF5E3] mb-2">
            Welcome back. You paused at Chapter {String(progress.highestChapter).padStart(2, '0')} of 08.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onJumpToChapter(progress.highestChapter)}
              className="px-4 py-1.5 rounded-md bg-[#D8B87A] text-[#2C1A15] font-editorial font-semibold text-sm hover:bg-[#ebd09a] transition-colors cursor-pointer whitespace-nowrap"
            >
              Continue our story
            </button>
            <button
              type="button"
              onClick={onResetStory}
              className="px-4 py-1.5 rounded-md border border-[#D8B87A]/55 text-[#FFF5E3] font-editorial text-sm hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              Start again
            </button>
          </div>
        </div>
      )}

      {/* Central Antique Ivory Stationery Card */}
      <div
        className={`relative z-20 w-full max-w-xl paper-card rounded-md p-5 sm:p-8 border-2 border-[#D8B87A] transition-all duration-700 animate-paper-unfold ${
          unlocking ? '-translate-y-4 scale-[1.03] shadow-[0_0_70px_rgba(216,184,122,0.55)]' : ''
        }`}
      >
        {/* Escaping star burst sparks when unlocking */}
        {unlocking && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center z-30">
            {[
              { tx: '-110px', ty: '-90px' },
              { tx: '120px', ty: '-85px' },
              { tx: '-135px', ty: '25px' },
              { tx: '135px', ty: '35px' },
              { tx: '-60px', ty: '-130px' },
              { tx: '70px', ty: '-125px' },
              { tx: '-80px', ty: '95px' },
              { tx: '85px', ty: '90px' },
            ].map((sp, i) => (
              <span
                key={i}
                style={{ '--tx': sp.tx, '--ty': sp.ty } as React.CSSProperties}
                className="absolute text-2xl text-[#D8B87A] animate-confetti-pop"
              >
                ✦
              </span>
            ))}
          </div>
        )}

        <div
          aria-hidden="true"
          className="tape-strip absolute -top-3.5 left-1/2 -translate-x-1/2 w-28 h-6 -rotate-1 rounded-[2px]"
        />

        <div className="border border-[#B68D4C]/45 rounded-sm px-5 py-6 sm:px-8 sm:py-7 relative">
          <div className="flex flex-col items-center mb-3">
            <div className="flex items-center gap-3 mb-1.5">
              <span className="text-[#B68D4C] text-xs animate-twinkle" aria-hidden="true">✦ · ·</span>
              <CrescentMoonSvg className="w-8 h-8 animate-float-slow" glowing={unlocking} />
              <span className="text-[#B68D4C] text-xs animate-twinkle" aria-hidden="true">· · ✦</span>
            </div>
            <p className="font-typewriter text-[11px] tracking-[0.24em] text-[#684737] text-center">
              A LITTLE WORLD MADE FOR YOU
            </p>
          </div>

          <h1
            className="font-script text-4xl sm:text-5xl text-center text-[#4B1022] leading-[1.15] mb-3.5 animate-stagger-rise"
            style={{ textWrap: 'balance', animationDelay: '80ms' }}
          >
            For {config.recipientName} Only
          </h1>

          <p
            className="font-editorial text-lg sm:text-xl text-center text-[#3D251E] leading-relaxed max-w-md mx-auto animate-stagger-rise"
            style={{ textWrap: 'balance', animationDelay: '160ms' }}
          >
            Out of all the stories written across 2026, you are the one my heart keeps coming back
            to before midnight.
          </p>

          <p
            className="font-hand text-2xl text-center text-[#77182D] mt-3.5 mb-3.5 animate-stagger-rise"
            style={{ animationDelay: '220ms' }}
          >
            Whisper our secret word to step inside.
          </p>

          <form onSubmit={handleSubmit} className="max-w-sm mx-auto space-y-3.5">
            <div className="relative flex items-center">
              <span
                className={`absolute left-3.5 text-[#77182D] pointer-events-none transition-transform ${
                  unlocking ? 'animate-key-turn' : ''
                }`}
              >
                <VintageKeySvg className="w-6 h-4" />
              </span>
              <label htmlFor="secret-word-input" className="sr-only">
                Secret word
              </label>
              <input
                id="secret-word-input"
                type={showWord ? 'text' : 'password'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type our secret word..."
                autoComplete="off"
                className="w-full rounded-md bg-[#FFF9F3] border border-[#B68D4C]/65 pl-12 pr-11 py-3 text-base sm:text-lg font-editorial text-[#2C1A15] placeholder:text-[#8E7363] shadow-inner focus:border-[#77182D]"
              />
              <button
                type="button"
                onClick={() => setShowWord((s) => !s)}
                aria-label={showWord ? 'Hide secret word' : 'Reveal secret word'}
                className="absolute right-2.5 p-2 text-[#684737] hover:text-[#4B1022] cursor-pointer"
              >
                {showWord ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {feedback && (
              <p role="status" className="text-center font-hand text-xl text-[#77182D] animate-paper-unfold">
                {feedback}
              </p>
            )}

            <button
              type="submit"
              disabled={unlocking}
              className="w-full py-3 px-6 rounded-md bg-[#4B1022] hover:bg-[#66162E] text-[#FFF5E3] font-editorial text-lg font-semibold tracking-wide border border-[#D8B87A]/70 shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer disabled:opacity-75"
            >
              {unlocking ? 'Opening our little sky...' : 'Unlock My Surprise ♡'}
            </button>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-0.5 text-sm">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="font-editorial underline text-[#684737] hover:text-[#4B1022] cursor-pointer"
              >
                {showHint ? 'Hide hint' : 'Need a tiny hint?'}
              </button>
              <button
                type="button"
                onClick={triggerUnlock}
                className="font-editorial underline text-[#77182D] hover:text-[#4B1022] cursor-pointer"
              >
                Forgot the word? Open gently
              </button>
            </div>

            {showHint && (
              <p className="text-center font-editorial italic text-base text-[#5C4034] bg-[#EFE0C4]/70 rounded px-3 py-2 border border-[#B68D4C]/35 animate-paper-unfold">
                {config.passwordHint || `Try "${config.secretWord}"`}
              </p>
            )}
          </form>

          {progress.soundPreference === 'unset' && (
            <div className="mt-5 pt-4 border-t border-[#684737]/20 text-center">
              <p className="font-typewriter text-[10px] tracking-wider text-[#684737] mb-2">
                WOULD YOU LIKE SOFT MUSIC ALONG THE WAY?
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onEnableSound}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-[#77182D]/45 bg-[#FFF9F3] text-[#4B1022] text-sm font-editorial font-semibold hover:bg-[#F5E9D3] cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  Experience with sound
                </button>
                <button
                  type="button"
                  onClick={onContinueQuietly}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-[#684737]/30 text-[#5C4034] text-sm font-editorial hover:bg-[#EFE0C4]/60 cursor-pointer whitespace-nowrap"
                >
                  <VolumeX className="w-4 h-4" />
                  Continue quietly
                </button>
              </div>
            </div>
          )}

          <p className="mt-5 text-center font-typewriter text-xs text-[#684737]">
            {config.meaningfulDate} · Just for you
          </p>
        </div>
      </div>
    </section>
  );
};

// =========================================================================
// CHAPTER 02 — BEFORE THE CLOCK TURNS (ANIMATED MOONLIT PRELUDE)
// =========================================================================
export const Chapter02BeforeMidnight: React.FC<CuratedChapterProps> = ({
  config,
  onNext,
  onCollectStar,
  onDiscoverSecret,
}) => {
  const lines = config.introLines.map((line) =>
    interpolateTemplate(line, config.recipientName, config.senderName)
  );
  const [visibleCount, setVisibleCount] = useState(1);
  const [softPause, setSoftPause] = useState(false);

  useEffect(() => {
    if (visibleCount >= lines.length) {
      onCollectStar(2);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisibleCount((c) => Math.min(lines.length, c + 1));
    }, 950);
    return () => window.clearTimeout(timer);
  }, [visibleCount, lines.length, onCollectStar]);

  const allShown = visibleCount >= lines.length;

  return (
    <section
      aria-label="Chapter 02: Before the Clock Turns"
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-5 pt-24 pb-28 overflow-hidden text-center"
    >
      {/* Drifting moonlit clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 inset-x-0 h-60 opacity-30 animate-cloud-drift"
        style={{
          background:
            'radial-gradient(ellipse 34% 45% at 22% 52%, rgba(184,168,213,0.45), transparent), radial-gradient(ellipse 40% 50% at 78% 42%, rgba(255,245,227,0.32), transparent)',
        }}
      />

      {/* Ambient animated shooting star */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-12 flex items-center gap-1 opacity-75"
        style={{ animation: 'shootingGlide 6.5s ease-in-out infinite' }}
      >
        <span className="h-0.5 w-16 bg-gradient-to-r from-transparent via-[#FFF5E3] to-[#D8B87A] rounded-full" />
        <span className="text-[#FFF3D1] text-sm">✦</span>
      </div>

      {/* Luminous pulsing Crescent Moon (Hidden Discovery #2) */}
      <div className="relative z-10 mb-7 flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute w-32 h-32 rounded-full bg-[#D8B87A]/15 animate-orbit-pulse"
        />
        <button
          type="button"
          onClick={() => onDiscoverSecret('moon_whisper')}
          aria-label="Glowing moon — tap to hear the moon's whisper"
          className="relative p-2 rounded-full bg-transparent border-0 cursor-pointer transition-transform duration-300 hover:scale-110"
        >
          <span className="block animate-float-slow">
            <CrescentMoonSvg className="w-24 h-24 sm:w-28 sm:h-28" glowing />
          </span>
        </button>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto space-y-4">
        {lines.slice(0, visibleCount).map((line, i) => (
          <p
            key={i}
            className={`animate-stagger-rise ${
              i === 0
                ? 'font-script text-5xl sm:text-6xl gold-foil-text'
                : 'font-editorial text-xl sm:text-2xl text-[#FFF5E3]/95 leading-relaxed'
            }`}
          >
            {line}
          </p>
        ))}
      </div>

      {!allShown && (
        <button
          type="button"
          onClick={() => setVisibleCount(lines.length)}
          className="relative z-10 mt-8 font-typewriter text-xs tracking-widest text-[#D8B87A] hover:text-[#FFF5E3] underline cursor-pointer"
        >
          Show every word now
        </button>
      )}

      {allShown && (
        <div className="relative z-10 mt-9 space-y-5 animate-paper-unfold">
          <div className="flex items-center justify-center gap-3 text-[#D8B87A]/80" aria-hidden="true">
            <span className="h-px w-12 bg-[#D8B87A]/45" />
            <span className="animate-heartbeat text-lg">♡</span>
            <span className="h-px w-12 bg-[#D8B87A]/45" />
          </div>
          <p className="font-hand text-3xl sm:text-4xl text-[#EABAC3]">
            Shall we wander through our little universe?
          </p>

          {softPause && (
            <p className="font-editorial italic text-xl text-[#FFF5E3] bg-[#2a0c1c]/80 border border-[#D8B87A]/45 rounded-lg px-6 py-3.5 max-w-md mx-auto animate-paper-unfold">
              Breathe easy, sweetheart. There is no rush here — I am right beside you on every page.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                soundEngine.playSfx('paper');
                onNext();
              }}
              className="px-7 py-3 rounded-md bg-[#D8B87A] hover:bg-[#ebd09a] text-[#2C1A15] font-hand text-2xl font-bold shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              Take my hand, let&apos;s go inside ♡
            </button>
            <button
              type="button"
              onClick={() => {
                if (softPause) {
                  soundEngine.playSfx('paper');
                  onNext();
                } else {
                  setSoftPause(true);
                }
              }}
              className="px-6 py-3 rounded-md border border-[#D8B87A]/60 bg-[#2c0d1b]/65 hover:bg-[#4B1022]/85 text-[#FFF5E3] font-hand text-2xl transition-colors cursor-pointer"
            >
              {softPause ? "I'm ready now →" : 'Wait… my heart is already full'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

// =========================================================================
// CHAPTER 03 — HOW DOES YOUR HEART FEEL TONIGHT? (ANIMATED EMOTION DIARY)
// =========================================================================
const EMOTIONS: { id: EmotionId; label: string; response: string; subnote: string }[] = [
  {
    id: 'happy',
    label: 'Happy',
    response: 'I love hearing that. Let us wrap that warm smile in gold and keep it glowing all night.',
    subnote: 'Sending extra sunlight straight to your chest.',
  },
  {
    id: 'excited',
    label: 'Excited',
    response: 'Hold onto that spark — I tucked a whole constellation of sweet surprises just ahead for you.',
    subnote: 'Every next page was made to keep your eyes shining.',
  },
  {
    id: 'tired',
    label: 'A little tired',
    response: 'Rest right here for a few minutes. You do not have to carry a single heavy thing on this page.',
    subnote: 'Think of this as a warm teacup and a quiet blanket.',
  },
  {
    id: 'overthinking',
    label: 'Overthinking',
    response: 'Let your thoughts loosen their grip tonight. Whatever is tangled can wait — right now, just be cherished.',
    subnote: 'One slow breath in… and let the noise drift away.',
  },
  {
    id: 'hug',
    label: 'I need a hug',
    response: 'Come right here. Consider this the warmest, longest, never-letting-go virtual hug I could wrap around you.',
    subnote: 'Held tightly — always.',
  },
];

export const Chapter03HeartCheckIn: React.FC<CuratedChapterProps> = ({
  progress,
  onNext,
  onUpdateProgress,
  onCollectStar,
}) => {
  const selected = progress.selectedEmotion;
  const activeEmotion = EMOTIONS.find((e) => e.id === selected);

  const handleSelect = (id: EmotionId) => {
    soundEngine.playSfx('chime');
    onUpdateProgress((prev) => ({ ...prev, selectedEmotion: id }));
    onCollectStar(3);
  };

  return (
    <section
      aria-label="Chapter 03: How Does Your Heart Feel Tonight?"
      className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 pt-20 pb-36"
    >
      {/* Flickering candle glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed dy-fixed-local top-24 right-12 w-56 h-56 rounded-full opacity-25 animate-candle"
        style={{ background: 'radial-gradient(circle, rgba(245,214,158,0.65), transparent 70%)' }}
      />

      <div className="w-full max-w-3xl paper-card rounded-xl border-2 border-[#D8B87A]/85 p-6 sm:p-10 relative animate-paper-unfold">
        <p className="font-typewriter text-xs tracking-[0.22em] text-[#684737] text-center mb-2">
          CHAPTER 03 · CHECKING IN WITH YOUR HEART
        </p>
        <h2
          className="font-hand text-4xl sm:text-5xl text-center text-[#4B1022] leading-tight mb-7"
          style={{ textWrap: 'balance' }}
        >
          Before we unfold what I wrote for you, how is your heart feeling tonight?
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          {EMOTIONS.map((item, idx) => {
            const isActive = selected === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-pressed={isActive}
                style={{ animationDelay: `${idx * 70}ms` }}
                className={`animate-stagger-rise flex flex-col items-center justify-center gap-2.5 p-4 rounded-lg border transition-all duration-300 cursor-pointer text-center ${
                  isActive
                    ? 'bg-[#4B1022] text-[#FFF5E3] border-[#D8B87A] -translate-y-1.5 shadow-xl'
                    : 'bg-[#FFF9F3] text-[#2C1A15] border-[#B68D4C]/40 hover:border-[#77182D] hover:-translate-y-1'
                }`}
              >
                <div className={isActive ? 'brightness-125 animate-float-slow' : ''}>
                  <EmotionDrawing emotion={item.id} className="w-12 h-12" />
                </div>
                <span className="font-hand text-xl leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>

        {activeEmotion && (
          <div
            key={activeEmotion.id}
            className="mt-8 pt-6 border-t border-[#684737]/20 text-center animate-paper-unfold space-y-4"
          >
            {/* Bespoke Animated Illustration per Selected Emotion */}
            <div className="flex items-center justify-center py-2" aria-hidden="true">
              {activeEmotion.id === 'hug' && (
                <svg viewBox="0 0 180 80" className="w-48 h-20">
                  <path
                    d="M18 46 Q46 16 76 40"
                    fill="none"
                    stroke="#684737"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    className="animate-hug-left"
                  />
                  <path
                    d="M162 46 Q134 16 104 40"
                    fill="none"
                    stroke="#684737"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    className="animate-hug-right"
                  />
                  <path
                    d="M90 62 C74 50 69 39 73 30 C76 23 85 24 90 31 C95 24 104 23 107 30 C111 39 106 50 90 62 Z"
                    fill="#D892A2"
                    stroke="#77182D"
                    strokeWidth="2"
                    className="animate-heartbeat"
                    style={{ transformOrigin: '90px 44px' }}
                  />
                </svg>
              )}
              {activeEmotion.id === 'happy' && (
                <svg viewBox="0 0 90 90" className="w-20 h-20 animate-spin-slow">
                  <circle cx="45" cy="45" r="18" fill="#F2C97D" opacity="0.65" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
                    <line
                      key={d}
                      x1="45"
                      y1="8"
                      x2="45"
                      y2="20"
                      stroke="#B5853E"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      transform={`rotate(${d} 45 45)`}
                    />
                  ))}
                </svg>
              )}
              {activeEmotion.id === 'excited' && (
                <div className="flex items-center gap-4 text-[#B5853E] text-2xl">
                  <span className="animate-twinkle">✦</span>
                  <span className="animate-heartbeat text-3xl text-[#77182D]">♡</span>
                  <span className="animate-twinkle" style={{ animationDelay: '0.6s' }}>✦</span>
                </div>
              )}
              {activeEmotion.id === 'tired' && (
                <svg viewBox="0 0 90 74" className="w-20 h-16">
                  <path d="M24 38 H60 V50 C60 58 52 64 42 64 C32 64 24 58 24 50 Z" fill="#EFE0C4" stroke="#684737" strokeWidth="2.2" />
                  <path d="M60 42 H67 C71 42 72 47 70 51 C68 54 64 55 60 54" fill="none" stroke="#684737" strokeWidth="2.2" />
                  <path d="M35 30 Q33 22 37 16" fill="none" stroke="#8C5A2B" strokeWidth="2" strokeLinecap="round" className="animate-steam" />
                  <path d="M48 30 Q46 21 50 14" fill="none" stroke="#8C5A2B" strokeWidth="2" strokeLinecap="round" className="animate-steam" style={{ animationDelay: '0.8s' }} />
                </svg>
              )}
              {activeEmotion.id === 'overthinking' && (
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <span className="absolute inset-0 rounded-full border-2 border-[#B5853E]/50 animate-orbit-pulse" />
                  <span className="w-5 h-5 rounded-full bg-[#D892A2]/70 animate-heartbeat" />
                </div>
              )}
            </div>

            <p className="font-editorial italic text-2xl sm:text-3xl text-[#4B1022] max-w-xl mx-auto leading-relaxed">
              &ldquo;{activeEmotion.response}&rdquo;
            </p>
            <p className="font-hand text-2xl text-[#77182D]">{activeEmotion.subnote}</p>
            <p className="font-typewriter text-xs text-[#684737]">
              Tucked safely into memory — I will whisper back to this in your final letter.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onNext}
                className="px-7 py-3 rounded-md bg-[#4B1022] hover:bg-[#66162E] text-[#FFF5E3] font-editorial text-lg font-semibold border border-[#D8B87A]/70 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                Open Notes &amp; Golden Promises →
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
