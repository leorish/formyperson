/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { lazy, Suspense } from 'react';
import { RouteSurface } from './components/layout/RouteSurface';
import { LoadingState } from './components/ui/LoadingState';
import { AppProvider, useApp } from './lib/api';
import { EASE_SMOOTH } from './lib/motion';
import { RouterProvider, useRouter } from './lib/router';
import { SiteThemeProvider } from './lib/theme';
import { HomePage } from './pages/HomePage';
import { NotFoundPage, PolicyPage, PricingPage } from './pages/StaticPages';

// Lazy-loaded heavy routes for fast initial load & LCP
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })),
);
const TemplatesPage = lazy(() =>
  import('./pages/TemplatesPage').then((m) => ({ default: m.TemplatesPage })),
);
const TemplateDetailPage = lazy(() =>
  import('./pages/TemplateDetailPage').then((m) => ({ default: m.TemplateDetailPage })),
);
const CreateStudioPage = lazy(() =>
  import('./pages/CreateStudioPage').then((m) => ({ default: m.CreateStudioPage })),
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutSuccessPages').then((m) => ({ default: m.CheckoutPage })),
);
const SuccessPage = lazy(() =>
  import('./pages/CheckoutSuccessPages').then((m) => ({ default: m.SuccessPage })),
);
const RecipientGiftPage = lazy(() =>
  import('./pages/RecipientGiftPage').then((m) => ({ default: m.RecipientGiftPage })),
);
const AuthorizedPreviewPage = lazy(() =>
  import('./pages/RecipientGiftPage').then((m) => ({ default: m.AuthorizedPreviewPage })),
);

function ToastBanner() {
  const { toastMessage } = useApp();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.32, ease: EASE_SMOOTH }}
          className="safe-bottom pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4"
        >
          <div className="pointer-events-auto rounded-full border border-line bg-espresso px-5 py-2.5 text-sm text-surface float-shadow">
            {toastMessage}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function AppRoutes() {
  const { pathname } = useRouter();
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const parts = normalized.split('/').filter(Boolean);

  if (parts.length === 0) {
    return <HomePage />;
  }

  const [head, second] = parts;

  if (head === 'playground') return <PlaygroundPage />;
  if (head === 'templates' && parts.length === 1) return <TemplatesPage />;
  if (head === 'templates' && second) return <TemplateDetailPage slug={decodeSegment(second)} />;
  if (head === 'occasions' && second) {
    return <TemplatesPage initialOccasionSlug={decodeSegment(second)} />;
  }
  if (head === 'demo' && second) {
    return <TemplateDetailPage slug={decodeSegment(second)} fullDemoMode />;
  }
  if (head === 'create' && second) return <CreateStudioPage templateSlug={decodeSegment(second)} />;
  if (head === 'preview' && second) {
    return <AuthorizedPreviewPage projectId={decodeSegment(second)} />;
  }
  if (head === 'checkout' && second) return <CheckoutPage projectId={decodeSegment(second)} />;
  if (head === 'success' && second) return <SuccessPage orderId={decodeSegment(second)} />;
  if (head === 'for' && second) return <RecipientGiftPage slug={decodeSegment(second)} />;

  if (head === 'dashboard') {
    if (second === 'favourites') return <DashboardPage initialTab="favourites" />;
    if (second === 'orders') return <DashboardPage initialTab="orders" />;
    return <DashboardPage initialTab="creations" />;
  }

  if (head === 'admin') return <AdminPage />;
  if (head === 'pricing') return <PricingPage />;
  if (head === 'help') return <PolicyPage kind="help" />;
  if (head === 'privacy') return <PolicyPage kind="privacy" />;
  if (head === 'terms') return <PolicyPage kind="terms" />;
  if (head === 'refund-policy') return <PolicyPage kind="refund" />;

  return <NotFoundPage />;
}

export default function App() {
  return (
    <SiteThemeProvider>
      <RouterProvider>
        <AppProvider>
          <MotionConfig reducedMotion="user">
            <RouteSurface>
              <Suspense fallback={<LoadingState />}>
                <AppRoutes />
              </Suspense>
            </RouteSurface>
          </MotionConfig>
          <ToastBanner />
        </AppProvider>
      </RouterProvider>
    </SiteThemeProvider>
  );
}
