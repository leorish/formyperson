import { Lock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FormEvent, useEffect, useState } from 'react';
import { GiftTemplateRenderer } from '../components/templates/GiftTemplateRenderer';
import { HeartMark } from '../components/ui/HeartMark';
import { useApp } from '../lib/api';
import { authFetch } from '../lib/firebase';
import { EASE_SMOOTH } from '../lib/motion';
import { Link } from '../lib/router';
import { GiftContent, GiftTheme, RendererKey } from '../shared/templateRegistry';

interface PublicationResponse {
  locked: boolean;
  slug: string;
  templateSlug: string;
  rendererKey?: RendererKey;
  planSlug?: string;
  recipientName?: string;
  occasion?: string;
  content?: GiftContent;
  theme?: GiftTheme;
  mediaAccessToken?: string;
}

export function RecipientGiftPage({ slug }: { slug: string }) {
  const reduced = useReducedMotion();
  const [data, setData] = useState<PublicationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [passcode, setPasscode] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);

  // Exclude personal recipient pages from search engines by default
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    const previous = meta.getAttribute('content') || '';
    meta.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (created && meta) meta.remove();
      else if (meta) meta.setAttribute('content', previous);
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`/api/publications/${encodeURIComponent(slug)}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'This gift page could not be found.');
        if (active) setData(json);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Gift unavailable.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleUnlock = async (event: FormEvent) => {
    event.preventDefault();
    setUnlockError(null);
    setUnlocking(true);
    try {
      const res = await fetch(`/api/publications/${encodeURIComponent(slug)}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Incorrect passcode.');
      setData(json);
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Could not unlock.');
    } finally {
      setUnlocking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center paper-grain px-6 text-center">
        <HeartMark className="h-7 w-7 text-cherry" />
        <p className="mt-3 font-[family-name:var(--font-hand)] text-2xl text-muted">
          Opening something made just for you...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center paper-grain px-6 text-center">
        <div className="max-w-md rounded-[28px] border border-line bg-card p-8 soft-shadow">
          <h1 className="font-serif text-4xl text-espresso">We couldn’t open this page.</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{error}</p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-[44px] items-center rounded-full border border-line-strong px-6 text-xs font-medium text-espresso"
          >
            Go to ForMyPerson
          </Link>
        </div>
      </div>
    );
  }

  if (data.locked) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center paper-grain px-6">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-md rounded-[28px] border border-line bg-card p-8 text-center soft-shadow"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cherry text-white soft-shadow">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 font-[family-name:var(--font-hand)] text-2xl text-cherry">
            sealed for {data.recipientName}
          </p>
          <h1 className="mt-1 font-serif text-4xl text-espresso">Enter the secret passcode</h1>
          <p className="mt-2 text-xs text-muted">
            Someone locked this little corner of the internet just for the two of you.
          </p>

          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Secret passcode"
            className="mt-5 w-full rounded-xl border border-line bg-ivory px-4 py-3 text-center text-sm text-ink focus:border-cherry focus:outline-none"
          />
          {unlockError && <p className="mt-2 text-xs text-cherry">{unlockError}</p>}

          <button
            type="submit"
            disabled={unlocking}
            className="mt-4 flex min-h-[48px] w-full items-center justify-center rounded-full bg-cherry text-sm font-medium text-cherry-ink soft-shadow hover:bg-cherry-strong"
          >
            {unlocking ? 'Opening...' : 'Open my surprise'}
          </button>
        </form>
      </div>
    );
  }

  // Magical Envelope Opening Sequence (skippable, adapts to recipient theme)
  if (!envelopeOpened && !reduced) {
    const isDark = data.theme?.paperColor === '#08080B';
    return (
      <div
        className="flex min-h-dvh flex-col items-center justify-center px-6 text-center"
        style={{
          backgroundColor: isDark ? '#0C0C0E' : data.theme?.paperColor || '#FAF8F5',
          color: isDark ? '#FAFAFA' : '#252322',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE_SMOOTH }}
          className="flex max-w-md flex-col items-center"
        >
          <p
            className="font-[family-name:var(--font-hand)] text-3xl"
            style={{ color: data.theme?.accentColor || '#C93E51' }}
          >
            Hey {data.content?.recipientName || data.recipientName || 'you'},
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">
            someone made something for you.
          </h1>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04, y: -4 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setEnvelopeOpened(true)}
            className="mt-10 flex h-48 w-72 flex-col items-center justify-center rounded-[24px] border border-[#E0D3C3] bg-[#F5EDE2] text-[#252322] float-shadow"
          >
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full text-white soft-shadow"
              style={{ backgroundColor: data.theme?.accentColor || '#C93E51' }}
            >
              <HeartMark className="h-6 w-6" />
            </span>
            <span className="mt-4 font-[family-name:var(--font-hand)] text-2xl text-[#6C625D]">
              tap the heart to open
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => setEnvelopeOpened(true)}
            className="mt-8 text-xs font-medium opacity-65 underline underline-offset-4 hover:opacity-100"
          >
            Skip intro
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <GiftTemplateRenderer
      rendererKey={data.rendererKey || 'birthday-archive'}
      mode="published"
      content={data.content!}
      theme={data.theme!}
      mediaAccessToken={data.mediaAccessToken}
      showAttribution={data.planSlug === 'little-note'}
    />
  );
}

export function AuthorizedPreviewPage({ projectId }: { projectId: string }) {
  const { firebaseUser, signIn } = useApp();
  const [record, setRecord] = useState<{
    rendererKey: RendererKey;
    templateSlug: string;
    content: GiftContent;
    theme: GiftTheme;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseUser) return;
    let active = true;
    (async () => {
      try {
        const res = await authFetch(`/api/projects/${projectId}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Could not preview draft.');
        if (active) {
          setRecord({
            rendererKey: json.template.rendererKey,
            templateSlug: json.template.slug,
            content: json.project.content,
            theme: json.project.theme,
          });
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Preview unavailable.');
      }
    })();
    return () => {
      active = false;
    };
  }, [firebaseUser, projectId]);

  if (!firebaseUser) {
    return (
      <div className="flex min-h-dvh items-center justify-center paper-grain px-6">
        <div className="rounded-[28px] border border-line bg-card p-8 text-center soft-shadow">
          <h1 className="font-serif text-3xl text-espresso">Sign in to preview your draft</h1>
          <button
            type="button"
            onClick={() => void signIn()}
            className="mt-5 min-h-[44px] rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center paper-grain px-6 text-center">
        <p className="text-sm text-cherry">{error}</p>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="flex min-h-dvh items-center justify-center paper-grain px-6 text-sm text-muted">
        Loading private draft preview...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-line nav-glass px-5 py-3 text-xs">
        <span className="text-muted">Private draft preview — only visible to you</span>
        <div className="flex items-center gap-3">
          <Link
            to={`/create/${record.templateSlug}?projectId=${projectId}`}
            className="font-medium text-espresso underline underline-offset-4"
          >
            Back to editor
          </Link>
          <Link
            to={`/checkout/${projectId}`}
            className="inline-flex min-h-[36px] items-center rounded-full bg-cherry px-4 font-medium text-cherry-ink"
          >
            Publish
          </Link>
        </div>
      </div>
      <GiftTemplateRenderer
        rendererKey={record.rendererKey}
        mode="preview"
        content={record.content}
        theme={record.theme}
      />
    </div>
  );
}
