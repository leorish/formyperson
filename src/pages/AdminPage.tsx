import { Plus, RefreshCw, Shield } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { SiteHeader } from '../components/layout/SiteHeader';
import { useApp } from '../lib/api';
import { authFetch } from '../lib/firebase';
import { Link } from '../lib/router';

interface AdminOverviewData {
  metrics: {
    totalCustomers: number;
    totalProjects: number;
    draftProjects: number;
    publishedWebsites: number;
    expiredWebsites: number;
    totalOrders: number;
    successfulPayments: number;
    pendingPayments: number;
    failedPayments: number;
    grossRevenueInr: number;
    refundedInr: number;
    netRevenueInr: number;
  };
  analytics: Array<{ eventName: string; count: number }>;
  plans: Array<{
    id: number;
    slug: string;
    name: string;
    priceInr: number;
    photoLimit: number;
    hostingDays: number;
    renewalPriceInr: number;
    allowsPassword: boolean;
    isActive: boolean;
  }>;
  templates: Array<{
    id: number;
    slug: string;
    name: string;
    status: 'published' | 'coming_soon' | 'archived';
    startingPriceInr: number;
    isFeatured: boolean;
    isNew: boolean;
  }>;
  categories: Array<{
    id: number;
    slug: string;
    name: string;
    tagline: string;
    visualTheme: string;
    isVisible: boolean;
  }>;
  orders: Array<{
    order: { id: string; amountInr: number; status: string; createdAt: string; isTestMode: boolean };
    customerEmail: string;
    planName: string;
    projectTitle: string;
  }>;
  publications: Array<{
    id: number;
    slug: string;
    projectTitle: string;
    ownerEmail: string;
    planSlug: string;
    isActive: boolean;
    expiresAt: string;
  }>;
  auditLogs: Array<{
    id: number;
    action: string;
    targetType: string;
    targetId: string;
    createdAt: string;
  }>;
}

