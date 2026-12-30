import {
  ArrowRight,
  ChevronDown,
  Heart,
  Monitor,
  Play,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { EmotionalStorytelling } from '../components/home/EmotionalStorytelling';
import { HeroMemoryComposition } from '../components/home/HeroMemoryComposition';
import { InteractivePlayground } from '../components/home/InteractivePlayground';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { GiftTemplateRenderer } from '../components/templates/GiftTemplateRenderer';
import { HeartDoodle, HeartMark } from '../components/ui/HeartMark';
import { SectionReveal } from '../components/ui/SectionReveal';
import { BlurText } from '../components/reactbits/BlurText';
import { Magnet } from '../components/reactbits/Magnet';
import { ScrollRevealText } from '../components/reactbits/ScrollRevealText';
import { ShinyText } from '../components/reactbits/ShinyText';
import { TiltedCard } from '../components/reactbits/TiltedCard';
import { useApp } from '../lib/api';
import { EASE_SMOOTH, gsap } from '../lib/motion';
import { Link, useRouter } from '../lib/router';
import {
  DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  DEFAULT_LOVE_LETTER_CONTENT,
  DEFAULT_THEME,
  RELATIONSHIP_OPTIONS,
  SAMPLE_PHOTOS,
} from '../shared/templateRegistry';

const OCCASION_CARDS = [
  {
    slug: 'birthday',
    name: 'Birthday',
    tagline: 'Candles, filmstrips & wishes.',
    note: 'better than a HBD text',
    image: '/birthday.jpg',
    bg: 'bg-[#FCF3D4]',
    accent: 'text-[#8C5B1A]',
  },
  {
    slug: 'anniversary',
    name: 'Anniversary',
    tagline: 'Every chapter that brought you here.',
    note: 'still choosing you',
    image: '/golden.jpg',
    bg: 'bg-[#F8F3EC]',
    accent: 'text-[#883F52]',
  },
  {
    slug: 'friendship',
    name: 'Friendship',
    tagline: 'Inside jokes & photobooth lore.',
    note: 'platonic soulmate',
    image: '/coffee.jpg',
    bg: 'bg-[#E6F0F8]',
    accent: 'text-[#3C5E8C]',
  },
  {
    slug: 'long-distance',
    name: 'Long Distance',
    tagline: 'Postcards & same-sky keepsakes.',
    note: 'miles apart, still us',
    image: '/ocean.jpg',
    bg: 'bg-[#EFEAF8]',
    accent: 'text-[#6E4F94]',
  },
  {
    slug: 'confession',
    name: 'Confession',
    tagline: 'Folded letters you kept in drafts.',
    note: 'say it out loud',
    image: '/flowers.jpg',
    bg: 'bg-[#FBE8EC]',
    accent: 'text-[#B83246]',
  },
  {
    slug: 'thank-you',
    name: 'Thank You',
    tagline: 'Pressed blooms & genuine gratitude.',
    note: 'for showing up',
    image: '/flowers.jpg',
    bg: 'bg-[#E8F1E3]',
    accent: 'text-[#4E6F44]',
  },
  {
    slug: 'apology',
    name: 'Apology',
    tagline: 'When sorry deserves real care.',
    note: 'i care about us',
    image: '/coffee.jpg',
    bg: 'bg-[#F7F5F2]',
    accent: 'text-[#5C534E]',
  },
  {
    slug: 'just-because',
    name: 'Just Because',
    tagline: 'Polaroids for an ordinary Tuesday.',
    note: 'no date needed',
    image: '/midnight.jpg',
    bg: 'bg-[#FBECE2]',
    accent: 'text-[#A04E36]',
  },
];

const REL_PASTELS = [
  'bg-blush/55',
  'bg-butter/50',
  'bg-peach/55',
  'bg-powder/60',
  'bg-blush/45',
  'bg-pistachio/55',
  'bg-lavender/55',
  'bg-butter/40',
  'bg-pistachio/45',
];

const DEMO_ACCENTS = [
  { name: 'Cherry Red', hex: '#C93E51' },
  { name: 'Deep Burgundy', hex: '#883F52' },
  { name: 'Matcha Green', hex: '#4E6F44' },
  { name: 'Lavender Plum', hex: '#6E4F94' },
  { name: 'Blue Hour', hex: '#3C5E8C' },
];

const DEMO_SAMPLE_PHOTOS = [
  { label: 'Golden Hour', url: SAMPLE_PHOTOS.goldenHour },
  { label: 'Birthday Cake', url: SAMPLE_PHOTOS.birthdayCake },
  { label: 'Cafe Letters', url: SAMPLE_PHOTOS.coffeeLetters },
  { label: 'Twilight Walk', url: SAMPLE_PHOTOS.oceanTwilight },
];

const FAQ_ITEMS = [
  {
    q: 'Do I need to know coding?',
    a: 'Not at all. Pick a template, swap in your photos and words inside our visual studio, preview everything live on mobile and desktop, and publish when it feels right.',
  },
  {
    q: 'Can I preview my gift before paying?',
    a: 'Yes. You can open interactive demos, test the live customiser right here on the homepage, and build and preview your full draft before checkout.',
  },
  {
    q: 'Will my person need an account to open it?',
    a: 'Never. Once published, they simply tap your shareable link and open their gift immediately in any phone or desktop browser.',
  },
  {
    q: 'Can I keep the website private?',
    a: 'Published gift pages use unguessable random URLs and include noindex tags so search engines do not list them. For a lock screen before viewing, pick Your Little Universe to set a passcode.',
  },
  {
    q: 'Can I add music and my own photos?',
    a: 'Yes. Upload JPEG, PNG, or WebP photos directly from your phone or computer into private storage. Made With Love and Your Little Universe include our original music box soundtracks.',
  },
  {
    q: 'How long does my gift stay live?',
    a: 'Hosting duration depends on the one-time package you choose: 30 days on Little Note, 90 days on Made With Love, or 365 days on Your Little Universe, with optional renewals.',
  },
];

export function HomePage() {
  const { navigate } = useRouter();
  const reduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const {
    templates,
    reviews,
    favouriteTemplateIds,
    toggleFavourite,
    selectedRelationship,
    setSelectedRelationship,
    setDemoCarryover,
    trackEvent,
  } = useApp();

  const [sampleOpen, setSampleOpen] = useState(false);
  const [demoName, setDemoName] = useState('Riya');
  const [demoSender, setDemoSender] = useState('Aarav');
  const [demoMessage, setDemoMessage] = useState(
    'Turned a tiny piece of our camera roll into this page so you never forget how loved you are.',
  );
  const [demoAccent, setDemoAccent] = useState('#C93E51');
  const [demoPhoto, setDemoPhoto] = useState<string>(SAMPLE_PHOTOS.goldenHour);
  const [demoViewport, setDemoViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    trackEvent('homepage_viewed');
  }, [trackEvent]);

  // Choreographed GSAP hero entrance (only non-BlurText elements so Motion & GSAP never collide)
  useEffect(() => {
    if (reduced || !heroRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-kicker', { y: 14, opacity: 0, duration: 0.85 }, 0.05)
        .from('.hero-body', { y: 18, opacity: 0, duration: 0.9 }, 0.65)
        .from('.hero-cta', { y: 14, opacity: 0, stagger: 0.1, duration: 0.75 }, 0.85);
    }, heroRef);
    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    if (!sampleOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSampleOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sampleOpen]);

  const activeRelObj = useMemo(
    () => RELATIONSHIP_OPTIONS.find((r) => r.id === selectedRelationship) ?? null,
    [selectedRelationship],
  );

  const featuredTemplates = useMemo(() => {
    const base = templates.filter((t) => t.isFeatured || t.status === 'published');
    if (!selectedRelationship) return base.slice(0, 6);
    const matching = base.filter((t) => t.relationshipTags.includes(selectedRelationship));
    const others = base.filter((t) => !t.relationshipTags.includes(selectedRelationship));
    return [...matching, ...others].slice(0, 6);
  }, [templates, selectedRelationship]);

  const demoContent = useMemo(
    () => ({
      ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
      recipientName: demoName || 'Riya',
      senderName: demoSender || 'You',
      letterSalutation: `Dearest ${demoName || 'you'},`,
      headline: `For ${demoName || 'My Person'}`,
      letterBody: demoMessage,
      photos: [
        {
          id: 'demo-1',
          url: demoPhoto,
          caption: `made for ${demoName || 'you'}`,
          rotation: -2,
          filter: 'warm' as const,
        },
        ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT.photos.slice(1),
      ],
    }),
    [demoName, demoSender, demoMessage, demoPhoto],
  );

  const handleProceedFromDemo = () => {
    setDemoCarryover({
      recipientName: demoName,
      senderName: demoSender,
      message: demoMessage,
      accentColor: demoAccent,
      photoUrl: demoPhoto,
    });
    const match = templates.find(
      (t) => t.rendererKey === 'birthday-archive' && t.status === 'published',
    );
    navigate(match ? `/create/${match.slug}` : '/templates');
  };

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main>
        {/* ================================================================= */}
        {/* HERO — "A little piece of us."                                    */}
        {/* ================================================================= */}
        <section
          ref={heroRef}
          className="relative overflow-hidden paper-grain pt-8 pb-20 sm:pt-12 lg:pt-14 lg:pb-24"
        >
          <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:px-10">
            {/* Left Copy */}
            <div className="relative z-10 text-center lg:col-span-6 lg:text-left">
              <p className="hero-kicker inline-flex items-center gap-2">
                <span className="fmp-meta-badge">
                  <HeartDoodle className="h-3.5 w-3.5 text-cherry" />
                  <ShinyText>made for your favourite human</ShinyText>
                </span>
              </p>

              <h1 className="display-hero mt-4 text-espresso">
                <BlurText
                  text="Some feelings deserve"
                  delay={0.14}
                  wordDelay={0.11}
                  duration={1.05}
                  className="block"
                />
                <BlurText
                  text="more than a text."
                  delay={0.42}
                  wordDelay={0.11}
                  duration={1.1}
                  className="block italic text-cherry"
                />
              </h1>

              <p className="hero-body mx-auto mt-6 max-w-[490px] text-base leading-relaxed text-muted sm:text-[18px] lg:mx-0">
                Turn your favourite photos, inside jokes, voice notes and things you never quite
                said into a little website made just for them.
              </p>

              <div className="hero-cta mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                <Magnet strength={0.2} className="w-full sm:w-auto">
                  <motion.button
                    type="button"
                    whileHover={reduced ? undefined : { y: -2 }}
                    whileTap={reduced ? undefined : { scale: 0.97 }}
                    onClick={() => navigate('/templates')}
                    className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-cherry px-8 text-[15px] font-medium text-cherry-ink soft-shadow transition-colors hover:bg-cherry-strong sm:w-auto"
                  >
                    <span>Create a surprise</span>
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                </Magnet>

                <Magnet strength={0.14} className="w-full sm:w-auto">
                  <motion.button
                    type="button"
                    whileHover={reduced ? undefined : { y: -2 }}
                    whileTap={reduced ? undefined : { scale: 0.97 }}
                    onClick={() => setSampleOpen(true)}
                    className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-card px-7 text-[15px] font-medium text-espresso transition-colors hover:border-cherry/50 sm:w-auto"
                  >
                    <Play className="h-3.5 w-3.5 fill-cherry text-cherry" />
                    <span>Open a sample gift</span>
                  </motion.button>
                </Magnet>
              </div>

              <p className="hero-cta mt-5 text-xs text-subtle">
                No coding. Just your memories. Preview freely before you publish.
              </p>
            </div>

            {/* Right Interactive Memory Composition */}
            <div className="lg:col-span-6">
              <HeroMemoryComposition onOpenSample={() => setSampleOpen(true)} />
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* EMOTIONAL SCROLL STORYTELLING                                     */}
        {/* ================================================================= */}
        <EmotionalStorytelling />

        {/* ================================================================= */}
        {/* WHO IS YOUR PERSON?                                               */}
        {/* ================================================================= */}
        <section className="border-t border-line/70 bg-surface py-20 lg:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <SectionReveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry sm:text-3xl">
                    start with them
                  </p>
                  <h2 className="display-section mt-1 text-espresso">
                    Okay, who’s <em className="italic text-cherry">your person?</em>
                  </h2>
                  <p className="mt-2.5 text-base text-muted">
                    We’ll help you find something that feels like them.
                  </p>
                </div>
                {selectedRelationship && (
                  <button
                    type="button"
                    onClick={() => setSelectedRelationship(null)}
                    className="self-start text-xs font-medium text-cherry underline underline-offset-4 sm:self-auto"
                  >
                    Clear selection
                  </button>
                )}
              </div>
            </SectionReveal>

            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {RELATIONSHIP_OPTIONS.map((rel, idx) => {
                const isSelected = selectedRelationship === rel.id;
                return (
                  <motion.button
                    key={rel.id}
                    type="button"
                    aria-pressed={isSelected}
                    whileHover={reduced ? undefined : { y: -3 }}
                    whileTap={reduced ? undefined : { scale: 0.985 }}
                    transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                    onClick={() => setSelectedRelationship(isSelected ? null : rel.id)}
                    className={`group flex min-h-[112px] items-start justify-between rounded-[24px] border p-6 text-left transition-all duration-300 ${
                      REL_PASTELS[idx % REL_PASTELS.length]
                    } ${
                      isSelected
                        ? 'border-cherry ring-2 ring-cherry/20 soft-shadow'
                        : 'border-line/80 hover:border-cherry/40 card-shadow'
                    }`}
                  >
                    <div>
                      <p className="font-serif text-[28px] leading-tight text-espresso">
                        {rel.label}
                      </p>
                      <p className="mt-1.5 text-xs text-muted">{rel.vibe}</p>
                    </div>
                    <span
                      className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? 'border-cherry bg-cherry text-white'
                          : 'border-line bg-card/85 text-rose group-hover:text-cherry'
                      }`}
                    >
                      <HeartMark className="h-4 w-4" filled={isSelected} />
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {activeRelObj && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cherry/25 bg-cherry-soft/35 px-6 py-4"
              >
                <p className="text-sm text-espresso">
                  Picking ideas for <strong>{activeRelObj.label.toLowerCase()}</strong> —{' '}
                  <span className="text-muted">{activeRelObj.vibe}.</span>
                </p>
                <Link
                  to={`/templates?relationship=${activeRelObj.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cherry hover:underline underline-offset-4"
                >
                  <span>Browse matching templates</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            )}
          </div>
        </section>

        {/* ================================================================= */}
        {/* OCCASIONS GALLERY                                                 */}
        {/* ================================================================= */}
        <section id="occasions" className="border-t border-line/70 bg-ivory py-20 lg:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <SectionReveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry sm:text-3xl">
                    or maybe you don’t need a date
                  </p>
                  <h2 className="display-section mt-1 text-espresso">
                    What’s the <em className="italic text-cherry">occasion?</em>
                  </h2>
                </div>
                <Link
                  to="/templates"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-espresso hover:text-cherry"
                >
                  <span>Explore full gallery</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </SectionReveal>

            <div className="hide-scrollbar mt-10 flex snap-x gap-5 overflow-x-auto pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
              {OCCASION_CARDS.map((card) => (
                <TiltedCard
                  key={card.slug}
                  maxTilt={4.5}
                  className="w-[270px] shrink-0 snap-start rounded-[26px] sm:w-auto"
                >
                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('occasion_selected', { occasionSlug: card.slug });
                      navigate(`/occasions/${card.slug}`);
                    }}
                    className={`group flex h-full w-full flex-col overflow-hidden rounded-[26px] border border-line/80 p-3 text-left transition-all duration-500 soft-shadow ${card.bg}`}
                  >
                    <div className="overflow-hidden rounded-[18px] bg-card">
                      <img
                        src={card.image}
                        alt={card.name}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between px-2.5 pt-4 pb-2">
                      <div>
                        <p className={`font-[family-name:var(--font-hand)] text-xl leading-none ${card.accent}`}>
                          {card.note}
                        </p>
                        <h3 className="mt-1.5 font-serif text-[30px] leading-none text-espresso">
                          {card.name}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-muted">{card.tagline}</p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-espresso transition-colors group-hover:text-cherry">
                        <span>Open {card.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </button>
                </TiltedCard>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* FEATURED CATALOG (real DB records only)                           */}
        {/* ================================================================= */}
        {featuredTemplates.length > 0 && (
          <section className="border-t border-line/70 bg-surface py-20 lg:py-28">
            <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="display-section text-espresso">
                    Little websites. <em className="italic text-cherry">Big feelings.</em>
                  </h2>
                  <p className="mt-2 text-base text-muted">
                    {activeRelObj
                      ? `Curated first for ${activeRelObj.label.toLowerCase()} — or browse everything.`
                      : 'Pick a starting point and make every word and photo yours.'}
                  </p>
                </div>
                <Link
                  to="/templates"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-cherry hover:underline underline-offset-4"
                >
                  <span>View all templates</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {featuredTemplates.map((tpl) => {
                  const isFav = favouriteTemplateIds.includes(tpl.id);
                  const isComingSoon = tpl.status === 'coming_soon';
                  return (
                    <article
                      key={tpl.slug}
                      className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-card card-shadow transition-all duration-400 hover:-translate-y-1 hover:soft-shadow"
                    >
                      <div>
                        <div className="relative overflow-hidden bg-porcelain p-2.5 pb-0">
                          <Link to={`/templates/${tpl.slug}`} className="block overflow-hidden rounded-[20px]">
                            <img
                              src={tpl.thumbnailUrl}
                              alt={tpl.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                            />
                          </Link>
                          <button
                            type="button"
                            aria-label={isFav ? `Remove ${tpl.name} from saved` : `Save ${tpl.name}`}
                            onClick={() => void toggleFavourite(tpl.id, tpl.slug)}
                            className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-card/92 text-espresso shadow-xs backdrop-blur-sm transition-transform hover:scale-105"
                          >
                            <Heart className={`h-4 w-4 ${isFav ? 'fill-cherry text-cherry' : ''}`} />
                          </button>
                        </div>

                        <div className="p-6">
                          <div className="flex items-center justify-between text-xs text-subtle">
                            <span>
                              {tpl.occasionTags[0]?.replace(/-/g, ' ') || 'All occasions'}
                              {tpl.isNew && !isComingSoon && ' · New'}
                            </span>
                            <span className="font-mono font-medium tabular-nums text-espresso">
                              {isComingSoon ? 'Soon' : `From ₹${tpl.startingPriceInr}`}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-serif text-3xl text-espresso">
                            <Link to={`/templates/${tpl.slug}`} className="hover:text-cherry">
                              {tpl.name}
                            </Link>
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-muted">{tpl.tagline}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 border-t border-line/70 px-6 py-4">
                        <Link
                          to={isComingSoon ? `/templates/${tpl.slug}` : `/demo/${tpl.slug}`}
                          className="flex min-h-[42px] flex-1 items-center justify-center rounded-full border border-line bg-card px-3 text-xs font-medium text-espresso transition-colors hover:border-line-strong"
                        >
                          {isComingSoon ? 'Details' : 'Live preview'}
                        </Link>
                        {!isComingSoon && (
                          <Link
                            to={`/create/${tpl.slug}`}
                            className="flex min-h-[42px] flex-1 items-center justify-center rounded-full bg-cherry px-3 text-xs font-medium text-cherry-ink transition-colors hover:bg-cherry-strong"
                          >
                            Make it yours
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* LIVE PERSONALISATION DEMO                                         */}
        {/* ================================================================= */}
        <section id="try" className="border-t border-line/70 bg-blush/30 py-20 lg:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry sm:text-3xl">
                  no sign-in needed — try editing right here
                </p>
                <h2 className="display-section mt-1 text-espresso">
                  Wait, you can actually <em className="italic text-cherry">make it yours.</em>
                </h2>
              </div>

              <div className="inline-flex self-start rounded-full border border-line bg-card p-1 card-shadow md:self-auto">
                <button
                  type="button"
                  onClick={() => setDemoViewport('desktop')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors ${
                    demoViewport === 'desktop' ? 'bg-espresso text-surface' : 'text-muted hover:text-espresso'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDemoViewport('mobile')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors ${
                    demoViewport === 'mobile' ? 'bg-espresso text-surface' : 'text-muted hover:text-espresso'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="rounded-[28px] border border-line bg-card p-6 soft-shadow sm:p-7 lg:col-span-5">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="home-demo-name" className="block text-xs font-medium text-muted">
                        Their name
                      </label>
                      <input
                        id="home-demo-name"
                        type="text"
                        value={demoName}
                        onChange={(e) => setDemoName(e.target.value)}
                        maxLength={32}
                        className="mt-1.5 w-full rounded-xl border border-line bg-ivory px-3.5 py-2.5 text-sm text-ink focus:border-cherry focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="home-demo-sender" className="block text-xs font-medium text-muted">
                        Your name
                      </label>
                      <input
                        id="home-demo-sender"
                        type="text"
                        value={demoSender}
                        onChange={(e) => setDemoSender(e.target.value)}
                        maxLength={32}
                        className="mt-1.5 w-full rounded-xl border border-line bg-ivory px-3.5 py-2.5 text-sm text-ink focus:border-cherry focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="home-demo-note" className="block text-xs font-medium text-muted">
                      A short note
                    </label>
                    <textarea
                      id="home-demo-note"
                      rows={3}
                      value={demoMessage}
                      onChange={(e) => setDemoMessage(e.target.value)}
                      maxLength={240}
                      className="mt-1.5 w-full rounded-xl border border-line bg-ivory px-3.5 py-2.5 text-sm leading-relaxed text-ink focus:border-cherry focus:outline-none"
                    />
                  </div>

                  <div>
                    <p className="text-xs font-medium text-muted">Accent colour</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      {DEMO_ACCENTS.map((swatch) => (
                        <button
                          key={swatch.hex}
                          type="button"
                          aria-label={swatch.name}
                          onClick={() => setDemoAccent(swatch.hex)}
                          className={`h-9 w-9 rounded-full border-2 transition-transform ${
                            demoAccent === swatch.hex
                              ? 'scale-110 border-espresso'
                              : 'border-white shadow-xs'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-muted">Sample photograph</p>
                    <div className="mt-2 grid grid-cols-4 gap-2">
                      {DEMO_SAMPLE_PHOTOS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => setDemoPhoto(item.url)}
                          className={`overflow-hidden rounded-xl border-2 transition-all ${
                            demoPhoto === item.url
                              ? 'border-cherry opacity-100'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={item.url}
                            alt={item.label}
                            className="aspect-[4/3] w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedFromDemo}
                    className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow transition-colors hover:bg-cherry-strong"
                  >
                    <span>Okay, let’s make one</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="mb-2.5 text-right font-[family-name:var(--font-hand)] text-2xl text-cherry">
                  see? it’s already yours ↓
                </p>
                <div
                  className={`mx-auto transition-all duration-500 ${
                    demoViewport === 'mobile' ? 'max-w-[360px]' : 'w-full'
                  }`}
                >
                  <GiftTemplateRenderer
                    rendererKey="birthday-archive"
                    mode="live-demo"
                    content={demoContent}
                    theme={{ ...DEFAULT_THEME, accentColor: demoAccent }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* INTERACTIVE PLAYGROUND (TEASER)                                   */}
        {/* ================================================================= */}
        <InteractivePlayground compact />
        <div className="bg-surface pb-20 text-center">
          <Link
            to="/playground"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-line-strong bg-card px-7 text-sm font-medium text-espresso card-shadow transition-colors hover:border-cherry hover:text-cherry"
          >
            <Sparkles className="h-4 w-4 text-cherry" />
            <span>Explore all 12 interactive demos</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* ================================================================= */}
        {/* HOW IT WORKS                                                      */}
        {/* ================================================================= */}
        <section id="how-it-works" className="border-t border-line/70 bg-ivory py-20 lg:py-28">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10">
            <ScrollRevealText className="text-center">
              <p className="fmp-meta-badge mx-auto">
                <ShinyText>easier than making a playlist</ShinyText>
              </p>
              <h2 className="display-section mt-3 text-espresso">
                Three quiet steps to <em className="italic text-cherry">their favourite gift.</em>
              </h2>
            </ScrollRevealText>

            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[
                {
                  num: '01',
                  title: 'Pick a vibe',
                  body: 'Choose an occasion, a relationship, or a stationery aesthetic that feels unmistakably like your person.',
                  tint: 'bg-butter/35',
                },
                {
                  num: '02',
                  title: 'Drop in your memories',
                  body: 'Swap photos, add handwritten captions, write your letter, toggle sections, or ask our optional writing helper.',
                  tint: 'bg-blush/40',
                },
                {
                  num: '03',
                  title: 'Send your little link',
                  body: 'Publish when it feels ready. Share a private link, WhatsApp message, QR code, or Instagram Story teaser.',
                  tint: 'bg-pistachio/40',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className={`rounded-[28px] border border-line/80 p-8 card-shadow ${step.tint}`}
                >
                  <span className="font-mono text-xs font-medium tracking-widest text-cherry">
                    STEP {step.num}
                  </span>
                  <h3 className="mt-4 font-serif text-3xl text-espresso">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* APPROVED REVIEWS (real DB only)                                   */}
        {/* ================================================================= */}
        {reviews.length > 0 && (
          <section className="border-t border-line/70 bg-surface py-20">
            <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-10">
              <h2 className="display-section text-espresso">Notes from creators</h2>
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
                {reviews.map((r) => (
                  <figure
                    key={r.id}
                    className="rounded-[26px] border border-line bg-card p-7 card-shadow"
                  >
                    <blockquote className="font-serif text-2xl leading-snug text-espresso">
                      “{r.quote}”
                    </blockquote>
                    <figcaption className="mt-4 text-xs text-muted">
                      {r.authorLabel}
                      {r.verifiedPurchase ? ' · Verified creation' : ''}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* FAQ                                                               */}
        {/* ================================================================= */}
        <section id="faq" className="border-t border-line/70 bg-surface py-20 lg:py-28">
          <div className="mx-auto max-w-[880px] px-5 sm:px-8 lg:px-10">
            <ScrollRevealText>
              <p className="fmp-meta-badge">
                <ShinyText>good to know</ShinyText>
              </p>
              <h2 className="display-section mt-3 text-espresso">
                Questions people usually ask.
              </h2>
            </ScrollRevealText>

            <div className="mt-10 divide-y divide-line border-y border-line">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="font-serif text-2xl text-espresso sm:text-[28px]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-muted transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-cherry' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Sample Gift Expansion Modal */}
      <AnimatePresence>
        {sampleOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-ivory"
            role="dialog"
            aria-modal="true"
            aria-label="Sample interactive gift preview"
          >
            <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-3.5 sm:px-8">
              <div className="flex items-center gap-2.5 min-w-0">
                <HeartMark className="h-4 w-4 text-cherry shrink-0" />
                <span className="truncate text-xs font-medium text-muted">
                  Sample gift preview · A Letter I Never Sent
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSampleOpen(false);
                    navigate('/templates');
                  }}
                  className="hidden sm:inline-flex min-h-[38px] items-center rounded-full bg-cherry px-4 text-xs font-medium text-white hover:bg-cherry-strong"
                >
                  Make one for your person
                </button>
                <button
                  type="button"
                  aria-label="Close sample gift"
                  onClick={() => setSampleOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-espresso hover:border-cherry"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              <GiftTemplateRenderer
                rendererKey="love-letter"
                mode="preview"
                content={DEFAULT_LOVE_LETTER_CONTENT}
                theme={DEFAULT_THEME}
                showAttribution
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
