import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Lock,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { StoryShareCard } from '../components/ui/StoryShareCard';
import { useApp } from '../lib/api';
import { authFetch } from '../lib/firebase';
import { Link, useRouter } from '../lib/router';
import { SCRAPBOOK_ADDONS, type GiftAddons } from '../shared/templateRegistry';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

async function loadRazorpayScript(): Promise<boolean> {
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage({ projectId }: { projectId: string }) {
  const { navigate } = useRouter();
  const { pricingPlans, capabilities, firebaseUser, signIn, showToast, trackEvent } = useApp();

  const [project, setProject] = useState<{
    id: string;
    title: string;
    recipientName: string;
    occasion: string;
    content: { photos?: unknown[]; addons?: GiftAddons };
  } | null>(null);
  const [template, setTemplate] = useState<{
    slug: string;
    name: string;
    eligiblePlanSlugs: string[];
  } | null>(null);
  const [selectedPlanSlug, setSelectedPlanSlug] = useState<string>('made-with-love');
  const [passcode, setPasscode] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!firebaseUser) {
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const res = await authFetch(`/api/projects/${projectId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not load project.');
        if (!active) return;
        setProject(data.project);
        setTemplate(data.template);
        const eligible = pricingPlans.filter(
          (p) =>
            data.template.eligiblePlanSlugs.length === 0 ||
            data.template.eligiblePlanSlugs.includes(p.slug),
        );
        if (eligible.length > 0 && !eligible.some((p) => p.slug === selectedPlanSlug)) {
          setSelectedPlanSlug(eligible[0].slug);
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load checkout.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [firebaseUser, projectId, pricingPlans, selectedPlanSlug]);

  const eligiblePlans = pricingPlans.filter(
    (p) =>
      !template ||
      template.eligiblePlanSlugs.length === 0 ||
      template.eligiblePlanSlugs.includes(p.slug),
  );
  const selectedPlan = eligiblePlans.find((p) => p.slug === selectedPlanSlug) ?? eligiblePlans[0];
  const photoCount = Array.isArray(project?.content?.photos) ? project.content.photos.length : 0;
  const shuffleAddon = Boolean(project?.content?.addons?.shuffleEnabled);
  const polaroidAddon = Boolean(project?.content?.addons?.polaroidDownloadEnabled);
  const addonsTotalInr =
    (shuffleAddon ? SCRAPBOOK_ADDONS.shuffle.priceInr : 0) +
    (polaroidAddon ? SCRAPBOOK_ADDONS.polaroidDownload.priceInr : 0);
  const displayedTotalInr = (selectedPlan?.priceInr ?? 0) + addonsTotalInr;

  const handlePay = async () => {
    if (!selectedPlan || !project) return;
    if (!termsAccepted) {
      setError('Please acknowledge the terms and hosting duration before continuing.');
      return;
    }

    setError(null);
    setPaying(true);

    try {
      const createRes = await authFetch('/api/orders/create', {
        method: 'POST',
        body: JSON.stringify({
          projectId: project.id,
          planSlug: selectedPlan.slug,
          termsAccepted: true,
          passcode: selectedPlan.allowsPassword ? passcode.trim() : undefined,
        }),
      });
      const orderData = await createRes.json();
      if (!createRes.ok) throw new Error(orderData.error || 'Could not start checkout.');

      if (!orderData.isTestMode && orderData.razorpayKeyId) {
        const scriptReady = await loadRazorpayScript();
        if (!scriptReady || !window.Razorpay) {
          throw new Error('Could not load Razorpay checkout script. Please check your connection.');
        }

        await new Promise<void>((resolve, reject) => {
          const rzp = new window.Razorpay!({
            key: orderData.razorpayKeyId,
            amount: orderData.order.amountInr * 100,
            currency: orderData.order.currency,
            name: 'ForMyPerson',
            description: `${selectedPlan.name} — ${project.title}`,
            order_id: orderData.order.razorpayOrderId,
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              try {
                const verifyRes = await authFetch('/api/orders/verify', {
                  method: 'POST',
                  body: JSON.stringify({
                    orderId: orderData.order.id,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                    passcode: selectedPlan.allowsPassword ? passcode.trim() : undefined,
                  }),
                });
                const verifyData = await verifyRes.json();
                if (!verifyRes.ok) throw new Error(verifyData.error || 'Payment verification failed.');
                trackEvent('payment_completed', { templateSlug: template?.slug });
                navigate(`/success/${orderData.order.id}`);
                resolve();
              } catch (err) {
                reject(err);
              }
            },
            modal: {
              ondismiss: () =>
                reject(new Error('Your surprise is still safe. You can try the payment again.')),
            },
            theme: { color: '#C93E51' },
          });
          rzp.open();
        });
      } else {
        const verifyRes = await authFetch('/api/orders/verify', {
          method: 'POST',
          body: JSON.stringify({
            orderId: orderData.order.id,
            razorpayOrderId: orderData.order.razorpayOrderId,
            razorpayPaymentId: `pay_dev_${Date.now()}`,
            razorpaySignature: orderData.sandboxToken,
            passcode: selectedPlan.allowsPassword ? passcode.trim() : undefined,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok) throw new Error(verifyData.error || 'Could not complete sandbox verification.');
        trackEvent('payment_completed', { templateSlug: template?.slug });
        showToast('Your little corner of the internet is ready.');
        navigate(`/success/${orderData.order.id}`);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Your surprise is still safe. You can try the payment again.',
      );
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main className="mx-auto max-w-[1060px] px-5 py-12 sm:px-8 lg:px-10">
        {!firebaseUser ? (
          <div className="mx-auto max-w-md rounded-[28px] border border-line bg-card p-8 text-center soft-shadow">
            <h1 className="font-serif text-4xl text-espresso">Sign in to publish your gift</h1>
            <p className="mt-2 text-sm text-muted">
              We link your creation and shareable link to your account so you can manage it anytime.
            </p>
            <button
              type="button"
              onClick={() => void signIn()}
              className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-full bg-cherry px-7 text-sm font-medium text-cherry-ink"
            >
              Sign in with Google
            </button>
          </div>
        ) : loading ? (
          <p className="py-16 text-center text-sm text-muted">Preparing checkout...</p>
        ) : !project ? (
          <div className="rounded-[28px] border border-line bg-card p-10 text-center card-shadow">
            <p className="font-serif text-3xl text-espresso">{error || 'Project not found.'}</p>
            <Link to="/dashboard" className="mt-4 inline-block text-sm text-cherry underline">
              Return to My Creations
            </Link>
          </div>
        ) : (
          <>
            <Link
              to={`/create/${template?.slug || 'a-birthday-scrapbook'}?projectId=${project.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-espresso"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to editor</span>
            </Link>

            <h1 className="display-section mt-3 text-espresso">Publish &amp; checkout</h1>
            <p className="mt-1.5 text-sm text-muted">
              Publishing <span className="font-medium text-espresso">{project.title}</span> for{' '}
              {project.recipientName || 'your person'} ({photoCount} photos included).
            </p>

            {!capabilities.razorpayLive && (
              <div className="mt-6 rounded-2xl border border-line bg-butter/35 p-4 text-xs leading-relaxed text-ink">
                <strong>Development Sandbox Mode:</strong> Live Razorpay keys (
                <code className="font-mono">RAZORPAY_KEY_ID</code> /{' '}
                <code className="font-mono">RAZORPAY_KEY_SECRET</code>) are not configured yet.
                Submitting runs the backend HMAC-verified sandbox order flow with no real charge.
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                  Choose a one-time package
                </p>

                {eligiblePlans.map((plan) => {
                  const selected = selectedPlan?.slug === plan.slug;
                  const exceedsPhotos = photoCount > plan.photoLimit;
                  return (
                    <button
                      key={plan.slug}
                      type="button"
                      onClick={() => setSelectedPlanSlug(plan.slug)}
                      className={`block w-full rounded-[24px] border p-5 text-left transition-all ${
                        selected
                          ? 'border-cherry bg-card ring-2 ring-cherry/15 soft-shadow'
                          : 'border-line bg-card/75 hover:border-cherry/40'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <div>
                          <h2 className="font-serif text-3xl text-espresso">{plan.name}</h2>
                          <p className="text-xs text-muted">
                            Up to {plan.photoLimit} photos · {plan.hostingDays} days live · Renewal ₹
                            {plan.renewalPriceInr}
                          </p>
                        </div>
                        <span className="font-mono text-2xl font-medium tabular-nums text-espresso">
                          ₹{plan.priceInr}
                        </span>
                      </div>
                      {exceedsPhotos && (
                        <p className="mt-2 text-xs font-medium text-cherry">
                          Your project has {photoCount} photos (exceeds {plan.photoLimit} limit).
                        </p>
                      )}
                    </button>
                  );
                })}

                {selectedPlan?.allowsPassword && (
                  <div className="rounded-[24px] border border-line bg-card p-5 card-shadow">
                    <label
                      htmlFor="gift-passcode"
                      className="flex items-center gap-2 text-sm font-medium text-espresso"
                    >
                      <Lock className="h-4 w-4 text-cherry" />
                      <span>Optional recipient passcode</span>
                    </label>
                    <input
                      id="gift-passcode"
                      type="text"
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="e.g. your anniversary date or nickname"
                      className="mt-2 w-full rounded-xl border border-line bg-ivory px-3.5 py-2.5 text-sm text-ink focus:border-cherry focus:outline-none"
                    />
                    <p className="mt-1.5 text-xs text-muted">
                      Leave blank if you want them to open directly from the shareable link.
                    </p>
                  </div>
                )}
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-[26px] border border-line bg-card p-6 soft-shadow">
                  <h2 className="font-serif text-3xl text-espresso">Order summary</h2>
                  <dl className="mt-5 space-y-3 border-y border-line/80 py-4 text-sm">
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Template</dt>
                      <dd className="font-medium text-espresso">{template?.name}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Package</dt>
                      <dd className="font-medium text-espresso">{selectedPlan?.name}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Hosting duration</dt>
                      <dd className="font-mono tabular-nums">{selectedPlan?.hostingDays} days</dd>
                    </div>
                    {shuffleAddon && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted">Add-on: {SCRAPBOOK_ADDONS.shuffle.label}</dt>
                        <dd className="font-mono tabular-nums">₹{SCRAPBOOK_ADDONS.shuffle.priceInr}</dd>
                      </div>
                    )}
                    {polaroidAddon && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted">Add-on: {SCRAPBOOK_ADDONS.polaroidDownload.label}</dt>
                        <dd className="font-mono tabular-nums">₹{SCRAPBOOK_ADDONS.polaroidDownload.priceInr}</dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-2 border-t border-line/60 pt-3 text-base font-semibold">
                      <dt>Total (one-time)</dt>
                      <dd className="font-mono tabular-nums">₹{displayedTotalInr}</dd>
                    </div>
                  </dl>

                  <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-cherry"
                    />
                    <span>
                      I confirm I have rights to the uploaded photos and accept the{' '}
                      <Link to="/terms" className="text-espresso underline">
                        Terms
                      </Link>{' '}
                      and{' '}
                      <Link to="/refund-policy" className="text-espresso underline">
                        Refund Policy
                      </Link>
                      .
                    </span>
                  </label>

                  {error && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-cherry/30 bg-blush/50 p-3 text-xs text-cherry-strong">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={paying || !selectedPlan}
                    onClick={() => void handlePay()}
                    className="mt-6 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow transition-colors hover:bg-cherry-strong disabled:opacity-50"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>
                      {paying
                        ? 'Verifying & publishing...'
                        : capabilities.razorpayLive
                          ? `Pay ₹${displayedTotalInr} & Publish`
                          : `Complete Sandbox Checkout (₹${displayedTotalInr})`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}

export function SuccessPage({ orderId }: { orderId: string }) {
  const { firebaseUser, authReady, signIn, showToast, trackEvent } = useApp();
  const [orderError, setOrderError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [data, setData] = useState<{
    order: { id: string; amountInr: number; isTestMode: boolean };
    plan: { name: string; hostingDays: number };
    project: { id: string; title: string; recipientName: string };
    publication: { slug: string; expiresAt: string; passwordProtected: boolean } | null;
  } | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [shareNote, setShareNote] = useState(
    'Hey, I made something for you. Open this when you have a little time.',
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!firebaseUser) return;
    setOrderError(false);
    let active = true;
    (async () => {
      try {
        const res = await authFetch(`/api/orders/${orderId}`);
        if (!res.ok) throw new Error('Order unavailable');
        const json = await res.json();
        if (!active) return;
        setData(json);
        if (json.publication && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          confetti({
            particleCount: 65,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#D94A5C', '#F8E2E6', '#F8E9AE', '#DDEAF6', '#DFEAD9'],
          });
        }
        if (json.publication?.slug) {
          const shareUrl = `${window.location.origin}/for/${json.publication.slug}`;
          const qr = await QRCode.toDataURL(shareUrl, {
            width: 240,
            margin: 2,
            color: { dark: '#252322', light: '#FFFEFC' },
          });
          if (active) setQrDataUrl(qr);
        }
      } catch {
        if (active) setOrderError(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [firebaseUser, orderId, retry]);

  const shareUrl = data?.publication?.slug
    ? `${window.location.origin}/for/${data.publication.slug}`
    : '';

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    trackEvent('link_copied');
    showToast('Link copied for your person.');
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleNativeShare = async () => {
    if (!shareUrl) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: data?.project.title || 'A surprise for you',
          text: shareNote,
          url: shareUrl,
        });
        trackEvent('website_shared');
      } catch {
        // cancelled
      }
    } else {
      await copyLink();
    }
  };

  const whatsappUrl = shareUrl
    ? `https://wa.me/?text=${encodeURIComponent(`${shareNote}\n${shareUrl}`)}`
    : '#';

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main className="mx-auto max-w-[940px] px-5 py-14 sm:px-8 lg:px-10">
        {authReady && !firebaseUser ? (
          <div className="py-12 text-center">
            <h1 className="font-serif text-4xl text-espresso">Sign in to view your gift</h1>
            <button
              type="button"
              className="mt-6 rounded-full bg-cherry px-6 py-3 text-sm font-medium text-cherry-ink"
              onClick={() => void signIn()}
            >
              Sign in with Google
            </button>
          </div>
        ) : orderError || (data && !data.publication) ? (
          <div className="py-12 text-center">
            <p role="status" className="text-muted">
              {orderError ? 'We couldn’t load your order.' : 'Your gift link isn’t available yet.'}
            </p>
            <button
              type="button"
              className="mt-6 rounded-full bg-cherry px-6 py-3 text-sm font-medium text-cherry-ink"
              onClick={() => setRetry((v) => v + 1)}
            >
              Check again
            </button>
            <Link className="mt-5 block text-sm underline" to="/dashboard/orders">
              View orders
            </Link>
          </div>
        ) : !data || !data.publication ? (
          <p className="py-20 text-center text-sm text-muted">Loading your published gift...</p>
        ) : (
          <div className="space-y-8 rounded-[32px] border border-line bg-card p-7 soft-shadow sm:p-12">
            <div>
              <p className="font-[family-name:var(--font-hand)] text-3xl text-cherry">
                your little corner of the internet is ready
              </p>
              <h1 className="display-section mt-1 text-espresso">
                It’s ready for <em className="italic text-cherry">your person.</em>
              </h1>
              <p className="mt-3 max-w-xl text-base text-muted">
                All those favourite memories now live in one quiet place made just for them.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
              <div className="space-y-5 md:col-span-8">
                <div>
                  <label className="block text-xs font-medium text-muted">Shareable gift link</label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      readOnly
                      value={shareUrl}
                      className="w-full rounded-xl border border-line bg-ivory px-3.5 py-2.5 font-mono text-xs text-espresso"
                    />
                    <button
                      type="button"
                      onClick={() => void copyLink()}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-espresso px-4 text-xs font-medium text-surface hover:bg-cherry"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="share-msg" className="block text-xs font-medium text-muted">
                    Personalised sharing message
                  </label>
                  <textarea
                    id="share-msg"
                    rows={2}
                    value={shareNote}
                    onChange={(e) => setShareNote(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-line bg-ivory px-3.5 py-2.5 text-sm text-ink"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/for/${data.publication.slug}`}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow hover:bg-cherry-strong"
                  >
                    <span>Open published gift</span>
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackEvent('website_shared')}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-line-strong bg-card px-5 text-sm font-medium text-espresso hover:border-cherry"
                  >
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-line-strong bg-card px-5 text-sm font-medium text-espresso hover:border-cherry"
                  >
                    <Share2 className="h-4 w-4" />
                    <span>Share</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-center rounded-2xl border border-line bg-ivory p-5 text-center md:col-span-4">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="QR code for your personalised gift website"
                    className="h-40 w-40 rounded-xl border border-line"
                  />
                )}
                <p className="mt-2 font-[family-name:var(--font-hand)] text-xl text-muted">
                  print or tuck in a card
                </p>
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`formyperson-${data.publication.slug}.png`}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-cherry underline underline-offset-4"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download QR code</span>
                  </a>
                )}
              </div>
            </div>

            <StoryShareCard
              recipientName={data.project.recipientName}
              title={data.project.title}
              note={shareNote}
              shareUrl={shareUrl}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line/80 pt-5 text-xs text-muted">
              <span>
                Package: {data.plan.name} · Active until{' '}
                <span className="font-mono tabular-nums text-espresso">
                  {new Date(data.publication.expiresAt).toLocaleDateString()}
                </span>
                {data.publication.passwordProtected && ' · Passcode protected'}
              </span>
              <Link to="/dashboard" className="font-medium text-espresso underline underline-offset-4">
                Return to dashboard
              </Link>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
