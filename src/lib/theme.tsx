import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type SiteThemeId =
  | 'vanilla'
  | 'strawberry'
  | 'matcha'
  | 'blueberry'
  | 'butter'
  | 'lavender'
  | 'midnight';

export interface SiteThemeOption {
  id: SiteThemeId;
  name: string;
  swatch: string;
  accent: string;
  isDark?: boolean;
}

export const SITE_THEMES: SiteThemeOption[] = [
  { id: 'vanilla', name: 'Vanilla Cream', swatch: '#FAF8F5', accent: '#C93E51' },
  { id: 'strawberry', name: 'Strawberry Milk', swatch: '#FADCE2', accent: '#C73A54' },
  { id: 'matcha', name: 'Matcha Latte', swatch: '#DFEAD9', accent: '#4E6F44' },
  { id: 'blueberry', name: 'Blueberry Sky', swatch: '#DDEAF6', accent: '#3C5E8C' },
  { id: 'butter', name: 'Butter Yellow', swatch: '#F8E9AE', accent: '#A55E22' },
  { id: 'lavender', name: 'Lavender Dream', swatch: '#E9E1F5', accent: '#6E4F94' },
  { id: 'midnight', name: 'Midnight Chrome', swatch: '#121216', accent: '#E2445A', isDark: true },
];

const STORAGE_KEY = 'fmp_site_theme';

interface SiteThemeContextValue {
  theme: SiteThemeId;
  setTheme: (next: SiteThemeId) => void;
  activeOption: SiteThemeOption;
}

const SiteThemeContext = createContext<SiteThemeContextValue>({
  theme: 'vanilla',
  setTheme: () => {},
  activeOption: SITE_THEMES[0],
});

export function SiteThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<SiteThemeId>(() => {
    if (typeof window === 'undefined') return 'vanilla';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as SiteThemeId | null;
      if (saved && SITE_THEMES.some((t) => t.id === saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return 'vanilla';
  });

  const applyTheme = useCallback((next: SiteThemeId) => {
    setThemeState(next);
    document.documentElement.setAttribute('data-theme', next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', next === 'midnight' ? '#0C0C0E' : '#FAF8F5');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const activeOption = SITE_THEMES.find((t) => t.id === theme) ?? SITE_THEMES[0];

  return (
    <SiteThemeContext.Provider value={{ theme, setTheme: applyTheme, activeOption }}>
      {children}
    </SiteThemeContext.Provider>
  );
}

export function useSiteTheme() {
  return useContext(SiteThemeContext);
}
