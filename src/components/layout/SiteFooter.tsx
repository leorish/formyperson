import { useApp } from '../../lib/api';
import { Link } from '../../lib/router';
import { HeartMark } from '../ui/HeartMark';
import { ThemeSelector } from '../ui/ThemeSelector';

export function SiteFooter() {
  const { profile } = useApp();

  return (
    <footer className="border-t border-line bg-surface py-16 text-ink">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-serif text-3xl text-espresso"
            >
              <HeartMark className="h-5 w-5 text-cherry" />
              <span>ForMyPerson</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Made for the people who make life feel like something. Turn your camera roll, inside
              jokes, and unsent letters into a little corner of the internet.
            </p>
            <p className="mt-5 font-[family-name:var(--font-hand)] text-2xl text-cherry">
              go on, make their day ♡
            </p>

            <div className="mt-6 max-w-md">
              <ThemeSelector variant="inline" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 text-sm">
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-ink">
                <li>
                  <Link to="/templates" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Template gallery
                  </Link>
                </li>
                <li>
                  <Link to="/#occasions" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Occasions
                  </Link>
                </li>
                <li>
                  <Link to="/playground" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Interactive playground
                  </Link>
                </li>
                <li>
                  <Link to="/pricing" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/#how-it-works" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    How it works
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                Account
              </h3>
              <ul className="mt-4 space-y-2.5 text-ink">
                <li>
                  <Link to="/dashboard" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    My creations
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/favourites" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Saved templates
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard/orders" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Purchase history
                  </Link>
                </li>
                <li>
                  <Link to="/help" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Help &amp; support
                  </Link>
                </li>
                {profile?.role === 'admin' && (
                  <li>
                    <Link to="/admin" className="inline-flex min-h-[32px] items-center font-medium text-cherry hover:underline">
                      Admin console
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
                Policies
              </h3>
              <ul className="mt-4 space-y-2.5 text-ink">
                <li>
                  <Link to="/privacy" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Privacy policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Terms &amp; conditions
                  </Link>
                </li>
                <li>
                  <Link to="/refund-policy" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Refund policy
                  </Link>
                </li>
                <li>
                  <Link to="/help#content-policy" className="inline-flex min-h-[32px] items-center hover:text-cherry">
                    Content policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-2 border-t border-line/80 pt-6 text-xs text-subtle sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ForMyPerson. All rights reserved.</p>
          <p>Some feelings deserve more than a text.</p>
        </div>
      </div>
    </footer>
  );
}
