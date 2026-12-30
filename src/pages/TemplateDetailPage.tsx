import { ArrowLeft, ArrowRight, Heart, Monitor, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { GiftTemplateRenderer } from '../components/templates/GiftTemplateRenderer';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { useApp } from '../lib/api';
import { Link, useRouter } from '../lib/router';
import { TEMPLATE_SECTIONS_BY_RENDERER } from '../shared/templateRegistry';

interface TemplateDetailPageProps {
  slug: string;
  fullDemoMode?: boolean;
}

export function TemplateDetailPage({ slug, fullDemoMode = false }: TemplateDetailPageProps) {
  const { navigate } = useRouter();
  const { catalogLoading, templates, pricingPlans, favouriteTemplateIds, toggleFavourite } = useApp();
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const tpl = templates.find((t) => t.slug === slug);

  useEffect(() => {
    if (!tpl) return;
    try {
      const raw = localStorage.getItem('fmp_recent_templates');
      const prev = raw ? (JSON.parse(raw) as string[]) : [];
      const next = [tpl.slug, ...prev.filter((s) => s !== tpl.slug)].slice(0, 6);
      localStorage.setItem('fmp_recent_templates', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, [tpl]);

  if (!tpl && catalogLoading) {
    return (
      <div className="min-h-screen bg-ivory">
        <SiteHeader />
        <LoadingState label="Opening template preview..." />
      </div>
    );
  }

  if (!tpl) {
    return (
      <div className="min-h-screen bg-ivory text-ink">
        <SiteHeader />
        <main className="mx-auto max-w-xl px-5 py-20">
          <EmptyState
            note="oops, we couldn't find that page"
            title="Template not found."
            description="Explore our template gallery or try the interactive playground to find another vibe for your person."
            action={
              <Link
                to="/templates"
                className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink"
              >
                Back to gallery
              </Link>
            }
          />
        </main>
        <SiteFooter />
      </div>
    );
  }

  // Standalone full-screen interactive demonstration route (/demo/:slug)
  if (fullDemoMode) {
    return (
      <div className="min-h-screen bg-ivory">
        <div className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-line nav-glass px-4 py-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={`/templates/${tpl.slug}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-muted hover:text-espresso whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Details</span>
            </Link>
            <span className="truncate text-xs text-subtle">
              Interactive demo · {tpl.name}
            </span>
          </div>
          {tpl.status === 'published' && (
            <button
              type="button"
              onClick={() => navigate(`/create/${tpl.slug}`)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-cherry px-5 text-xs font-medium text-cherry-ink whitespace-nowrap hover:bg-cherry-strong"
            >
              <span>Make this yours</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <GiftTemplateRenderer
          rendererKey={tpl.rendererKey}
          mode="preview"
          content={tpl.defaultContent}
          theme={tpl.defaultTheme}
          showAttribution
        />
      </div>
    );
  }

  const isFav = favouriteTemplateIds.includes(tpl.id);
  const isComingSoon = tpl.status === 'coming_soon';
  const sections = TEMPLATE_SECTIONS_BY_RENDERER[tpl.rendererKey] ?? [];
  const eligiblePlans = pricingPlans.filter((p) => tpl.eligiblePlanSlugs.includes(p.slug));
  const related = templates.filter((t) => t.slug !== tpl.slug && t.status === 'published').slice(0, 3);

  return (
    <div className="min-h-screen bg-ivory text-ink pb-24 lg:pb-0">
      <SiteHeader />

      <main className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <Link
          to="/templates"
          className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-muted hover:text-espresso"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to templates</span>
        </Link>

        <div className="mt-5 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left: Large Interactive Preview */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <span className="text-xs text-muted">
                Live interactive preview · scroll &amp; tap inside
              </span>
              <div className="inline-flex rounded-full border border-line bg-card p-1">
                <button
                  type="button"
                  onClick={() => setViewport('desktop')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium ${
                    viewport === 'desktop' ? 'bg-espresso text-surface' : 'text-muted'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewport('mobile')}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium ${
                    viewport === 'mobile' ? 'bg-espresso text-surface' : 'text-muted'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            <div
              className={`mx-auto h-[52dvh] lg:h-[650px] overflow-y-auto rounded-[28px] border border-line bg-card soft-shadow transition-all ${
                viewport === 'mobile' ? 'max-w-[375px]' : 'w-full'
              }`}
            >
              <GiftTemplateRenderer
                rendererKey={tpl.rendererKey}
                mode="preview"
                content={tpl.defaultContent}
                theme={tpl.defaultTheme}
              />
            </div>
          </div>

          {/* Right: Sticky Information Panel */}
          <div className="rounded-[28px] border border-line bg-card p-7 soft-shadow lg:sticky lg:top-24 lg:col-span-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-subtle">
                  {tpl.occasionTags.map((t) => t.replace(/-/g, ' ')).join(' · ')}
                </p>
                <h1 className="mt-1.5 font-serif text-4xl leading-tight text-espresso">
                  {tpl.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => void toggleFavourite(tpl.id, tpl.slug)}
                aria-label={isFav ? 'Remove from saved' : 'Save template'}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-ivory text-espresso hover:border-cherry"
              >
                <Heart className={`h-4 w-4 ${isFav ? 'fill-cherry text-cherry' : ''}`} />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted">{tpl.description}</p>

            <div className="mt-6 flex items-baseline justify-between border-y border-line/80 py-4">
              <span className="text-xs text-muted">Starting price (one-time)</span>
              <span className="font-mono text-2xl font-medium tabular-nums text-espresso">
                {isComingSoon ? 'Coming Soon' : `₹${tpl.startingPriceInr}`}
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              {isComingSoon ? (
                <div className="rounded-2xl border border-line bg-ivory p-4 text-center text-sm text-muted">
                  This template is currently being crafted and isn’t purchasable yet.
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate(`/create/${tpl.slug}`)}
                    className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow transition-colors hover:bg-cherry-strong"
                  >
                    <span>Make this yours</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to={`/demo/${tpl.slug}`}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-full border border-line-strong bg-card px-6 text-sm font-medium text-espresso hover:border-cherry"
                  >
                    Open full-screen demo
                  </Link>
                </>
              )}
            </div>

            <dl className="mt-7 space-y-5 border-t border-line/80 pt-6 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
                  Included sections ({sections.length})
                </dt>
                <dd className="mt-2.5 space-y-1.5 text-xs text-ink">
                  {sections.map((s) => (
                    <div key={s.id} className="flex justify-between gap-2">
                      <span>{s.label}</span>
                      <span className="text-subtle">{s.optional ? 'Optional' : 'Core'}</span>
                    </div>
                  ))}
                </dd>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-line/70 pt-4">
                <div>
                  <dt className="text-xs text-subtle">Photo slots</dt>
                  <dd className="mt-0.5 font-mono text-sm tabular-nums text-espresso">
                    {tpl.photoMin}–{tpl.photoMax} photos
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-subtle">Music &amp; audio</dt>
                  <dd className="mt-0.5 text-sm text-espresso">
                    {tpl.supportsMusic ? 'Supported' : 'Photos & text'}
                  </dd>
                </div>
              </div>

              <div className="border-t border-line/70 pt-4">
                <dt className="text-xs text-subtle">Eligible packages</dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-ink">
                  {eligiblePlans
                    .map((p) => `${p.name} (₹${p.priceInr} · ${p.hostingDays}d)`)
                    .join(' · ')}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Related Templates */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-line pt-12">
            <h2 className="font-serif text-4xl text-espresso">You might also love</h2>
            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  to={`/templates/${item.slug}`}
                  className="group overflow-hidden rounded-[24px] border border-line bg-card card-shadow transition-shadow hover:soft-shadow"
                >
                  <div className="overflow-hidden">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="p-5">
                    <p className="font-serif text-2xl text-espresso group-hover:text-cherry">
                      {item.name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-subtle">
                      From ₹{item.startingPriceInr}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Sticky CTA */}
      {!isComingSoon && (
        <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line nav-glass px-4 pt-3 lg:hidden">
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div>
              <p className="font-serif text-xl leading-none text-espresso">{tpl.name}</p>
              <p className="mt-0.5 font-mono text-xs text-muted">From ₹{tpl.startingPriceInr}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/create/${tpl.slug}`)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-cherry px-6 text-xs font-medium text-cherry-ink soft-shadow"
            >
              <span>Make it yours</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
