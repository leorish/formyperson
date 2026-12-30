import confetti from 'canvas-confetti';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Ticket,
  Volume2,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE_SMOOTH } from '../../lib/motion';
import { ambientPlayer } from '../../lib/soundEngine';
import { SAMPLE_PHOTOS } from '../../shared/templateRegistry';

const PLAYGROUND_PHOTOS = [
  { url: SAMPLE_PHOTOS.goldenHour, caption: 'golden hour terrace laughs', back: 'Aug 2023 · we stayed until the fairy lights turned on.' },
  { url: SAMPLE_PHOTOS.coffeeLetters, caption: 'iced coffee & film cameras', back: 'Sunday morning · rating every latte in the city.' },
  { url: SAMPLE_PHOTOS.oceanTwilight, caption: 'our favourite pastel sky', back: 'Cold water, zero regrets, loudest laughs.' },
  { url: SAMPLE_PHOTOS.birthdayCake, caption: 'make the biggest wish', back: 'Still thinking about how sweet that evening was.' },
];

const MINI_TIMELINE = [
  { date: 'Chapter 01', title: 'The first iced coffee', note: 'Supposed to be 30 minutes. Closed the cafe down.' },
  { date: 'Chapter 02', title: 'Rainy drive playlist', note: 'Shared earbuds and terrible singing with the windows down.' },
  { date: 'Chapter 03', title: 'Today, still us', note: '8,000 blurry photos later and still my favourite person.' },
];

function ScratchRevealCard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const drawing = useRef(false);

  const paintCover = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#E8DFD3';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Soft diagonal foil sheen
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 14;
    for (let i = -canvas.height; i < canvas.width + canvas.height; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - 90, canvas.height);
      ctx.stroke();
    }
    ctx.fillStyle = '#6C625D';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('scratch here with finger or mouse', canvas.width / 2, canvas.height / 2 + 7);
    setRevealed(false);
  };

  useEffect(() => {
    paintCover();
  }, []);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative h-[138px] overflow-hidden rounded-2xl border border-line bg-blush/55 flex items-center justify-center p-4 text-center">
        <p className="font-[family-name:var(--font-hand)] text-2xl leading-snug text-espresso">
          “Check the front pocket of your tote bag tonight — I saved our ticket stub.”
        </p>
        {!revealed && (
          <canvas
            ref={canvasRef}
            width={360}
            height={140}
            onPointerDown={(e) => {
              drawing.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (drawing.current) scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawing.current = false;
            }}
            onPointerLeave={() => {
              drawing.current = false;
            }}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            aria-label="Scratch surface hiding a secret note"
          />
        )}
      </div>
      <div className="flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="font-medium text-cherry underline underline-offset-4 hover:text-cherry-strong"
        >
          {revealed ? 'Revealed!' : 'Reveal without scratching'}
        </button>
        <button
          type="button"
          onClick={paintCover}
          className="inline-flex items-center gap-1 text-muted hover:text-ink"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}

interface InteractivePlaygroundProps {
  compact?: boolean;
}

