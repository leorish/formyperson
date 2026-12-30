import { ArrowRight, Check } from 'lucide-react';
import { SiteFooter } from '../components/layout/SiteFooter';
import { SiteHeader } from '../components/layout/SiteHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { useApp } from '../lib/api';
import { Link, useRouter } from '../lib/router';

export function PricingPage() {
  const { pricingPlans } = useApp();
  const { navigate } = useRouter();

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-[1220px] px-5 py-16 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry sm:text-3xl">
            simple, honest one-time pricing
          </p>
          <h1 className="display-section mt-1 text-espresso">
            Big feelings don’t need a <em className="italic text-cherry">big budget.</em>
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Customise and preview any published template for free. Pay once when you are ready to
            publish your shareable link — zero subscriptions or surprise charges.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <div
              key={plan.slug}
              className={`flex flex-col justify-between rounded-[28px] border p-7 transition-shadow ${
                plan.isEmphasized
                  ? 'border-cherry bg-card ring-2 ring-cherry/15 soft-shadow'
                  : 'border-line bg-card card-shadow'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-3xl text-espresso">{plan.name}</h2>
                  {plan.isEmphasized && (
                    <span className="rounded-full bg-cherry-soft px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-cherry-strong">
                      Most loved
                    </span>
                  )}
                </div>
                <p className="mt-4 font-mono text-4xl font-medium tabular-nums text-espresso">
                  ₹{plan.priceInr}{' '}
                  <span className="font-sans text-xs font-normal text-muted">one-time</span>
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{plan.description}</p>
                <ul className="mt-6 space-y-2.5 border-t border-line/80 pt-5 text-sm text-ink">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cherry" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8 border-t border-line/60 pt-5">
                <button
                  type="button"
                  onClick={() => navigate(`/templates?plan=${plan.slug}`)}
                  className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors ${
                    plan.isEmphasized
                      ? 'bg-cherry text-cherry-ink soft-shadow hover:bg-cherry-strong'
                      : 'bg-espresso text-surface hover:bg-cherry'
                  }`}
                >
                  <span>{plan.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="mt-2.5 text-center text-xs text-subtle">
                  {plan.hostingDays}-day hosting · Optional renewal ₹{plan.renewalPriceInr}
                </p>
              </div>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function PolicyPage({
  kind,
}: {
  kind: 'help' | 'privacy' | 'terms' | 'refund';
}) {
  const copy = {
    help: {
      title: 'Help & Support',
      subtitle: 'Practical answers about creating, sharing, and keeping your gift online.',
      sections: [
        {
          heading: 'Customising & Previewing',
          body: 'Every published template can be edited and previewed in full on desktop and mobile before you pay. Sign in with Google whenever you want to save your draft or upload personal photographs.',
        },
        {
          heading: 'Sharing & Privacy',
          body: 'Published gift pages live at a random unguessable URL and include noindex tags so search engines do not list them. If you need a lock screen before viewing, pick Your Little Universe and set a passcode.',
        },
        {
          heading: 'Content Policy',
          body: 'ForMyPerson is built for warm personal gifts. Do not upload illegal content, copyrighted audio you do not have permission to use, or private media without the subject’s consent.',
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'Your personal photographs and letters belong to you — never to ads or public galleries.',
      sections: [
        {
          heading: 'What we store',
          body: 'We store your account email, display name, project drafts, and uploaded media in private server storage so we can render your gift website during its hosting period.',
        },
        {
          heading: 'Optional AI writing assistance',
          body: 'If you explicitly request suggestions in the Write tab, only the draft message text, occasion, and chosen tone are sent to the Gemini API. Your uploaded photographs are never sent to any AI service.',
        },
        {
          heading: 'Deletion rights',
          body: 'You can deactivate or permanently delete any project and its uploaded photos from My Creations at any time.',
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Clear rules for one-time digital website hosting on ForMyPerson.',
      sections: [
        {
          heading: 'One-time hosting packages',
          body: 'Each purchase covers the specified hosting duration (30, 90, or 365 days) for one personalised project using the selected template version. Renewal is optional and never auto-billed.',
        },
        {
          heading: 'User content responsibility',
          body: 'You retain ownership of your photos and messages and confirm you have permission to include them in your personalised gift website.',
        },
      ],
    },
    refund: {
      title: 'Refund Policy',
      subtitle: 'Fair, straightforward handling for digital publications.',
      sections: [
        {
          heading: 'Before publishing',
          body: 'Because you can preview your entire personalised website before checkout, please double-check photos, names, and dates prior to completing payment.',
        },
        {
          heading: 'Failed or duplicate payments',
          body: 'If a payment fails or is charged twice due to a network interruption, your draft stays safe and duplicate captures are refunded in full after verification.',
        },
      ],
    },
  }[kind];

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-[820px] px-5 py-16 sm:px-8 lg:px-10">
        <p className="font-[family-name:var(--font-hand)] text-2xl text-cherry">for your peace of mind</p>
        <h1 className="display-section mt-1 text-espresso">{copy.title}</h1>
        <p className="mt-3 text-base text-muted">{copy.subtitle}</p>
        <div className="mt-10 space-y-6">
          {copy.sections.map((sec) => (
            <section
              key={sec.heading}
              id={sec.heading.toLowerCase().replace(/\s+/g, '-')}
              className="rounded-[24px] border border-line bg-card p-7 card-shadow"
            >
              <h2 className="font-serif text-3xl text-espresso">{sec.heading}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{sec.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-10">
          <Link to="/templates" className="text-sm font-medium text-cherry underline underline-offset-4">
            Back to templates
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-5 py-24">
        <EmptyState
          note="404 · lost postcard"
          title="We couldn't find that little corner."
          description="The link may have moved or expired. Head back home or explore the template gallery."
          action={
            <>
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center rounded-full bg-cherry px-6 text-sm font-medium text-cherry-ink"
              >
                Go home
              </Link>
              <Link
                to="/templates"
                className="inline-flex min-h-[44px] items-center rounded-full border border-line-strong bg-card px-6 text-sm font-medium text-espresso"
              >
                Explore templates
              </Link>
            </>
          }
        />
      </main>
      <SiteFooter />
    </div>
  );
}
