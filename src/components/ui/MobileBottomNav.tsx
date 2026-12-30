import { Compass, Heart, Home, Plus, User } from 'lucide-react';
import { Link, useRouter } from '../../lib/router';

/**
 * Minimal thumb-friendly bottom navigation for authenticated account areas on mobile.
 */
export function MobileBottomNav() {
  const { pathname } = useRouter();

  const items = [
    { label: 'Home', to: '/', icon: Home, active: pathname === '/' },
    { label: 'Explore', to: '/templates', icon: Compass, active: pathname.startsWith('/templates') },
    { label: 'Create', to: '/templates', icon: Plus, primary: true, active: pathname.startsWith('/create') },
    { label: 'Saved', to: '/dashboard/favourites', icon: Heart, active: pathname === '/dashboard/favourites' },
    {
      label: 'Profile',
      to: '/dashboard',
      icon: User,
      active: pathname === '/dashboard' || pathname === '/dashboard/orders',
    },
  ];

  return (
    <nav
      aria-label="Account navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line/90 nav-glass px-3 pt-2 md:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          if (item.primary) {
            return (
              <Link
                key={item.label}
                to={item.to}
                aria-label="Create a gift"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-cherry text-cherry-ink soft-shadow transition-transform active:scale-95"
              >
                <Icon className="h-5 w-5" />
              </Link>
            );
          }
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`flex min-h-[44px] min-w-[52px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                item.active ? 'text-cherry' : 'text-muted hover:text-ink'
              }`}
            >
              <Icon className={`h-[18px] w-[18px] ${item.active && item.label === 'Saved' ? 'fill-cherry' : ''}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
