import {
  Copy,
  CopyPlus,
  Edit3,
  ExternalLink,
  Heart,
  LogOut,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { MobileBottomNav } from '../components/ui/MobileBottomNav';
import { ThemeSelector } from '../components/ui/ThemeSelector';
import { useApp } from '../lib/api';
import { authFetch } from '../lib/firebase';
import { Link, useRouter } from '../lib/router';

interface DashboardProject {
  id: string;
  title: string;
  recipientName: string;
  occasion: string;
  status: 'draft' | 'published' | 'expired' | 'deactivated';
  updatedAt: string;
  template: {
    slug: string;
    name: string;
    thumbnailUrl: string;
  };
  publication: {
    slug: string;
    planSlug: string;
    isActive: boolean;
    expiresAt: string;
    passwordProtected: boolean;
  } | null;
}

interface OrderHistoryRow {
  order: {
    id: string;
    amountInr: number;
    status: string;
    createdAt: string;
    isTestMode: boolean;
  };
  planName: string;
  hostingDays: number;
  projectTitle: string;
  publicationSlug: string | null;
}

export function DashboardPage({
  initialTab = 'creations',
}: {
  initialTab?: 'creations' | 'favourites' | 'orders';
}) {
  const { navigate } = useRouter();
  const {
    firebaseUser,
    profile,
    templates,
    favouriteTemplateIds,
    toggleFavourite,
    signIn,
    signOut,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'creations' | 'favourites' | 'orders' | 'settings'>(initialTab);
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [orders, setOrders] = useState<OrderHistoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const loadData = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const [projRes, ordRes] = await Promise.all([
        authFetch('/api/projects'),
        authFetch('/api/orders'),
      ]);
      if (projRes.ok) {
        const pData = await projRes.json();
        setProjects(pData.projects ?? []);
      }
      if (ordRes.ok) {
        const oData = await ordRes.json();
        setOrders(oData.orders ?? []);
      }
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleDelete = async (projectId: string) => {
    try {
      const res = await authFetch(`/api/projects/${projectId}`, { method: 'DELETE' });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== projectId));
        setConfirmDeleteId(null);
        showToast('Project deleted permanently.');
      }
    } catch {
      showToast('Could not delete project.');
    }
  };

  const handleDuplicate = async (proj: DashboardProject) => {
    try {
      const detailRes = await authFetch(`/api/projects/${proj.id}`);
      if (!detailRes.ok) throw new Error();
      const detail = await detailRes.json();
      const createRes = await authFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          templateSlug: proj.template.slug,
          title: `${proj.title} (Copy)`,
          recipientName: proj.recipientName,
          senderName: detail.project.senderName || '',
          occasion: proj.occasion,
          content: detail.project.content,
          theme: detail.project.theme,
        }),
      });
      if (!createRes.ok) throw new Error();
      showToast('Draft duplicated.');
      void loadData();
    } catch {
      showToast('Could not duplicate draft right now.');
    }
  };

  const handleDeactivate = async (projectId: string) => {
    try {
      const res = await authFetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'deactivated' }),
      });
      if (res.ok) {
        showToast('Website taken offline.');
        void loadData();
      }
    } catch {
      showToast('Could not deactivate website.');
    }
  };

  const savedTemplates = templates.filter((t) => favouriteTemplateIds.includes(t.id));

  return (
    <div className="min-h-screen bg-ivory text-ink pb-20 md:pb-0">
      <SiteHeader />

      <main className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
        {!firebaseUser ? (
          <div className="mx-auto max-w-md rounded-[30px] border border-line bg-card p-10 text-center soft-shadow">
            <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry">
              your little creative space
            </p>
            <h1 className="mt-1 font-serif text-4xl text-espresso">Sign in to view your gifts</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Access your saved drafts, published links, expiry dates, and saved templates anytime.
            </p>
            <button
              type="button"
              onClick={() => void signIn()}
              className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-cherry px-8 text-sm font-medium text-cherry-ink soft-shadow hover:bg-cherry-strong"
            >
              Continue with Google
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry sm:text-3xl">
                  hey {profile?.displayName?.split(' ')[0] || firebaseUser.displayName?.split(' ')[0] || 'there'}, welcome back ♡
                </p>
                <h1 className="display-section mt-1 text-espresso">Your little creations.</h1>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to="/templates"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-cherry px-5 text-xs font-medium text-cherry-ink soft-shadow hover:bg-cherry-strong"
                >
                  <Plus className="h-4 w-4" />
                  <span>New surprise</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line bg-card px-4 text-xs font-medium text-muted hover:text-espresso"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="hide-scrollbar mt-6 flex gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'creations', label: `Creations (${projects.length})` },
                { id: 'favourites', label: `Saved (${savedTemplates.length})` },
                { id: 'orders', label: `Purchases (${orders.length})` },
                { id: 'settings', label: 'Settings' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`min-h-[40px] shrink-0 rounded-full border px-4 text-xs font-medium transition-colors ${
                    tab === item.id
                      ? 'border-espresso bg-espresso text-surface'
                      : 'border-line bg-card text-muted hover:border-line-strong hover:text-espresso'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Creations Tab */}
            {tab === 'creations' && (
              <div className="mt-8">
                {loading ? (
                  <p className="text-sm text-muted">Loading your creations...</p>
                ) : projects.length === 0 ? (
                  <EmptyState
                    note="a fresh blank page"
                    title="Your next little masterpiece starts here."
                    description="Pick a template, drop in your favourite photos, and preview everything before you pay."
                    action={
                      <Link
                        to="/templates"
                        className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink soft-shadow"
                      >
                        Explore templates
                      </Link>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {projects.map((proj) => {
                      const pubUrl = proj.publication
                        ? `${window.location.origin}/for/${proj.publication.slug}`
                        : '';
                      return (
                        <article
                          key={proj.id}
                          className="flex flex-col justify-between rounded-[26px] border border-line bg-card p-6 card-shadow"
                        >
                          <div className="flex gap-4">
                            <img
                              src={proj.template.thumbnailUrl}
                              alt={proj.title}
                              referrerPolicy="no-referrer"
                              className="h-20 w-24 shrink-0 rounded-2xl border border-line/70 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                  proj.status === 'published'
                                    ? 'bg-pistachio/60 text-[#3C5834]'
                                    : 'bg-porcelain text-muted'
                                }`}
                              >
                                {proj.status}
                              </span>
                              <h2 className="mt-1.5 truncate font-serif text-2xl text-espresso">
                                {proj.title}
                              </h2>
                              <p className="mt-0.5 text-xs text-muted">
                                For {proj.recipientName || 'someone special'} ·{' '}
                                {new Date(proj.updatedAt).toLocaleDateString()}
                              </p>
                              {proj.publication && (
                                <p className="mt-1 font-mono text-[11px] text-subtle">
                                  Expires {new Date(proj.publication.expiresAt).toLocaleDateString()}
                                  {proj.publication.passwordProtected && ' · Passcode locked'}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line/70 pt-4">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/create/${proj.template.slug}?projectId=${proj.id}`)
                              }
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-espresso hover:border-cherry"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDuplicate(proj)}
                              aria-label={`Duplicate ${proj.title}`}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-muted hover:text-espresso"
                            >
                              <CopyPlus className="h-3.5 w-3.5" />
                              <span>Duplicate</span>
                            </button>

                            {proj.publication && proj.publication.isActive ? (
                              <>
                                <Link
                                  to={`/for/${proj.publication.slug}`}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-cherry px-3.5 text-xs font-medium text-cherry-ink"
                                >
                                  <span>Open</span>
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await navigator.clipboard.writeText(pubUrl);
                                    showToast('Link copied for your person.');
                                  }}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line px-3.5 text-xs font-medium text-espresso"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                  <span>Copy</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeactivate(proj.id)}
                                  className="ml-auto text-xs text-muted underline underline-offset-4"
                                >
                                  Take offline
                                </button>
                              </>
                            ) : (
                              <>
                                <Link
                                  to={`/preview/${proj.id}`}
                                  className="inline-flex min-h-[38px] items-center rounded-full border border-line px-3.5 text-xs font-medium text-espresso"
                                >
                                  Preview
                                </Link>
                                <Link
                                  to={`/checkout/${proj.id}`}
                                  className="inline-flex min-h-[38px] items-center rounded-full bg-espresso px-4 text-xs font-medium text-surface hover:bg-cherry"
                                >
                                  Publish
                                </Link>
                              </>
                            )}

                            {confirmDeleteId === proj.id ? (
                              <div className="flex w-full items-center justify-end gap-2 pt-2 text-xs">
                                <span className="text-muted">Delete forever?</span>
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(proj.id)}
                                  className="rounded-full bg-cherry px-3 py-1 font-medium text-white"
                                >
                                  Yes, delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-full border border-line px-3 py-1 text-muted"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label="Delete project"
                                onClick={() => setConfirmDeleteId(proj.id)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-subtle hover:bg-blush/60 hover:text-cherry"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Saved Templates Tab */}
            {tab === 'favourites' && (
              <div className="mt-8">
                {savedTemplates.length === 0 ? (
                  <EmptyState
                    note="saved for later"
                    title="Nothing saved yet."
                    description="Tap the heart on any template that reminds you of your person."
                    action={
                      <Link
                        to="/templates"
                        className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink"
                      >
                        Browse templates
                      </Link>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {savedTemplates.map((tpl) => (
                      <div
                        key={tpl.slug}
                        className="overflow-hidden rounded-[24px] border border-line bg-card card-shadow"
                      >
                        <img
                          src={tpl.thumbnailUrl}
                          alt={tpl.name}
                          referrerPolicy="no-referrer"
                          className="aspect-[4/3] w-full object-cover"
                        />
                        <div className="p-5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-serif text-2xl text-espresso">{tpl.name}</h3>
                            <button
                              type="button"
                              onClick={() => void toggleFavourite(tpl.id, tpl.slug)}
                              aria-label="Unsave template"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-blush/50"
                            >
                              <Heart className="h-4 w-4 fill-cherry text-cherry" />
                            </button>
                          </div>
                          <Link
                            to={`/create/${tpl.slug}`}
                            className="mt-4 flex min-h-[42px] w-full items-center justify-center rounded-full bg-cherry text-xs font-medium text-cherry-ink"
                          >
                            Make it yours
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Orders Tab */}
            {tab === 'orders' && (
              <div className="mt-8 overflow-x-auto rounded-[24px] border border-line bg-card card-shadow">
                {orders.length === 0 ? (
                  <p className="p-10 text-center text-sm text-muted">
                    No purchases yet. Every template can be previewed freely before checkout.
                  </p>
                ) : (
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="border-b border-line text-xs text-subtle">
                      <tr>
                        <th className="px-5 py-3.5 font-medium">Order</th>
                        <th className="px-5 py-3.5 font-medium">Creation</th>
                        <th className="px-5 py-3.5 font-medium">Package</th>
                        <th className="px-5 py-3.5 font-medium">Amount</th>
                        <th className="px-5 py-3.5 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {orders.map((row) => (
                        <tr key={row.order.id}>
                          <td className="px-5 py-3.5 font-mono text-xs">{row.order.id}</td>
                          <td className="px-5 py-3.5 text-espresso">{row.projectTitle}</td>
                          <td className="px-5 py-3.5 text-muted">
                            {row.planName} ({row.hostingDays}d)
                          </td>
                          <td className="px-5 py-3.5 font-mono tabular-nums">
                            ₹{row.order.amountInr}
                          </td>
                          <td className="px-5 py-3.5 text-xs">
                            {row.order.status}
                            {row.order.isTestMode && ' (Sandbox)'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* Settings Tab */}
            {tab === 'settings' && (
              <div className="mt-8 max-w-xl space-y-6 rounded-[26px] border border-line bg-card p-7 card-shadow">
                <div>
                  <h2 className="font-serif text-3xl text-espresso">Account preferences</h2>
                  <p className="mt-1 text-xs text-muted">
                    Signed in as {profile?.email || firebaseUser.email}
                  </p>
                </div>
                <ThemeSelector variant="inline" />
                <div className="border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-line-strong px-5 text-xs font-medium text-espresso hover:border-cherry hover:text-cherry"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      <MobileBottomNav />
      <SiteFooter />
    </div>
  );
}
