import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { categories, homepageSettings, pricingPlans, profiles, templates } from './schema.ts';
import {
  SEED_CATEGORIES,
  SEED_PRICING_PLANS,
  SEED_TEMPLATES,
} from '../shared/templateRegistry.ts';

let seededOnce = false;

export async function ensureSeedData(): Promise<void> {
  if (seededOnce) return;
  try {
    for (const cat of SEED_CATEGORIES) {
      await db
        .insert(categories)
        .values(cat)
        .onConflictDoNothing({ target: categories.slug });
    }

    for (const plan of SEED_PRICING_PLANS) {
      await db
        .insert(pricingPlans)
        .values(plan)
        .onConflictDoNothing({ target: pricingPlans.slug });
    }

    for (const tpl of SEED_TEMPLATES) {
      await db
        .insert(templates)
        .values({
          ...tpl,
          defaultContent: tpl.defaultContent as unknown as Record<string, unknown>,
          defaultTheme: tpl.defaultTheme as unknown as Record<string, unknown>,
        })
        .onConflictDoNothing({ target: templates.slug });
    }

    await db
      .insert(homepageSettings)
      .values({
        key: 'hero',
        value: {
          headline: 'Some feelings deserve more than a text.',
          subtitle:
            'Turn your favourite photos, little memories and unsent paragraphs into a personalised website for someone special.',
          announcement: '',
        },
      })
      .onConflictDoNothing({ target: homepageSettings.key });

    seededOnce = true;
  } catch (error) {
    console.error('Database seed error:', error);
    throw new Error('Failed to initialize catalog data.', { cause: error });
  }
}

export function isAdminEmail(email: string, emailVerified = false): boolean {
  if (!emailVerified || !email) return false;
  const envAdmins = (process.env['ADMIN_EMAILS'] ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (envAdmins.length === 0) return false;
  return new Set(envAdmins).has(email.trim().toLowerCase());
}

export async function getOrCreateProfile(
  uid: string,
  email: string,
  displayName = '',
  emailVerified = false,
) {
  try {
    const existing = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
    const shouldBeAdmin = isAdminEmail(email, emailVerified);

    if (existing.length > 0) {
      const current = existing[0];
      const nextRole = shouldBeAdmin ? 'admin' : current.role;
      const [updated] = await db
        .update(profiles)
        .set({
          email,
          displayName: displayName || current.displayName,
          role: nextRole,
          updatedAt: new Date(),
        })
        .where(eq(profiles.id, current.id))
        .returning();
      return updated;
    }

    const [created] = await db
      .insert(profiles)
      .values({
        uid,
        email,
        displayName: displayName || email.split('@')[0] || 'Creator',
        role: shouldBeAdmin ? 'admin' : 'customer',
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: {
          email,
          displayName: displayName || email.split('@')[0] || 'Creator',
          updatedAt: new Date(),
        },
      })
      .returning();

    return created;
  } catch (error) {
    console.error('Profile upsert failed:', error);
    throw new Error('Could not sync user profile. Please try again.', { cause: error });
  }
}
