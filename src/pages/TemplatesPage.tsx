import { Heart, Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeletonGrid } from '../components/ui/LoadingState';
import { MobileBottomSheet } from '../components/ui/MobileBottomSheet';
import { BlurText } from '../components/reactbits/BlurText';
import { ShinyText } from '../components/reactbits/ShinyText';
import { TiltedCard } from '../components/reactbits/TiltedCard';
import { useApp } from '../lib/api';
import { EASE_SMOOTH } from '../lib/motion';
import { Link, useRouter } from '../lib/router';
import { RELATIONSHIP_OPTIONS } from '../shared/templateRegistry';

const AESTHETIC_FILTERS = [
  'Vintage',
  'Romantic',
  'Minimal',
  'Scrapbook',
  'Cinematic',
  'Cute',
  'Dark romantic',
  'Pastel',
  'Floral',
  'Editorial',
  'Playful',
];

const INTERACTION_FILTERS = [
  'Love letters',
  'Photo galleries',
  'Music',
  'Countdown',
  'Interactive cake',
  'Animated flowers',
  'Memory timeline',
  'Secret messages',
  'Voice notes',
];

interface TemplatesPageProps {
  initialOccasionSlug?: string;
}

function getRecentSlugs(): string[] {
  try {
    const raw = localStorage.getItem('fmp_recent_templates');
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function TemplatesPage({ initialOccasionSlug }: TemplatesPageProps) {
  const { search } = useRouter();
  const {
    catalogLoading,
    refreshCatalog,
    categories,
    templates,
    favouriteTemplateIds,
    toggleFavourite,
    trackEvent,
  } = useApp();
  const params = new URLSearchParams(search);

  const [query, setQuery] = useState(params.get('q') || '');
  const [occasion, setOccasion] = useState(initialOccasionSlug || params.get('occasion') || '');
  const [relationship, setRelationship] = useState(params.get('relationship') || '');
  const [aesthetic, setAesthetic] = useState(params.get('aesthetic') || '');
  const [interaction, setInteraction] = useState(params.get('interaction') || '');
  const [maxPrice, setMaxPrice] = useState<string>(params.get('maxPrice') || '');
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest'>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const recentSlugs = useMemo(() => getRecentSlugs(), []);
  const recentlyViewed = useMemo(
    () =>
      recentSlugs
        .map((s) => templates.find((t) => t.slug === s))
        .filter((t): t is NonNullable<typeof t> => Boolean(t))
        .slice(0, 3),
    [recentSlugs, templates],
  );

  const activeCategory = categories.find((c) => c.slug === occasion);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = templates.filter((tpl) => {
      if (q) {
        const hay = `${tpl.name} ${tpl.tagline} ${tpl.description} ${tpl.occasionTags.join(' ')} ${tpl.aestheticTags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (occasion && !tpl.occasionTags.includes(occasion)) return false;
      if (relationship && !tpl.relationshipTags.includes(relationship)) return false;
      if (aesthetic && !tpl.aestheticTags.includes(aesthetic)) return false;
      if (interaction && !tpl.interactionTags.includes(interaction)) return false;
      if (maxPrice && tpl.startingPriceInr > Number(maxPrice)) return false;
      if (onlyFavourites && !favouriteTemplateIds.includes(tpl.id)) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.startingPriceInr - b.startingPriceInr);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.startingPriceInr - a.startingPriceInr);
    else if (sortBy === 'newest') sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    else sorted.sort((a, b) => Number(b.status === 'published') - Number(a.status === 'published'));

    return sorted;
  }, [
    templates,
    query,
    occasion,
    relationship,
    aesthetic,
    interaction,
    maxPrice,
    onlyFavourites,
    favouriteTemplateIds,
    sortBy,
  ]);

  const clearAll = () => {
    setQuery('');
    setOccasion('');
    setRelationship('');
    setAesthetic('');
    setInteraction('');
    setMaxPrice('');
    setOnlyFavourites(false);
  };

  const activeFilterCount = [
    query,
    occasion,
    relationship,
    aesthetic,
    interaction,
    maxPrice,
    onlyFavourites ? 'fav' : '',
  ].filter(Boolean).length;

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <label htmlFor="tpl-search" className="block text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
          Search
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            id="tpl-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Birthday, letter, vintage..."
            className="w-full rounded-xl border border-line bg-card py-2.5 pr-3 pl-10 text-sm text-ink placeholder:text-subtle focus:border-cherry focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="tpl-occasion" className="block text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
          Occasion
        </label>
        <select
          id="tpl-occasion"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          className="mt-2 w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-ink"
        >
          <option value="">All occasions</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="tpl-rel" className="block text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
          Who it’s for
        </label>
        <select
          id="tpl-rel"
          value={relationship}
          onChange={(e) => setRelationship(e.target.value)}
          className="mt-2 w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-ink"
        >
          <option value="">Anyone</option>
          {RELATIONSHIP_OPTIONS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">Aesthetic</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {AESTHETIC_FILTERS.map((tag) => {
            const active = aesthetic === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setAesthetic(active ? '' : tag)}
                className={`min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-cherry bg-cherry text-cherry-ink'
                    : 'border-line bg-card text-ink hover:border-cherry/50'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">Interactions</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {INTERACTION_FILTERS.map((tag) => {
            const active = interaction === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setInteraction(active ? '' : tag)}
                className={`min-h-[34px] rounded-full border px-3 text-xs font-medium transition-colors ${
                  active
                    ? 'border-espresso bg-espresso text-surface'
                    : 'border-line bg-card text-ink hover:border-line-strong'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="tpl-price" className="block text-xs font-semibold uppercase tracking-[0.12em] text-subtle">
          Starting price
        </label>
        <select
          id="tpl-price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="mt-2 w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-ink"
        >
          <option value="">Any budget</option>
          <option value="99">Up to ₹99</option>
          <option value="249">Up to ₹249</option>
          <option value="499">Up to ₹499</option>
        </select>
      </div>

      <label className="flex min-h-[38px] cursor-pointer items-center gap-2.5 text-sm text-ink">
        <input
          type="checkbox"
          checked={onlyFavourites}
          onChange={(e) => setOnlyFavourites(e.target.checked)}
          className="h-4 w-4 accent-cherry"
        />
        <span>Saved templates only</span>
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-medium text-cherry underline underline-offset-4"
        >
          Reset all filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
        <div className="flex flex-col justify-between gap-5 border-b border-line pb-8 md:flex-row md:items-end">
          <div>
            <p className="fmp-meta-badge">
              <ShinyText>{activeCategory ? activeCategory.tagline : 'curated collection'}</ShinyText>
            </p>
            <h1 className="display-section mt-3 text-espresso">
              {activeCategory ? (
                <BlurText
                  text={`${activeCategory.name} websites.`}
                  highlightWords={['websites']}
                  wordDelay={0.1}
                  duration={0.95}
                />
              ) : (
                <BlurText
                  text="Find something that feels like them."
                  highlightWords={['them']}
                  wordDelay={0.08}
                  duration={0.95}
                />
              )}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-card px-5 text-sm font-medium text-espresso card-shadow lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-cherry" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>

            <select
              aria-label="Sort templates"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="min-h-[44px] rounded-full border border-line bg-card px-4 text-sm text-ink card-shadow"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to high</option>
              <option value="price-desc">Price: High to low</option>
            </select>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="relative mt-5 lg:hidden">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            type="search"
            aria-label="Search templates"
            placeholder="Search birthday, letter, vintage..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-line bg-card py-3 pr-4 pl-11 text-sm text-ink card-shadow"
          />
        </div>

        {/* Compact Quick Occasion Chips */}
        <div className="hide-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setOccasion('')}
            className={`min-h-[38px] shrink-0 rounded-full border px-4 text-xs font-medium transition-colors ${
              !occasion
                ? 'border-espresso bg-espresso text-surface'
                : 'border-line bg-card text-muted hover:border-line-strong hover:text-espresso'
            }`}
          >
            All occasions
          </button>
          {categories.slice(0, 8).map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => setOccasion(occasion === c.slug ? '' : c.slug)}
              className={`min-h-[38px] shrink-0 rounded-full border px-4 text-xs font-medium transition-colors ${
                occasion === c.slug
                  ? 'border-cherry bg-cherry text-cherry-ink'
                  : 'border-line bg-card text-muted hover:border-cherry/40 hover:text-espresso'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 rounded-[26px] border border-line bg-card/85 p-6 card-shadow">
              {filterPanel}
            </div>
          </aside>

          {/* Template Grid */}
          <div className="lg:col-span-9">
            {recentlyViewed.length > 0 && !activeFilterCount && (
              <div className="mb-8 rounded-2xl border border-line bg-card/70 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-subtle">
                  Recently viewed
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {recentlyViewed.map((rv) => (
                    <Link
                      key={rv.slug}
                      to={`/templates/${rv.slug}`}
                      className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-line bg-card px-3 text-xs font-medium text-espresso hover:border-cherry"
                    >
                      <img src={rv.thumbnailUrl} alt="" className="h-5 w-5 rounded-full object-cover" />
                      <span>{rv.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {catalogLoading && !templates.length ? (
              <CardSkeletonGrid count={4} />
            ) : !templates.length ? (
              <EmptyState
                note="no templates loaded yet"
                title="Our gallery needs its catalog connection."
                description="Your live PostgreSQL template catalog appears here as soon as the backend database is connected. You can still play with all 12 interactive demos right now."
                action={
                  <>
                    <button
                      type="button"
                      onClick={() => void refreshCatalog()}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow hover:bg-cherry-strong"
                    >
                      Refresh catalog
                    </button>
                    <Link
                      to="/playground"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong bg-card px-6 text-sm font-medium text-espresso hover:border-cherry"
                    >
                      Try the playground
                    </Link>
                  </>
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                note="try a softer filter"
                title={
                  onlyFavourites
                    ? 'Nothing saved yet.'
                    : 'No templates match those exact filters.'
                }
                description={
                  onlyFavourites
                    ? 'Tap the little heart on any template to save it for later.'
                    : 'Try clearing a filter — every published template can be personalised for any occasion.'
                }
                action={
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink"
                  >
                    Show all templates
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                {filtered.map((tpl) => {
                  const isFav = favouriteTemplateIds.includes(tpl.id);
                  const isComingSoon = tpl.status === 'coming_soon';
                  return (
                    <TiltedCard key={tpl.slug} maxTilt={3.5} className="rounded-[28px]">
                      <motion.article
                        layout
                        transition={{ duration: 0.45, ease: EASE_SMOOTH }}
                        className="group flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-line bg-card card-shadow transition-shadow duration-500 hover:soft-shadow"
                      >
                      <div>
                        <div className="relative overflow-hidden p-2.5 pb-0">
                          <Link
                            to={`/templates/${tpl.slug}`}
                            onClick={() => trackEvent('template_viewed', { templateSlug: tpl.slug })}
                            className="block overflow-hidden rounded-[20px] bg-porcelain"
                          >
                            <img
                              src={tpl.thumbnailUrl}
                              alt={tpl.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                          </Link>
                          <button
                            type="button"
                            onClick={() => void toggleFavourite(tpl.id, tpl.slug)}
                            aria-label={isFav ? `Remove ${tpl.name} from saved` : `Save ${tpl.name}`}
                            className="absolute top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-card/92 text-espresso shadow-xs backdrop-blur-sm transition-transform hover:scale-105"
                          >
                            <Heart className={`h-4 w-4 ${isFav ? 'fill-cherry text-cherry' : ''}`} />
                          </button>
                        </div>

                        <div className="p-6">
                          <div className="flex items-center justify-between gap-2 text-xs text-subtle">
                            <span className="truncate">
                              {tpl.aestheticTags.slice(0, 2).join(' · ')}
                              {isComingSoon && ' · Coming Soon'}
                            </span>
                            <span className="font-mono font-medium tabular-nums text-espresso">
                              {isComingSoon ? 'Soon' : `From ₹${tpl.startingPriceInr}`}
                            </span>
                          </div>
                          <h2 className="mt-1.5 font-serif text-3xl text-espresso">
                            <Link to={`/templates/${tpl.slug}`} className="hover:text-cherry">
                              {tpl.name}
                            </Link>
                          </h2>
                          <p className="mt-1.5 text-sm leading-relaxed text-muted">{tpl.tagline}</p>
                          <p className="mt-3 text-xs text-subtle">
                            {tpl.interactionTags.slice(0, 3).join(' · ')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 border-t border-line/70 px-6 py-4">
                        {isComingSoon ? (
                          <Link
                            to={`/templates/${tpl.slug}`}
                            className="flex min-h-[42px] w-full items-center justify-center rounded-full border border-line bg-ivory text-xs font-medium text-muted"
                          >
                            Coming Soon — Preview Info
                          </Link>
                        ) : (
                          <>
                            <Link
                              to={`/demo/${tpl.slug}`}
                              className="flex min-h-[42px] flex-1 items-center justify-center rounded-full border border-line bg-card text-xs font-medium text-espresso transition-colors hover:border-line-strong"
                            >
                              Live demo
                            </Link>
                            <Link
                              to={`/create/${tpl.slug}`}
                              className="flex min-h-[42px] flex-1 items-center justify-center rounded-full bg-cherry text-xs font-medium text-cherry-ink transition-colors hover:bg-cherry-strong"
                            >
                              Make this yours
                            </Link>
                          </>
                        )}
                      </div>
                    </motion.article>
                    </TiltedCard>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Sheet Filters */}
      <MobileBottomSheet
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter templates"
        footer={
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-cherry text-sm font-medium text-cherry-ink soft-shadow"
          >
            Show {filtered.length} templates
          </button>
        }
      >
        {filterPanel}
      </MobileBottomSheet>

      <SiteFooter />
    </div>
  );
}
