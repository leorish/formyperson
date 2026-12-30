import { ArrowRight, Monitor, Smartphone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { InteractivePlayground } from '../components/home/InteractivePlayground';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { GiftTemplateRenderer } from '../components/templates/GiftTemplateRenderer';
import { BlurText } from '../components/reactbits/BlurText';
import { ShinyText } from '../components/reactbits/ShinyText';
import { useApp } from '../lib/api';
import { Link, useRouter } from '../lib/router';
import {
  DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
  DEFAULT_THEME,
  SAMPLE_PHOTOS,
} from '../shared/templateRegistry';

const ACCENTS = [
  { name: 'Cherry Red', hex: '#C93E51' },
  { name: 'Burgundy', hex: '#883F52' },
  { name: 'Matcha', hex: '#4E6F44' },
  { name: 'Lavender', hex: '#6E4F94' },
  { name: 'Blue Hour', hex: '#3C5E8C' },
];

export function PlaygroundPage() {
  const { navigate } = useRouter();
  const { templates, setDemoCarryover } = useApp();
  const [name, setName] = useState('Riya');
  const [sender, setSender] = useState('Aarav');
  const [note, setNote] = useState(
    'Made this quiet little page so you always have a reminder of how much you mean to me.',
  );
  const [accent, setAccent] = useState('#C93E51');
  const [photo, setPhoto] = useState<string>(SAMPLE_PHOTOS.goldenHour);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const demoContent = useMemo(
    () => ({
      ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT,
      recipientName: name || 'Riya',
      senderName: sender || 'You',
      letterSalutation: `Dearest ${name || 'you'},`,
      headline: `For ${name || 'My Person'}`,
      letterBody: note,
      photos: [
        { id: 'pg-1', url: photo, caption: `for ${name || 'you'}`, rotation: -2, filter: 'warm' as const },
        ...DEFAULT_BIRTHDAY_ARCHIVE_CONTENT.photos.slice(1),
      ],
    }),
    [name, sender, note, photo],
  );

  const openInStudio = () => {
    setDemoCarryover({
      recipientName: name,
      senderName: sender,
      message: note,
      accentColor: accent,
      photoUrl: photo,
    });
    const match = templates.find((t) => t.status === 'published');
    navigate(match ? `/create/${match.slug}` : '/templates');
  };

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main>
        <section className="paper-grain py-14 lg:py-20">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <p className="fmp-meta-badge">
              <ShinyText>interactive playground</ShinyText>
            </p>
            <h1 className="display-section mt-3 text-espresso">
              <BlurText
                text="Test every little surprise."
                highlightWords={['surprise']}
                wordDelay={0.1}
                duration={1.0}
              />
            </h1>
            <p className="mt-3 max-w-xl text-base text-muted">
              Scratch cards, candle blowing, Polaroid flips, music boxes, and a live letter
              customiser — all ready to try before you create your own.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#magic"
                className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-xs font-medium text-cherry-ink soft-shadow"
              >
                Try 12 interactions
              </a>
              <a
                href="#try-editor"
                className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong bg-card px-6 text-xs font-medium text-espresso"
              >
                Try the live editor
              </a>
              <Link
                to="/templates"
                className="inline-flex min-h-[44px] items-center rounded-full border border-line bg-card/70 px-6 text-xs font-medium text-muted hover:text-espresso"
              >
                Browse templates
              </Link>
            </div>
          </div>
        </section>

        <InteractivePlayground />

        <section id="try-editor" className="border-t border-line/70 bg-lavender/25 py-20 lg:py-28">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry">
                  mini live customiser
                </p>
                <h2 className="display-section mt-1 text-espresso">
                  Make it sound like <em className="italic text-cherry">you.</em>
                </h2>
              </div>
              <div className="inline-flex self-start rounded-full border border-line bg-card p-1">
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-xs font-medium ${
                    viewport === 'desktop' ? 'bg-espresso text-surface' : 'text-muted'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-xs font-medium ${
                    viewport === 'mobile' ? 'bg-espresso text-surface' : 'text-muted'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  Mobile
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              <div className="space-y-4 rounded-[28px] border border-line bg-card p-6 soft-shadow lg:col-span-5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-medium text-muted">
                    Their name
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={32}
                      className="mt-1 w-full rounded-xl border border-line bg-ivory px-3 py-2 text-sm text-ink"
                    />
                  </label>
                  <label className="block text-xs font-medium text-muted">
                    Your name
                    <input
                      value={sender}
                      onChange={(e) => setSender(e.target.value)}
                      maxLength={32}
                      className="mt-1 w-full rounded-xl border border-line bg-ivory px-3 py-2 text-sm text-ink"
                    />
                  </label>
                </div>
                <label className="block text-xs font-medium text-muted">
                  Your note
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={240}
                    className="mt-1 w-full rounded-xl border border-line bg-ivory px-3 py-2 text-sm text-ink"
                  />
                </label>
                <div>
                  <p className="text-xs font-medium text-muted">Accent</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ACCENTS.map((s) => (
                      <button
                        key={s.hex}
                        type="button"
                        aria-label={s.name}
                        onClick={() => setAccent(s.hex)}
                        className={`h-8 w-8 rounded-full border-2 ${
                          accent === s.hex ? 'border-espresso scale-110' : 'border-white'
                        }`}
                        style={{ backgroundColor: s.hex }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted">Photo</p>
                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {[
                      SAMPLE_PHOTOS.goldenHour,
                      SAMPLE_PHOTOS.birthdayCake,
                      SAMPLE_PHOTOS.coffeeLetters,
                      SAMPLE_PHOTOS.oceanTwilight,
                    ].map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setPhoto(src)}
                        className={`overflow-hidden rounded-xl border-2 ${
                          photo === src ? 'border-cherry' : 'border-transparent opacity-70'
                        }`}
                      >
                        <img src={src} alt="Sample memory" className="aspect-[4/3] w-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openInStudio}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow hover:bg-cherry-strong"
                >
                  <span>Continue in Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <div className="lg:col-span-7">
                <div className={`mx-auto transition-all duration-300 ${viewport === 'mobile' ? 'max-w-[360px]' : 'w-full'}`}>
                  <GiftTemplateRenderer
                    rendererKey="birthday-archive"
                    mode="live-demo"
                    content={demoContent}
                    theme={{ ...DEFAULT_THEME, accentColor: accent }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
