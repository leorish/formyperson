import { Check, Palette } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { EASE_SMOOTH } from '../../lib/motion';
import { SITE_THEMES, useSiteTheme } from '../../lib/theme';

interface ThemeSelectorProps {
  variant?: 'popover' | 'inline';
  onSelect?: () => void;
}

export function ThemeSelector({ variant = 'popover', onSelect }: ThemeSelectorProps) {
  const { theme, setTheme, activeOption } = useSiteTheme();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || variant !== 'popover') return;
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open, variant]);

  if (variant === 'inline') {
    return (
      <div className="space-y-2.5">
        <p className="text-xs font-medium text-muted">Website theme</p>
        <div className="flex flex-wrap gap-2">
          {SITE_THEMES.map((opt) => {
            const active = opt.id === theme;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setTheme(opt.id);
                  onSelect?.();
                }}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                  active
                    ? 'border-cherry bg-card text-espresso card-shadow'
                    : 'border-line bg-card/60 text-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                <span
                  className="flex h-4 w-4 items-center justify-center rounded-full border border-black/15"
                  style={{ backgroundColor: opt.swatch }}
                >
                  {active && (
                    <Check
                      className={`h-2.5 w-2.5 ${opt.isDark ? 'text-white' : 'text-espresso'}`}
                      strokeWidth={3}
                    />
                  )}
                </span>
                <span>{opt.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-label={`Change website theme (currently ${activeOption.name})`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-transparent text-muted transition-colors duration-200 hover:border-line hover:bg-card hover:text-espresso"
      >
        <span className="relative flex items-center justify-center">
          <Palette className="h-[18px] w-[18px]" />
          <span
            className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border border-card"
            style={{ backgroundColor: activeOption.accent }}
          />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.28, ease: EASE_SMOOTH }}
            role="menu"
            aria-label="Website color themes"
            className="absolute right-0 mt-2.5 w-60 rounded-2xl border border-line bg-card p-3 float-shadow z-50"
          >
            <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-subtle">
              Website palette
            </p>
            <div className="space-y-0.5">
              {SITE_THEMES.map((opt) => {
                const active = opt.id === theme;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => {
                      setTheme(opt.id);
                      setOpen(false);
                      onSelect?.();
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors duration-150 ${
                      active
                        ? 'bg-cherry-soft/60 text-espresso'
                        : 'text-ink hover:bg-porcelain'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-full border border-black/10"
                        style={{ backgroundColor: opt.swatch }}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: opt.accent }}
                        />
                      </span>
                      <span>{opt.name}</span>
                    </span>
                    {active && <Check className="h-3.5 w-3.5 text-cherry" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 border-t border-line px-2 pt-2 text-[11px] leading-snug text-subtle">
              Separate from the theme you choose for any gift.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