export function AdminPage() {
  const { firebaseUser, profile, signIn, refreshCatalog, showToast } = useApp();
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [tab, setTab] = useState<'overview' | 'pricing' | 'templates' | 'categories' | 'websites' | 'orders'>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatTagline, setNewCatTagline] = useState('');
  const [newCatTheme, setNewCatTheme] = useState<'paper' | 'blush' | 'sage' | 'lilac'>('paper');

  const fetchOverview = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/admin/overview');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Admin access required.');
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const updatePlan = async (planId: number, patch: Record<string, unknown>) => {
    const res = await authFetch(`/api/admin/plans/${planId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast('Pricing plan updated.');
      await Promise.all([fetchOverview(), refreshCatalog()]);
    } else {
      showToast('Failed to update plan.');
    }
  };

  const updateTemplate = async (tplId: number, patch: Record<string, unknown>) => {
    const res = await authFetch(`/api/admin/templates/${tplId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast('Template updated.');
      await Promise.all([fetchOverview(), refreshCatalog()]);
    } else {
      showToast('Failed to update template.');
    }
  };

  const createCategory = async (event: FormEvent) => {
    event.preventDefault();
    const res = await authFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({
        name: newCatName.trim(),
        slug: newCatSlug.trim().toLowerCase(),
        tagline: newCatTagline.trim(),
        visualTheme: newCatTheme,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setNewCatName('');
      setNewCatSlug('');
      setNewCatTagline('');
      showToast('Category added.');
      await Promise.all([fetchOverview(), refreshCatalog()]);
    } else {
      showToast(json.error || 'Could not add category.');
    }
  };

  const updatePublication = async (pubId: number, patch: Record<string, unknown>) => {
    const res = await authFetch(`/api/admin/publications/${pubId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast('Website updated.');
      void fetchOverview();
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />

      <main className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-10">
        {!firebaseUser ? (
          <div className="mx-auto max-w-md rounded-[26px] border border-line bg-card p-8 text-center card-shadow">
            <Shield className="mx-auto h-6 w-6 text-cherry" />
            <h1 className="mt-3 font-serif text-3xl text-espresso">Admin Operations Console</h1>
            <p className="mt-2 text-sm text-muted">Sign in with your administrator account.</p>
            <button
              type="button"
              onClick={() => void signIn()}
              className="mt-5 min-h-[44px] rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink"
            >
              Sign in with Google
            </button>
          </div>
        ) : error ? (
          <div className="mx-auto max-w-md rounded-[26px] border border-line bg-card p-8 text-center card-shadow">
            <h1 className="font-serif text-3xl text-espresso">Access Restricted</h1>
            <p className="mt-2 text-sm text-muted">{error}</p>
            <p className="mt-2 text-xs text-subtle">Signed in as {profile?.email}</p>
          </div>
        ) : !data ? (
          <p className="py-12 text-center text-sm text-muted">Loading operational metrics...</p>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
              <div>
                <h1 className="font-serif text-4xl text-espresso">ForMyPerson Operations</h1>
                <p className="mt-1 text-xs text-muted">
                  Live PostgreSQL metrics, configurable pricing, templates, and website governance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void fetchOverview()}
                disabled={loading}
                className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-full border border-line bg-card px-4 text-xs font-medium text-espresso hover:border-cherry"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="hide-scrollbar mt-6 flex gap-1.5 overflow-x-auto pb-1">
              {(['overview', 'pricing', 'templates', 'categories', 'websites', 'orders'] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`min-h-[38px] shrink-0 rounded-full border px-4 text-xs font-medium capitalize transition-colors ${
                      tab === t
                        ? 'border-espresso bg-espresso text-surface'
                        : 'border-line bg-card text-muted hover:text-espresso'
                    }`}
                  >
                    {t}
                  </button>
                ),
              )}
            </div>

            {tab === 'overview' && (
              <div className="mt-6 space-y-8">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {[
                    { label: 'Total Customers', value: data.metrics.totalCustomers },
                    { label: 'Total Projects', value: data.metrics.totalProjects },
                    { label: 'Published Live', value: data.metrics.publishedWebsites },
                    { label: 'Net Revenue (INR)', value: `₹${data.metrics.netRevenueInr}` },
                    { label: 'Draft Projects', value: data.metrics.draftProjects },
                    { label: 'Expired Websites', value: data.metrics.expiredWebsites },
                    { label: 'Paid Orders', value: data.metrics.successfulPayments },
                    {
                      label: 'Failed / Pending',
                      value: `${data.metrics.failedPayments} / ${data.metrics.pendingPayments}`,
                    },
                  ].map((m) => (
                    <div key={m.label} className="rounded-2xl border border-line bg-card p-5 card-shadow">
                      <p className="text-xs text-muted">{m.label}</p>
                      <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-espresso">
                        {m.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-card p-6 card-shadow">
                    <h2 className="font-serif text-2xl text-espresso">Privacy-Safe Analytics</h2>
                    <div className="mt-4 divide-y divide-line text-xs">
                      {data.analytics.length === 0 ? (
                        <p className="text-muted">No events recorded yet.</p>
                      ) : (
                        data.analytics.map((ev) => (
                          <div key={ev.eventName} className="flex justify-between py-2.5">
                            <span className="font-mono text-muted">{ev.eventName}</span>
                            <span className="font-mono font-medium tabular-nums text-espresso">
                              {ev.count}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-line bg-card p-6 card-shadow">
                    <h2 className="font-serif text-2xl text-espresso">Recent Audit Logs</h2>
                    <div className="mt-4 divide-y divide-line text-xs">
                      {data.auditLogs.length === 0 ? (
                        <p className="text-muted">No admin changes logged yet.</p>
                      ) : (
                        data.auditLogs.map((log) => (
                          <div key={log.id} className="flex justify-between gap-3 py-2.5">
                            <span className="text-muted">
                              {log.action} ({log.targetType} #{log.targetId})
                            </span>
                            <span className="shrink-0 font-mono text-subtle">
                              {new Date(log.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'pricing' && (
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                {data.plans.map((plan) => (
                  <div key={plan.id} className="rounded-2xl border border-line bg-card p-6 card-shadow">
                    <h2 className="font-serif text-2xl text-espresso">{plan.name}</h2>
                    <p className="font-mono text-xs text-subtle">{plan.slug}</p>
                    <div className="mt-4 space-y-3 text-xs">
                      <label className="block">
                        <span className="text-muted">Price (INR)</span>
                        <input
                          type="number"
                          defaultValue={plan.priceInr}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val > 0 && val !== plan.priceInr) void updatePlan(plan.id, { priceInr: val });
                          }}
                          className="mt-1 w-full rounded-xl border border-line bg-ivory px-3 py-2 font-mono"
                        />
                      </label>
                      <label className="block">
                        <span className="text-muted">Photo Limit</span>
                        <input
                          type="number"
                          defaultValue={plan.photoLimit}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val > 0 && val !== plan.photoLimit) void updatePlan(plan.id, { photoLimit: val });
                          }}
                          className="mt-1 w-full rounded-xl border border-line bg-ivory px-3 py-2 font-mono"
                        />
                      </label>
                      <label className="block">
                        <span className="text-muted">Hosting Duration (Days)</span>
                        <input
                          type="number"
                          defaultValue={plan.hostingDays}
                          onBlur={(e) => {
                            const val = Number(e.target.value);
                            if (val > 0 && val !== plan.hostingDays) void updatePlan(plan.id, { hostingDays: val });
                          }}
                          className="mt-1 w-full rounded-xl border border-line bg-ivory px-3 py-2 font-mono"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'templates' && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-card card-shadow">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-line text-subtle">
                    <tr>
                      <th className="px-4 py-3 font-medium">Template</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Starting INR</th>
                      <th className="px-4 py-3 font-medium">Featured</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.templates.map((tpl) => (
                      <tr key={tpl.id}>
                        <td className="px-4 py-3 font-medium text-espresso">
                          {tpl.name} <span className="font-mono text-subtle">({tpl.slug})</span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={tpl.status}
                            onChange={(e) => void updateTemplate(tpl.id, { status: e.target.value })}
                            className="rounded-lg border border-line bg-ivory px-2 py-1 text-xs"
                          >
                            <option value="published">Published</option>
                            <option value="coming_soon">Coming Soon</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 font-mono tabular-nums">₹{tpl.startingPriceInr}</td>
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={tpl.isFeatured}
                            onChange={(e) => void updateTemplate(tpl.id, { isFeatured: e.target.checked })}
                            className="h-4 w-4 accent-cherry"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'categories' && (
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <form
                  onSubmit={createCategory}
                  className="space-y-3 rounded-2xl border border-line bg-card p-6 card-shadow lg:col-span-4"
                >
                  <h2 className="font-serif text-2xl text-espresso">Add Occasion</h2>
                  <input
                    required
                    placeholder="Category name (e.g. Graduation)"
                    value={newCatName}
                    onChange={(e) => {
                      setNewCatName(e.target.value);
                      setNewCatSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, ''),
                      );
                    }}
                    className="w-full rounded-xl border border-line bg-ivory px-3 py-2 text-xs"
                  />
                  <input
                    required
                    placeholder="slug (e.g. graduation)"
                    value={newCatSlug}
                    onChange={(e) => setNewCatSlug(e.target.value)}
                    className="w-full rounded-xl border border-line bg-ivory px-3 py-2 font-mono text-xs"
                  />
                  <input
                    placeholder="Short emotional tagline"
                    value={newCatTagline}
                    onChange={(e) => setNewCatTagline(e.target.value)}
                    className="w-full rounded-xl border border-line bg-ivory px-3 py-2 text-xs"
                  />
                  <select
                    value={newCatTheme}
                    onChange={(e) => setNewCatTheme(e.target.value as typeof newCatTheme)}
                    className="w-full rounded-xl border border-line bg-ivory px-3 py-2 text-xs"
                  >
                    <option value="paper">Paper</option>
                    <option value="blush">Blush</option>
                    <option value="sage">Sage</option>
                    <option value="lilac">Lilac</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-cherry text-xs font-medium text-cherry-ink"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Category</span>
                  </button>
                </form>

                <div className="rounded-2xl border border-line bg-card p-6 card-shadow lg:col-span-8">
                  <h2 className="font-serif text-2xl text-espresso">
                    Active Categories ({data.categories.length})
                  </h2>
                  <div className="mt-4 divide-y divide-line text-xs">
                    {data.categories.map((cat) => (
                      <div key={cat.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <span className="font-medium text-espresso">{cat.name}</span>
                          <span className="ml-2 font-mono text-subtle">/{cat.slug}</span>
                        </div>
                        <span className="text-muted">{cat.tagline}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'websites' && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-card card-shadow">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-line text-subtle">
                    <tr>
                      <th className="px-4 py-3 font-medium">Slug</th>
                      <th className="px-4 py-3 font-medium">Owner</th>
                      <th className="px-4 py-3 font-medium">Expires</th>
                      <th className="px-4 py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.publications.map((pub) => (
                      <tr key={pub.id}>
                        <td className="px-4 py-3 font-mono">
                          <Link to={`/for/${pub.slug}`} className="text-cherry underline">
                            /for/{pub.slug}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-muted">{pub.ownerEmail}</td>
                        <td className="px-4 py-3 font-mono tabular-nums">
                          {new Date(pub.expiresAt).toLocaleDateString()}
                        </td>
                        <td className="flex gap-2 px-4 py-3">
                          <button
                            type="button"
                            onClick={() => void updatePublication(pub.id, { extendDays: 30 })}
                            className="rounded-lg border border-line px-2.5 py-1 text-ink hover:bg-porcelain"
                          >
                            +30 days
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updatePublication(pub.id, { isActive: !pub.isActive })
                            }
                            className="rounded-lg border border-line px-2.5 py-1 text-ink hover:bg-porcelain"
                          >
                            {pub.isActive ? 'Deactivate' : 'Reactivate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'orders' && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-card card-shadow">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-line text-subtle">
                    <tr>
                      <th className="px-4 py-3 font-medium">Order ID</th>
                      <th className="px-4 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Plan</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.orders.map((row) => (
                      <tr key={row.order.id}>
                        <td className="px-4 py-3 font-mono">{row.order.id}</td>
                        <td className="px-4 py-3 text-muted">{row.customerEmail}</td>
                        <td className="px-4 py-3">{row.planName}</td>
                        <td className="px-4 py-3 font-mono tabular-nums">₹{row.order.amountInr}</td>
                        <td className="px-4 py-3">
                          {row.order.status} {row.order.isTestMode ? '(Sandbox)' : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
