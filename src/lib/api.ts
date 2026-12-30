import { onAuthStateChanged, type User } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GiftContent,
  GiftTheme,
  SEED_CATEGORIES,
  SEED_PRICING_PLANS,
  SEED_TEMPLATES,
  type RendererKey,
} from '../shared/templateRegistry';
import { auth, authFetch, logOut, signInWithGoogle } from './firebase';

export interface CatalogCategory {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  visualTheme: string;
  accentColor: string;
  displayOrder: number;
  isVisible: boolean;
  isFeatured: boolean;
}

export interface CatalogTemplate {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  status: 'published' | 'coming_soon' | 'archived';
  version: string;
  rendererKey: RendererKey;
  thumbnailUrl: string;
  startingPriceInr: number;
  occasionTags: string[];
  relationshipTags: string[];
  aestheticTags: string[];
  interactionTags: string[];
  photoMin: number;
  photoMax: number;
  supportsMusic: boolean;
  supportsVoice: boolean;
  isFeatured: boolean;
  isNew: boolean;
  eligiblePlanSlugs: string[];
  defaultContent: GiftContent;
  defaultTheme: GiftTheme;
}

export interface CatalogPlan {
  id: number;
  slug: string;
  name: string;
  priceInr: number;
  currency: string;
  photoLimit: number;
  audioLimit: number;
  hostingDays: number;
  allowsPassword: boolean;
  allowsPostPublishEdit: boolean;
  allowsVoiceNotes: boolean;
  renewalPriceInr: number;
  ctaLabel: string;
  description: string;
  features: string[];
  isEmphasized: boolean;
  isActive: boolean;
  displayOrder: number;
}

export interface ApprovedReview {
  id: number;
  authorLabel: string;
  quote: string;
  verifiedPurchase: boolean;
}

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: 'customer' | 'admin';
}

export interface DemoCarryover {
  recipientName: string;
  senderName: string;
  message: string;
  accentColor: string;
  photoUrl: string;
}

interface AppContextValue {
  categories: CatalogCategory[];
  templates: CatalogTemplate[];
  pricingPlans: CatalogPlan[];
  reviews: ApprovedReview[];
  capabilities: {
    aiWritingAssistant: boolean;
    razorpayLive: boolean;
    razorpayKeyId: string | null;
  };
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  firebaseUser: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  favouriteTemplateIds: number[];
  signIn: () => Promise<boolean>;
  signOut: () => Promise<void>;
  toggleFavourite: (templateId: number, templateSlug?: string) => Promise<void>;
  selectedRelationship: string | null;
  setSelectedRelationship: (rel: string | null) => void;
  demoCarryover: DemoCarryover | null;
  setDemoCarryover: (data: DemoCarryover | null) => void;
  trackEvent: (eventName: string, extra?: { templateSlug?: string; occasionSlug?: string }) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const FALLBACK_CATEGORIES: CatalogCategory[] = SEED_CATEGORIES.map((c, idx) => ({
  ...c,
  id: idx + 1,
}));

const FALLBACK_TEMPLATES: CatalogTemplate[] = SEED_TEMPLATES.map((t, idx) => ({
  ...t,
  id: idx + 1,
}));

const FALLBACK_PLANS: CatalogPlan[] = SEED_PRICING_PLANS.map((p, idx) => ({
  ...p,
  id: idx + 1,
}));

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<CatalogCategory[]>(FALLBACK_CATEGORIES);
  const [templates, setTemplates] = useState<CatalogTemplate[]>(FALLBACK_TEMPLATES);
  const [pricingPlans, setPricingPlans] = useState<CatalogPlan[]>(FALLBACK_PLANS);
  const [reviews, setReviews] = useState<ApprovedReview[]>([]);
  const [capabilities, setCapabilities] = useState({
    aiWritingAssistant: false,
    razorpayLive: false,
    razorpayKeyId: null as string | null,
  });
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [favouriteTemplateIds, setFavouriteTemplateIds] = useState<number[]>(() => {
    try {
      const raw = sessionStorage.getItem('fmp_guest_favs');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedRelationship, setSelectedRelationshipState] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('fmp_relationship');
    } catch {
      return null;
    }
  });

  const [demoCarryover, setDemoCarryover] = useState<DemoCarryover | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const setSelectedRelationship = useCallback((rel: string | null) => {
    setSelectedRelationshipState(rel);
    try {
      if (rel) sessionStorage.setItem('fmp_relationship', rel);
      else sessionStorage.removeItem('fmp_relationship');
    } catch {
      // ignore storage errors
    }
  }, []);

  const trackEvent = useCallback(
    (eventName: string, extra?: { templateSlug?: string; occasionSlug?: string }) => {
      void fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventName, ...extra }),
      }).catch(() => {});
    },
    [],
  );

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.templates) && data.templates.length > 0) {
        setTemplates(data.templates);
      }
      if (Array.isArray(data.pricingPlans) && data.pricingPlans.length > 0) {
        setPricingPlans(data.pricingPlans);
      }
      if (Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      }
      if (data.capabilities) {
        setCapabilities(data.capabilities);
      }
    } catch {
      // Keep fallback seed catalog cleanly if offline
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setProfile(null);
        return;
      }
      try {
        const res = await authFetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          setProfile(data.profile);
          if (Array.isArray(data.favouriteTemplateIds)) {
            setFavouriteTemplateIds(data.favouriteTemplateIds);
          }
        }
      } catch {
        // Ignore transient profile sync errors
      }
    });
    return () => unsubscribe();
  }, []);

  const signIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showToast('Welcome back to your creations.');
      return true;
    } catch (error) {
      console.error('Sign-in cancelled or failed:', error);
      showToast('Sign-in was cancelled. You can continue exploring anytime.');
      return false;
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    await logOut();
    setProfile(null);
    showToast('Signed out safely.');
  }, [showToast]);

  const toggleFavourite = useCallback(
    async (templateId: number, templateSlug?: string) => {
      const exists = favouriteTemplateIds.includes(templateId);
      const optimistic = exists
        ? favouriteTemplateIds.filter((id) => id !== templateId)
        : [...favouriteTemplateIds, templateId];
      setFavouriteTemplateIds(optimistic);

      if (!exists) {
        trackEvent('template_favourited', { templateSlug });
      }

      if (!firebaseUser) {
        try {
          sessionStorage.setItem('fmp_guest_favs', JSON.stringify(optimistic));
        } catch {
          // ignore
        }
        showToast(exists ? 'Removed from saved.' : 'Saved for your person.');
        return;
      }

      try {
        const res = await authFetch(`/api/favourites/${templateId}`, { method: 'POST' });
        if (res.ok) {
          showToast(exists ? 'Removed from saved.' : 'Saved for your person.');
        }
      } catch {
        setFavouriteTemplateIds(favouriteTemplateIds);
      }
    },
    [favouriteTemplateIds, firebaseUser, showToast, trackEvent],
  );

  return React.createElement(
    AppContext.Provider,
    {
      value: {
        categories,
        templates,
        pricingPlans,
        reviews,
        capabilities,
        catalogLoading,
        refreshCatalog,
        firebaseUser,
        authReady,
        profile,
        favouriteTemplateIds,
        signIn,
        signOut: handleSignOut,
        toggleFavourite,
        selectedRelationship,
        setSelectedRelationship,
        demoCarryover,
        setDemoCarryover,
        trackEvent,
        toastMessage,
        showToast,
      },
    },
    children,
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
