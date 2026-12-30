import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  role: text('role').notNull().default('customer'), // 'customer' | 'admin'
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull().default(''),
  description: text('description').notNull().default(''),
  visualTheme: text('visual_theme').notNull().default('paper'),
  accentColor: text('accent_color').notNull().default('#B64B5C'),
  displayOrder: integer('display_order').notNull().default(0),
  isVisible: boolean('is_visible').notNull().default(true),
  isFeatured: boolean('is_featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const templates = pgTable('templates', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  tagline: text('tagline').notNull(),
  description: text('description').notNull(),
  status: text('status').notNull().default('published'), // 'published' | 'coming_soon' | 'archived'
  version: text('version').notNull().default('1.0.0'),
  rendererKey: text('renderer_key').notNull(), // 'birthday-archive' | 'love-letter' | 'universe-timeline'
  thumbnailUrl: text('thumbnail_url').notNull(),
  startingPriceInr: integer('starting_price_inr').notNull().default(99),
  occasionTags: jsonb('occasion_tags').$type<string[]>().notNull().default([]),
  relationshipTags: jsonb('relationship_tags').$type<string[]>().notNull().default([]),
  aestheticTags: jsonb('aesthetic_tags').$type<string[]>().notNull().default([]),
  interactionTags: jsonb('interaction_tags').$type<string[]>().notNull().default([]),
  photoMin: integer('photo_min').notNull().default(1),
  photoMax: integer('photo_max').notNull().default(12),
  supportsMusic: boolean('supports_music').notNull().default(true),
  supportsVoice: boolean('supports_voice').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  isNew: boolean('is_new').notNull().default(false),
  eligiblePlanSlugs: jsonb('eligible_plan_slugs').$type<string[]>().notNull().default([]),
  defaultContent: jsonb('default_content').$type<Record<string, unknown>>().notNull().default({}),
  defaultTheme: jsonb('default_theme').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const pricingPlans = pgTable('pricing_plans', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  priceInr: integer('price_inr').notNull(),
  currency: text('currency').notNull().default('INR'),
  photoLimit: integer('photo_limit').notNull().default(8),
  audioLimit: integer('audio_limit').notNull().default(0),
  hostingDays: integer('hosting_days').notNull().default(30),
  allowsPassword: boolean('allows_password').notNull().default(false),
  allowsPostPublishEdit: boolean('allows_post_publish_edit').notNull().default(true),
  allowsVoiceNotes: boolean('allows_voice_notes').notNull().default(false),
  renewalPriceInr: integer('renewal_price_inr').notNull().default(49),
  ctaLabel: text('cta_label').notNull().default('Make a surprise'),
  description: text('description').notNull().default(''),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  isEmphasized: boolean('is_emphasized').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  displayOrder: integer('display_order').notNull().default(0),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: text('id').primaryKey(),
  ownerId: integer('owner_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  templateId: integer('template_id')
    .references(() => templates.id)
    .notNull(),
  templateVersion: text('template_version').notNull().default('1.0.0'),
  title: text('title').notNull(),
  recipientName: text('recipient_name').notNull().default(''),
  senderName: text('sender_name').notNull().default(''),
  occasion: text('occasion').notNull().default('Birthday'),
  status: text('status').notNull().default('draft'), // 'draft' | 'published' | 'expired' | 'deactivated'
  content: jsonb('content').$type<Record<string, unknown>>().notNull().default({}),
  theme: jsonb('theme').$type<Record<string, unknown>>().notNull().default({}),
  passwordHash: text('password_hash'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const projectMedia = pgTable('project_media', {
  id: text('id').primaryKey(),
  projectId: text('project_id')
    .references(() => projects.id, { onDelete: 'cascade' })
    .notNull(),
  ownerId: integer('owner_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  storageKey: text('storage_key').notNull(),
  caption: text('caption').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const publications = pgTable('publications', {
  id: serial('id').primaryKey(),
  projectId: text('project_id')
    .references(() => projects.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  slug: text('slug').notNull().unique(),
  templateSlug: text('template_slug').notNull(),
  rendererKey: text('renderer_key').notNull(),
  templateVersion: text('template_version').notNull().default('1.0.0'),
  snapshotContent: jsonb('snapshot_content').$type<Record<string, unknown>>().notNull(),
  snapshotTheme: jsonb('snapshot_theme').$type<Record<string, unknown>>().notNull(),
  planSlug: text('plan_slug').notNull(),
  passwordHash: text('password_hash'),
  isActive: boolean('is_active').notNull().default(true),
  publishedAt: timestamp('published_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at').notNull(),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  ownerId: integer('owner_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  projectId: text('project_id')
    .references(() => projects.id, { onDelete: 'cascade' })
    .notNull(),
  planId: integer('plan_id')
    .references(() => pricingPlans.id)
    .notNull(),
  amountInr: integer('amount_inr').notNull(),
  currency: text('currency').notNull().default('INR'),
  razorpayOrderId: text('razorpay_order_id').notNull().unique(),
  razorpayPaymentId: text('razorpay_payment_id'),
  razorpaySignature: text('razorpay_signature'),
  status: text('status').notNull().default('created'), // 'created' | 'paid' | 'failed' | 'refunded'
  isTestMode: boolean('is_test_mode').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  paidAt: timestamp('paid_at'),
});

export const webhookEvents = pgTable('webhook_events', {
  id: serial('id').primaryKey(),
  eventId: text('event_id').notNull().unique(),
  eventType: text('event_type').notNull(),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  processedAt: timestamp('processed_at').defaultNow().notNull(),
});

export const favourites = pgTable(
  'favourites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    templateId: integer('template_id')
      .references(() => templates.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('favourites_user_template_idx').on(table.userId, table.templateId)],
);

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  projectId: text('project_id'),
  authorLabel: text('author_label').notNull(),
  quote: text('quote').notNull(),
  verifiedPurchase: boolean('verified_purchase').notNull().default(true),
  approved: boolean('approved').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const homepageSettings = pgTable('homepage_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const analyticsEvents = pgTable('analytics_events', {
  id: serial('id').primaryKey(),
  eventName: text('event_name').notNull(),
  templateSlug: text('template_slug'),
  occasionSlug: text('occasion_slug'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const adminAuditLogs = pgTable('admin_audit_logs', {
  id: serial('id').primaryKey(),
  adminId: integer('admin_id')
    .references(() => profiles.id)
    .notNull(),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  details: jsonb('details').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