export function InteractivePlayground({ compact = false }: InteractivePlaygroundProps) {
  const reduced = useReducedMotion();
  const [letterOpen, setLetterOpen] = useState(false);
  const [candles, setCandles] = useState([true, true, true]);
  const [bloomed, setBloomed] = useState(false);
  const [boxOpen, setBoxOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [ticketStamped, setTicketStamped] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [hiddenPhotoOpen, setHiddenPhotoOpen] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [timelineIdx, setTimelineIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    return () => {
      ambientPlayer.stop();
    };
  }, []);

  const toggleAudio = () => {
    if (playing) {
      ambientPlayer.stop();
      setPlaying(false);
    } else {
      ambientPlayer.start('warm-music-box', 0.42);
      setPlaying(true);
    }
  };

  const blowCandle = (idx: number) => {
    setCandles((prev) => {
      const next = prev.map((c, i) => (i === idx ? false : c));
      if (next.every((c) => !c) && !prev.every((c) => !c) && !reduced) {
        confetti({
          particleCount: 38,
          spread: 60,
          origin: { y: 0.65 },
          colors: ['#D94A5C', '#F8E9AE', '#F8E2E6', '#A8BCA0', '#DDEAF6'],
        });
      }
      return next;
    });
  };

  const handleOpenBox = () => {
    const next = !boxOpen;
    setBoxOpen(next);
    if (next && !reduced) {
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.62 },
        colors: ['#E9E1F5', '#F8E2E6', '#F8E9AE', '#D94A5C'],
      });
    }
  };

  const resetAll = () => {
    setLetterOpen(false);
    setCandles([true, true, true]);
    setBloomed(false);
    setBoxOpen(false);
    setFlipped(false);
    setTicketStamped(false);
    setSecretOpen(false);
    setHiddenPhotoOpen(false);
    setPhotoIdx(0);
    setTimelineIdx(0);
    ambientPlayer.stop();
    setPlaying(false);
  };

  const cardBase =
    'flex flex-col justify-between rounded-[26px] border border-line bg-card p-6 card-shadow transition-shadow duration-300 hover:soft-shadow';

  return (
    <section
      id="magic"
      className="border-t border-line/70 bg-surface py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry sm:text-3xl">
              tap around &amp; feel it
            </p>
            <h2 className="display-section mt-1 text-espresso">
              Try a little <em className="italic text-cherry">magic.</em>
            </h2>
            <p className="mt-3 text-base text-muted">
              Play with the tactile little surprises built into our gift websites. Every gesture
              also has a simple tap alternative.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-[42px] self-start items-center gap-2 rounded-full border border-line bg-card px-4 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-espresso sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset all demos</span>
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* 1. Open a love letter */}
          <div className={cardBase}>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                01 · Love letter
              </p>
              <button
                type="button"
                aria-expanded={letterOpen}
                onClick={() => setLetterOpen((v) => !v)}
                className="mt-4 flex min-h-[168px] w-full flex-col items-center justify-center rounded-2xl border border-line bg-ivory p-5 text-center transition-colors hover:bg-blush/35"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cherry text-white soft-shadow">
                  <Heart className="h-4 w-4 fill-current" />
                </span>
                <AnimatePresence mode="wait">
                  {letterOpen ? (
                    <motion.p
                      key="open"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                      className="mt-3 font-[family-name:var(--font-hand)] text-2xl leading-snug text-espresso"
                    >
                      “You make ordinary days feel like my favourite memories.”
                    </motion.p>
                  ) : (
                    <motion.p
                      key="closed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-3 font-[family-name:var(--font-hand)] text-xl text-muted"
                    >
                      Tap the wax seal to unseal
                    </motion.p>
                  )}
                </AnimatePresence>
              </button>
            </div>
            <p className="mt-4 text-xs text-muted">Interactive envelope &amp; rising stationery</p>
          </div>

          {/* 2. Scratch to reveal a secret */}
          <div className={cardBase}>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                02 · Scratch card
              </p>
              <div className="mt-4">
                <ScratchRevealCard />
              </div>
            </div>
            <p className="mt-4 text-xs text-muted">Drag to scratch or tap Reveal for accessibility</p>
          </div>

          {/* 3. Blow out birthday candles */}
          <div className={`${cardBase} bg-butter/20`}>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                03 · Birthday wish
              </p>
              <div className="mt-4 flex min-h-[168px] flex-col items-center justify-center rounded-2xl border border-line bg-card p-5">
                <div className="flex items-end gap-5">
                  {candles.map((lit, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={lit ? `Blow out candle ${i + 1}` : `Relight candle ${i + 1}`}
                      onClick={() => (lit ? blowCandle(i) : setCandles((p) => p.map((c, idx) => (idx === i ? true : c))))}
                      className="flex flex-col items-center"
                    >
                      <span
                        className={`mb-1 h-5 w-3 rounded-full transition-all duration-300 ${
                          lit
                            ? 'bg-gradient-to-t from-amber-500 via-amber-300 to-yellow-100 shadow-[0_0_12px_rgba(245,158,11,0.75)]'
                            : 'scale-50 bg-line-strong opacity-40'
                        }`}
                      />
                      <span className="h-9 w-3 rounded-t-xs border border-line bg-blush" />
                    </button>
                  ))}
                </div>
                <div className="h-8 w-36 rounded-t-xl rounded-b-md border border-line bg-blush/85" />
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs">
                  <span className="font-[family-name:var(--font-hand)] text-xl text-cherry">
                    {candles.every((c) => !c) ? 'Wish made ♡' : 'Tap each flame'}
                  </span>
                  {!candles.every((c) => !c) ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCandles([false, false, false]);
                        if (!reduced) {
                          confetti({
                            particleCount: 38,
                            spread: 60,
                            origin: { y: 0.65 },
                            colors: ['#D94A5C', '#F8E9AE', '#F8E2E6', '#A8BCA0'],
                          });
                        }
                      }}
                      className="font-medium text-muted underline underline-offset-4 hover:text-espresso"
                    >
                      Blow all
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCandles([true, true, true])}
                      className="font-medium text-muted underline underline-offset-4 hover:text-espresso"
                    >
                      Relight
                    </button>
                  )}
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-muted">Tap-to-blow candles with gentle confetti</p>
          </div>

          {/* 4. Flip a Polaroid */}
          <div className={cardBase}>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                04 · Flip Polaroid
              </p>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="mt-4 flex min-h-[168px] w-full items-center justify-center rounded-2xl border border-line bg-peach/30 p-4"
                style={{ perspective: '900px' }}
              >
                <motion.div
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={{ duration: 0.58, ease: EASE_SMOOTH }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative h-[146px] w-44 rounded-xs border border-line bg-[#FFFFFF] p-2 pb-6 shadow-md"
                >
                  <div
                    className="h-full w-full"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <img
                      src={PLAYGROUND_PHOTOS[0].url}
                      alt={PLAYGROUND_PHOTOS[0].caption}
                      className="h-[104px] w-full object-cover"
                    />
                    <p className="mt-1.5 text-center font-[family-name:var(--font-hand)] text-base leading-none text-[#352C29]">
                      tap to flip me ↻
                    </p>
                  </div>
                  <div
                    className="absolute inset-0 flex flex-col items-center justify-center rounded-xs bg-[#FAF6EE] p-4 text-center"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  >
                    <p className="font-[family-name:var(--font-hand)] text-xl leading-snug text-[#352C29]">
                      {PLAYGROUND_PHOTOS[0].back}
                    </p>
                  </div>
                </motion.div>
              </button>
            </div>
            <p className="mt-4 text-xs text-muted">Front photo &amp; hidden back-of-print note</p>
          </div>

          {/* 5. Bloom a digital flower */}
          <div className={`${cardBase} bg-pistachio/25`}>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                05 · Pressed bloom
              </p>
              <button
                type="button"
                onClick={() => setBloomed((b) => !b)}
                className="mt-4 flex min-h-[168px] w-full flex-col items-center justify-center rounded-2xl border border-line bg-card p-5 text-center"
              >
                <motion.svg
                  width="76"
                  height="76"
                  viewBox="0 0 100 100"
                  animate={{ scale: bloomed ? 1.15 : 0.88, rotate: bloomed ? 22 : 0 }}
                  transition={{ duration: 0.65, ease: EASE_SMOOTH }}
                >
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <ellipse
                      key={a}
                      cx="50"
                      cy={bloomed ? '24' : '35'}
                      rx={bloomed ? '13' : '8'}
                      ry={bloomed ? '22' : '13'}
                      fill="#D94A5C"
                      fillOpacity={bloomed ? '0.82' : '0.38'}
                      transform={`rotate(${a} 50 50)`}
                    />
                  ))}
                  <circle cx="50" cy="50" r="10" fill="#F8E9AE" stroke="#C93E51" strokeWidth="1.5" />
                </motion.svg>
                <p className="mt-2 font-[family-name:var(--font-hand)] text-xl text-espresso">
                  {bloomed ? '“So proud of who you are becoming.”' : 'Tap the bud to bloom'}
                </p>
              </button>
            </div>
            <p className="mt-4 text-xs text-muted">Soft botanical reveal with a secret note</p>
          </div>

          {/* 6. Open a surprise box */}
          <div className={`${cardBase} bg-lavender/25`}>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                06 · Surprise box
              </p>
              <button
                type="button"
                onClick={handleOpenBox}
                className="mt-4 flex min-h-[168px] w-full flex-col items-center justify-center rounded-2xl border border-line bg-card p-5 text-center"
              >
                <motion.div
                  animate={boxOpen ? { y: -8, scale: 1.08 } : { y: 0, scale: 1 }}
                  transition={{ duration: 0.45, ease: EASE_SMOOTH }}
                  className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cherry-soft text-cherry"
                >
                  <Gift className="h-7 w-7" />
                </motion.div>
                <p className="mt-3 font-[family-name:var(--font-hand)] text-2xl text-espresso">
                  {boxOpen ? 'Dinner at our favourite rooftop — Sat, 7:30 PM.' : 'Tap to lift the ribbon'}
                </p>
              </button>
            </div>
            <p className="mt-4 text-xs text-muted">Perfect for date clues &amp; surprise plans</p>
          </div>

          {!compact && (
            <>
              {/* 7. Reveal a hidden photograph */}
              <div className={cardBase}>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                    07 · Hidden photo
                  </p>
                  <button
                    type="button"
                    onClick={() => setHiddenPhotoOpen((v) => !v)}
                    className="relative mt-4 block h-[168px] w-full overflow-hidden rounded-2xl border border-line"
                  >
                    <img
                      src={SAMPLE_PHOTOS.oceanTwilight}
                      alt="Ocean twilight walk"
                      className={`h-full w-full object-cover transition-all duration-700 ${
                        hiddenPhotoOpen ? 'blur-0 scale-100' : 'blur-xl scale-110'
                      }`}
                    />
                    {!hiddenPhotoOpen && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface/45 text-espresso">
                        <Sparkles className="h-5 w-5 text-cherry" />
                        <span className="mt-1.5 font-[family-name:var(--font-hand)] text-2xl">
                          Tap to develop this memory
                        </span>
                      </div>
                    )}
                  </button>
                </div>
                <p className="mt-4 text-xs text-muted">Soft developing-film reveal</p>
              </div>

              {/* 8. Stamp a birthday ticket */}
              <div className={cardBase}>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                    08 · Admit-one ticket
                  </p>
                  <button
                    type="button"
                    onClick={() => setTicketStamped((v) => !v)}
                    className="relative mt-4 flex min-h-[168px] w-full flex-col justify-between rounded-2xl border-2 border-dashed border-cherry/45 bg-ivory p-5 text-left"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-subtle">
                      <span>NO. 1014-22</span>
                      <Ticket className="h-4 w-4 text-cherry" />
                    </div>
                    <div>
                      <p className="font-serif text-2xl text-espresso">Admit One · All Day</p>
                      <p className="font-[family-name:var(--font-hand)] text-xl text-cherry">
                        {ticketStamped ? 'Stamped & claimed!' : 'Tap to stamp your pass'}
                      </p>
                    </div>
                    {ticketStamped && (
                      <motion.span
                        initial={{ scale: 1.5, opacity: 0, rotate: -18 }}
                        animate={{ scale: 1, opacity: 1, rotate: -12 }}
                        className="absolute right-4 bottom-4 rounded-full border-2 border-cherry px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-cherry"
                      >
                        VALID
                      </motion.span>
                    )}
                  </button>
                </div>
                <p className="mt-4 text-xs text-muted">Vintage celebration pass interaction</p>
              </div>

              {/* 9. Folded secret note */}
              <div className={cardBase}>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                    09 · Folded note
                  </p>
                  <button
                    type="button"
                    onClick={() => setSecretOpen((v) => !v)}
                    className="mt-4 flex min-h-[168px] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-ivory p-5 text-center transition-colors hover:bg-cherry-soft/30"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-widest text-subtle">
                      {secretOpen ? 'Unfolded' : 'Sealed note'}
                    </span>
                    <p className="mt-2 font-[family-name:var(--font-hand)] text-2xl leading-snug text-espresso">
                      {secretOpen
                        ? '“You are still the first person I want to tell good news to.”'
                        : 'Tap to unfold a hidden postscript'}
                    </p>
                  </button>
                </div>
                <p className="mt-4 text-xs text-muted">Tucked at the end of letters &amp; timelines</p>
              </div>

              {/* 10. Memory timeline explorer */}
              <div className={cardBase}>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                    10 · Memory timeline
                  </p>
                  <div className="mt-4 flex min-h-[168px] flex-col justify-between rounded-2xl border border-line bg-ivory p-5">
                    <div>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-cherry">
                        <Calendar className="h-3 w-3" />
                        {MINI_TIMELINE[timelineIdx].date}
                      </span>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={timelineIdx}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.28 }}
                        >
                          <p className="mt-1.5 font-serif text-2xl text-espresso">
                            {MINI_TIMELINE[timelineIdx].title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            {MINI_TIMELINE[timelineIdx].note}
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                    <div className="mt-3 flex gap-1.5">
                      {MINI_TIMELINE.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={`View chapter ${i + 1}`}
                          onClick={() => setTimelineIdx(i)}
                          className={`h-2 rounded-full transition-all ${
                            timelineIdx === i ? 'w-7 bg-cherry' : 'w-2 bg-line-strong'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-xs text-muted">Dated chapters for anniversaries &amp; friendships</p>
              </div>

              {/* 11. Photo carousel */}
              <div className={cardBase}>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                    11 · Photo carousel
                  </p>
                  <div className="mt-4 flex min-h-[168px] items-center justify-between gap-2 rounded-2xl border border-line bg-ivory p-3">
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() => setPhotoIdx((i) => (i - 1 + PLAYGROUND_PHOTOS.length) % PLAYGROUND_PHOTOS.length)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink hover:border-cherry"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <div className="w-40 rounded-xs border border-line bg-[#FFFFFF] p-1.5 pb-4 shadow-xs">
                      <img
                        src={PLAYGROUND_PHOTOS[photoIdx].url}
                        alt={PLAYGROUND_PHOTOS[photoIdx].caption}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      <p className="mt-1 truncate text-center font-[family-name:var(--font-hand)] text-sm text-[#352C29]">
                        {PLAYGROUND_PHOTOS[photoIdx].caption}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => setPhotoIdx((i) => (i + 1) % PLAYGROUND_PHOTOS.length)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card text-ink hover:border-cherry"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="mt-4 text-xs text-muted">
                  Polaroid frame {photoIdx + 1} of {PLAYGROUND_PHOTOS.length}
                </p>
              </div>

              {/* 12. Press play vinyl soundtrack */}
              <div className={`${cardBase} bg-powder/25`}>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-subtle">
                    12 · Music box
                  </p>
                  <div className="mt-4 flex min-h-[168px] flex-col items-center justify-center rounded-2xl border border-line bg-card p-5 text-center">
                    <div className="flex items-center gap-4">
                      <motion.div
                        animate={playing && !reduced ? { rotate: 360 } : { rotate: 0 }}
                        transition={playing ? { duration: 7, repeat: Infinity, ease: 'linear' } : undefined}
                        className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-espresso bg-[#332E2B] shadow-sm"
                      >
                        <div className="h-5 w-5 rounded-full bg-cherry" />
                      </motion.div>
                      <button
                        type="button"
                        onClick={toggleAudio}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-espresso px-5 text-xs font-medium text-surface transition-colors hover:bg-cherry"
                      >
                        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        <span>{playing ? 'Pause' : 'Play demo'}</span>
                      </button>
                    </div>
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                      <Volume2 className="h-3.5 w-3.5 text-cherry" />
                      <span>Warm Music Box (Original)</span>
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-muted">Original instrumental audio with recipient controls</p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
