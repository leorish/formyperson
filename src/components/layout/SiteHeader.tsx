import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useApp } from '../../lib/api';
import { EASE_SMOOTH } from '../../lib/motion';
import { Link, useRouter } from '../../lib/router';
import { HeartMark } from '../ui/HeartMark';
import { ThemeSelector } from '../ui/ThemeSelector';

export function SiteHeader() {
  const { pathname, navigate } = useRouter();
  const { firebaseUser, profile, favouriteTemplateIds, signIn } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onEsc);
    };
  }, [mobileOpen]);

  const centerLinks = [
    { label: 'Explore', to: '/templates', active: pathname.startsWith('/templates') },
    { label: 'Occasions', to: '/#occasions', active: pathname.startsWith('/occasions') },
    { label: 'Playground', to: '/playground', active: pathname === '/playground' },
    { label: 'How it works', to: '/#how-it-works', active: false },
    { label: 'Pricing', to: '/pricing', active: pathname === '/pricing' },
  ];

  const isHome = pathname === '/';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled || !isHome
          ? 'nav-glass border-b border-line/85 shadow-[0_1px_12px_rgba(53,44,41,0.04)]'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[70px] max-w-[1320px] items-center justify-between gap-4 px-5 lg:px-10">
        {/* Left: Brand wordmark */}
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2 font-serif text-[26px] tracking-[-0.02em] text-espresso transition-opacity hover:opacity-85 whitespace-nowrap"
        >
          <HeartMark className="h-[18px] w-[18px] text-cherry" />
          <span>ForMyPerson</span>
        </Link>

        {/* Center: Minimal single-line nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-[14px] font-medium text-muted lg:flex"
        >
          {centerLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`relative py-1 whitespace-nowrap transition-colors duration-200 hover:text-espresso ${
                item.active ? 'text-espresso' : ''
              }`}
            >
              <span>{item.label}</span>
              {item.active && (
                <motion.span
                  layoutId="nav-active-underline"
                  transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                  className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-cherry"
                />
              )}
            </Link>
          ))}
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="py-1 text-[14px] font-medium text-cherry hover:underline underline-offset-4 whitespace-nowrap"
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Right: Saved, Account, Theme, Primary CTA */}
        <div className="hidden items-center gap-2.5 lg:flex shrink-0">
          <Link
            to="/dashboard/favourites"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted transition-colors hover:bg-card hover:text-espresso whitespace-nowrap"
          >
            <span>Saved</span>
            {favouriteTemplateIds.length > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-cherry-soft px-1.5 font-mono text-[10px] font-medium text-cherry-strong">
                {favouriteTemplateIds.length}
              </span>
            )}
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex min-h-[40px] items-center rounded-full px-3 text-[13px] font-medium text-muted transition-colors hover:bg-card hover:text-espresso whitespace-nowrap"
          >
            {firebaseUser ? 'My creations' : 'Sign in'}
          </Link>

          <ThemeSelector variant="popover" />

          <button
            type="button"
            onClick={() => navigate('/templates')}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-cherry px-5 text-[13px] font-medium text-cherry-ink soft-shadow transition-all duration-200 hover:bg-cherry-strong active:scale-[0.97] whitespace-nowrap"
          >
            Create a surprise
          </button>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex items-center gap-2 lg:hidden shrink-0">
          <button
            type="button"
            onClick={() => navigate('/templates')}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-cherry px-4 text-xs font-medium text-cherry-ink transition-transform active:scale-95 whitespace-nowrap"
          >
            Create
          </button>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line/80 bg-card/85 text-espresso transition-colors hover:bg-card"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Full-Screen Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.34, ease: EASE_SMOOTH }}
            className="fixed inset-x-0 top-[70px] bottom-0 z-40 overflow-y-auto overscroll-contain border-t border-line bg-surface px-6 py-7 lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {[
                { label: 'Explore templates', to: '/templates' },
                { label: 'Occasions', to: '/#occasions' },
                { label: 'Interactive playground', to: '/playground' },
                { label: 'Pricing', to: '/pricing' },
                { label: 'Saved templates', to: '/dashboard/favourites' },
                { label: 'My creations', to: '/dashboard' },
                { label: 'Help & support', to: '/help' },
                ...(profile?.role === 'admin' ? [{ label: 'Admin console', to: '/admin' }] : []),
              ].map((link, idx) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * idx, duration: 0.38, ease: EASE_SMOOTH }}
                >
                  <Link
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[54px] items-center border-b border-line/70 font-serif text-3xl text-espresso transition-colors hover:text-cherry"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="mt-7">
              <ThemeSelector variant="inline" />
            </div>

            <div className="safe-sheet mt-7 flex flex-col gap-3">
              {!firebaseUser && (
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await signIn();
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-line-strong bg-card px-5 text-sm font-medium text-espresso"
                >
                  Sign in with Google
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/templates');
                }}
                className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-cherry px-5 text-sm font-medium text-cherry-ink soft-shadow"
              >
                Create a surprise
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
