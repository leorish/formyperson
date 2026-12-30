import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { and, desc, eq, sql } from 'drizzle-orm';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  adminAuditLogs,
  analyticsEvents,
  categories,
  favourites,
  homepageSettings,
  orders,
  pricingPlans,
  profiles,
  projectMedia,
  projects,
  publications,
  reviews,
  templates,
  webhookEvents,
} from './src/db/schema.ts';
import { ensureSeedData, getOrCreateProfile } from './src/db/seed.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { SCRAPBOOK_ADDONS } from './src/shared/templateRegistry.ts';

dotenv.config();

const app = express();
const IS_PRODUCTION = process.env['NODE_ENV'] === 'production';
const PORT = Number(process.env['PORT'] || 3000);
const SESSION_SECRET = process.env['SESSION_SECRET'];
if (IS_PRODUCTION && (!SESSION_SECRET || SESSION_SECRET.length < 32)) {
  console.warn(
    '[security] SESSION_SECRET is missing or shorter than 32 chars; using an ephemeral secret that resets on restart.',
  );
}
const TOKEN_SIGNING_SECRET = SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const UPLOAD_ROOT = path.resolve(process.cwd(), 'private_uploads');

app.disable('x-powered-by');
app.set('trust proxy', 1);

if (!fs.existsSync(UPLOAD_ROOT)) {
  fs.mkdirSync(UPLOAD_ROOT, { recursive: true });
}

// Security headers (CSP, HSTS, clickjacking, MIME-sniffing, COOP, robots)
app.use((req: Request, res: Response, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(self "https://checkout.razorpay.com")',
  );
  // allow-popups keeps Firebase Google Sign-In popup working cleanly
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (IS_PRODUCTION) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  const cspDirectives = [
    "default-src 'self'",
    `script-src 'self' https://checkout.razorpay.com https://apis.google.com${IS_PRODUCTION ? '' : " 'unsafe-inline' 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com https://api.razorpay.com https://lumberjack.razorpay.com" +
      (IS_PRODUCTION ? '' : ' ws: wss:'),
    "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com https://api.razorpay.com https://checkout.razorpay.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ];
  res.setHeader('Content-Security-Policy', cspDirectives.join('; '));

  if (
    req.path.startsWith('/admin') ||
    req.path.startsWith('/api') ||
    req.path.startsWith('/for/')
  ) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

// Strict origin allowlist CORS (only permits configured APP_URL, plus localhost in dev)
const ALLOWED_ORIGINS = new Set<string>();
if (process.env['APP_URL'] && process.env['APP_URL'] !== 'MY_APP_URL') {
  try {
    ALLOWED_ORIGINS.add(new URL(process.env['APP_URL']).origin);
  } catch {
    // ignore malformed APP_URL
  }
}
app.use((req: Request, res: Response, next) => {
  const origin = req.headers.origin;
  if (origin && req.path.startsWith('/api/')) {
    const isLocalDev =
      !IS_PRODUCTION && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    if (ALLOWED_ORIGINS.has(origin) || isLocalDev) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization,Content-Type');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    } else if (req.method === 'OPTIONS') {
      res.status(403).end();
      return;
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
  }
  next();
});

// Capture raw body for Razorpay webhook HMAC verification before JSON parsing
app.use(
  express.json({
    limit: '2mb',
    verify: (req, _res, buf) => {
      (req as Request & { rawBody?: Buffer }).rawBody = buf;
    },
  }),
);

// In-memory rate limiter with automatic expiry cleanup to prevent memory leaks
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (rateBuckets.size > 10_000) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt <= now) rateBuckets.delete(k);
      }
    }
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}
function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

// Baseline rate limit for all /api routes (skip webhooks)
app.use('/api', (req: Request, res: Response, next) => {
  if (req.path === '/webhooks/razorpay') {
    next();
    return;
  }
  if (!checkRateLimit(`global:${getClientIp(req)}`, 180, 60_000)) {
    res.status(429).json({ error: 'Too many requests. Please slow down and try again shortly.' });
    return;
  }
  next();
});

// Password/passcode hashing helpers using hardened scrypt parameters
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 } as const;

function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 32, SCRYPT_PARAMS).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscode(passcode: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!/^[0-9a-f]{32}$/i.test(salt) || !/^[0-9a-f]{64}$/i.test(keyHex)) return false;
  const derived = crypto.scryptSync(passcode, salt, 32, SCRYPT_PARAMS);
  const expected = Buffer.from(keyHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signAccessToken(payload: string): string {
  return crypto.createHmac('sha256', TOKEN_SIGNING_SECRET).update(payload).digest('hex');
}

// Sanitize untrusted JSON objects (prevent prototype pollution & unsafe URL schemes)
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function isSafeUrlString(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif)[;,]/i.test(trimmed)) return true;
  if (/^data:audio\/(mpeg|wav|ogg|mp4)[;,]/i.test(trimmed)) return true;
  return false;
}
function sanitizeJsonObject(input: unknown, depth = 0): unknown {
  if (depth > 8 || input === null || typeof input !== 'object') {
    return input;
  }
  if (Array.isArray(input)) {
    return input.slice(0, 100).map((item) => sanitizeJsonObject(item, depth + 1));
  }
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (DANGEROUS_KEYS.has(k)) continue;
    if ((k === 'url' || k === 'imageUrl' || k === 'src' || k === 'thumbnailUrl') && typeof v === 'string') {
      clean[k] = isSafeUrlString(v) ? v : '';
      continue;
    }
    clean[k] = sanitizeJsonObject(v, depth + 1);
  }
  return clean;
}

// Verify uploaded file magic bytes match declared MIME type
function verifyFileMagicBytes(filePath: string, mimeType: string): boolean {
  let fd: number | null = null;
  try {
    const buf = Buffer.alloc(16);
    fd = fs.openSync(filePath, 'r');
    const bytesRead = fs.readSync(fd, buf, 0, 16, 0);
    if (bytesRead < 4) return false;
    switch (mimeType) {
      case 'image/jpeg':
        return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
      case 'image/png':
        return (
          buf[0] === 0x89 &&
          buf[1] === 0x50 &&
          buf[2] === 0x4e &&
          buf[3] === 0x47
        );
      case 'image/webp':
        return (
          buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
          buf.subarray(8, 12).toString('ascii') === 'WEBP'
        );
      case 'audio/mpeg':
        return (
          buf.subarray(0, 3).toString('ascii') === 'ID3' ||
          (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
        );
      case 'audio/wav':
        return (
          buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
          buf.subarray(8, 12).toString('ascii') === 'WAVE'
        );
      case 'audio/ogg':
        return buf.subarray(0, 4).toString('ascii') === 'OggS';
      case 'audio/mp4':
        return buf.subarray(4, 8).toString('ascii') === 'ftyp';
      default:
        return false;
    }
  } catch {
    return false;
  } finally {
    if (fd !== null) fs.closeSync(fd);
  }
}

// Compute authoritative server-side add-on total (never trust client-sent prices)
function computeAddonTotalInr(content: Record<string, unknown> | null | undefined): number {
  const addons = (content?.['addons'] ?? null) as
    | { shuffleEnabled?: unknown; polaroidDownloadEnabled?: unknown }
    | null;
  if (!addons || typeof addons !== 'object') return 0;
  let total = 0;
  if (addons.shuffleEnabled === true) total += SCRAPBOOK_ADDONS.shuffle.priceInr;
  if (addons.polaroidDownloadEnabled === true)
    total += SCRAPBOOK_ADDONS.polaroidDownload.priceInr;
  return total;
}

function sanitizeOrderForClient<T extends { razorpaySignature?: string | null }>(order: T) {
  return { ...order, razorpaySignature: undefined };
}

function generatePublicationSlug(recipientName: string): string {
  const base = recipientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 18);
  const rand = crypto.randomBytes(4).toString('hex');
  return `${base || 'for-you'}-${rand}`;
}

// Multer config for private media uploads
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_ROOT),
    filename: (_req, file, cb) => {
      const extMap: Record<string, string> = {
        'image/jpeg': '.jpg',
        'image/png': '.png',
        'image/webp': '.webp',
        'audio/mpeg': '.mp3',
        'audio/wav': '.wav',
        'audio/ogg': '.ogg',
        'audio/mp4': '.m4a',
      };
      const ext = extMap[file.mimetype] || '.bin';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Upload JPEG, PNG, WebP, MP3, WAV, or OGG.'));
    }
  },
});

async function requireAdminProfile(req: AuthRequest, res: Response) {
  const uid = req.user?.uid;
  const email = req.user?.email ?? '';
  if (!uid) {
    res.status(401).json({ error: 'Authentication required.' });
    return null;
  }
  const profile = await getOrCreateProfile(
    uid,
    email,
    req.user?.name ?? '',
    Boolean(req.user?.email_verified),
  );
  if (profile.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return null;
  }
  return profile;
}

// -----------------------------------------------------------------------------
// PUBLIC CATALOG & ANALYTICS ROUTES
// -----------------------------------------------------------------------------

app.get('/api/catalog', async (_req: Request, res: Response) => {
  try {
    await ensureSeedData();
    const [allCategories, allTemplates, allPlans, approvedReviews, settingsRows] =
      await Promise.all([
        db
          .select()
          .from(categories)
          .where(eq(categories.isVisible, true))
          .orderBy(categories.displayOrder),
        db.select().from(templates).orderBy(desc(templates.isFeatured), templates.id),
        db
          .select()
          .from(pricingPlans)
          .where(eq(pricingPlans.isActive, true))
          .orderBy(pricingPlans.displayOrder),
        db
          .select()
          .from(reviews)
          .where(eq(reviews.approved, true))
          .orderBy(desc(reviews.createdAt))
          .limit(6),
        db.select().from(homepageSettings),
      ]);

    const settings: Record<string, unknown> = {};
    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }

    res.json({
      categories: allCategories,
      templates: allTemplates.filter((t) => t.status !== 'archived'),
      pricingPlans: allPlans,
      reviews: approvedReviews,
      settings,
      capabilities: {
        aiWritingAssistant: Boolean(process.env['GEMINI_API_KEY']),
        razorpayLive: Boolean(
          process.env['RAZORPAY_KEY_ID'] && process.env['RAZORPAY_KEY_SECRET'],
        ),
        razorpayKeyId: process.env['RAZORPAY_KEY_ID'] || null,
      },
    });
  } catch (error) {
    console.error('Failed to load catalog:', error);
    res.status(500).json({ error: 'Could not load templates right now. Please try again.' });
  }
});

const analyticsSchema = z.object({
  eventName: z.enum([
    'homepage_viewed',
    'occasion_selected',
    'template_viewed',
    'template_preview_opened',
    'template_favourited',
    'creation_started',
    'draft_saved',
    'preview_completed',
    'checkout_started',
    'payment_completed',
    'website_published',
    'link_copied',
    'website_shared',
  ]),
  templateSlug: z.string().max(80).optional(),
  occasionSlug: z.string().max(80).optional(),
});

app.post('/api/analytics', async (req: Request, res: Response) => {
  try {
    if (!checkRateLimit(`analytics:${getClientIp(req)}`, 40, 60_000)) {
      res.status(429).end();
      return;
    }
    const parsed = analyticsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid analytics event.' });
      return;
    }
    await db.insert(analyticsEvents).values({
      eventName: parsed.data.eventName,
      templateSlug: parsed.data.templateSlug ?? null,
      occasionSlug: parsed.data.occasionSlug ?? null,
    });
    res.status(204).end();
  } catch (error) {
    console.error('Analytics write failed:', error);
    res.status(204).end();
  }
});

// -----------------------------------------------------------------------------
// AUTHENTICATED USER PROFILE & FAVOURITES
// -----------------------------------------------------------------------------

app.get('/api/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
      Boolean(req.user!.email_verified),
    );
    const favRows = await db
      .select({ templateId: favourites.templateId })
      .from(favourites)
      .where(eq(favourites.userId, profile.id));

    res.json({
      profile: {
        id: profile.id,
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
        role: profile.role,
      },
      favouriteTemplateIds: favRows.map((r) => r.templateId),
    });
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    res.status(500).json({ error: 'Failed to load your account.' });
  }
});

app.post('/api/favourites/:templateId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const templateId = Number(req.params['templateId']);
    if (!Number.isInteger(templateId) || templateId <= 0) {
      res.status(400).json({ error: 'Invalid template ID.' });
      return;
    }
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const existing = await db
      .select()
      .from(favourites)
      .where(and(eq(favourites.userId, profile.id), eq(favourites.templateId, templateId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(favourites).where(eq(favourites.id, existing[0].id));
      res.json({ favourited: false });
      return;
    }

    await db.insert(favourites).values({ userId: profile.id, templateId });
    res.json({ favourited: true });
  } catch (error) {
    console.error('Toggle favourite failed:', error);
    res.status(500).json({ error: 'Could not update saved templates.' });
  }
});

// -----------------------------------------------------------------------------
// CUSTOMER PROJECTS (CRUD + LIVE DRAFT PERSISTENCE)
// -----------------------------------------------------------------------------

const createProjectSchema = z.object({
  templateSlug: z.string().min(1).max(100),
  title: z.string().min(1).max(120).optional(),
  recipientName: z.string().max(80).optional(),
  senderName: z.string().max(80).optional(),
  occasion: z.string().max(80).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
  theme: z.record(z.string(), z.unknown()).optional(),
});

const updateProjectSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  recipientName: z.string().max(80).optional(),
  senderName: z.string().max(80).optional(),
  occasion: z.string().max(80).optional(),
  content: z.record(z.string(), z.unknown()).optional(),
  theme: z.record(z.string(), z.unknown()).optional(),
  passcode: z.string().max(64).nullable().optional(),
  status: z.enum(['draft', 'deactivated']).optional(),
});

app.get('/api/projects', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const rows = await db
      .select({
        project: projects,
        template: {
          id: templates.id,
          slug: templates.slug,
          name: templates.name,
          rendererKey: templates.rendererKey,
          thumbnailUrl: templates.thumbnailUrl,
          startingPriceInr: templates.startingPriceInr,
        },
        publication: publications,
      })
      .from(projects)
      .innerJoin(templates, eq(projects.templateId, templates.id))
      .leftJoin(publications, eq(publications.projectId, projects.id))
      .where(eq(projects.ownerId, profile.id))
      .orderBy(desc(projects.updatedAt));

    const now = new Date();
    const formatted = rows.map(({ project, template, publication }) => {
      const isExpired = publication ? new Date(publication.expiresAt) < now : false;
      const effectiveStatus =
        project.status === 'published' && isExpired ? 'expired' : project.status;
      return {
        ...project,
        passwordProtected: Boolean(project.passwordHash),
        passwordHash: undefined,
        status: effectiveStatus,
        template,
        publication: publication
          ? {
              slug: publication.slug,
              planSlug: publication.planSlug,
              isActive: publication.isActive && !isExpired,
              publishedAt: publication.publishedAt,
              expiresAt: publication.expiresAt,
              passwordProtected: Boolean(publication.passwordHash),
            }
          : null,
      };
    });

    res.json({ projects: formatted });
  } catch (error) {
    console.error('Failed to list projects:', error);
    res.status(500).json({ error: 'Could not load your creations.' });
  }
});

app.post('/api/projects', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid project details provided.' });
      return;
    }

    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [tpl] = await db
      .select()
      .from(templates)
      .where(eq(templates.slug, parsed.data.templateSlug))
      .limit(1);

    if (!tpl || tpl.status !== 'published') {
      res.status(404).json({ error: 'That template is not available for customisation yet.' });
      return;
    }

    const mergedContent = {
      ...tpl.defaultContent,
      ...((sanitizeJsonObject(parsed.data.content) as Record<string, unknown>) ?? {}),
    };
    const mergedTheme = {
      ...tpl.defaultTheme,
      ...((sanitizeJsonObject(parsed.data.theme) as Record<string, unknown>) ?? {}),
    };

    const recipientName =
      parsed.data.recipientName ??
      (typeof mergedContent['recipientName'] === 'string' ? mergedContent['recipientName'] : 'Your Person');
    const senderName =
      parsed.data.senderName ??
      (typeof mergedContent['senderName'] === 'string' ? mergedContent['senderName'] : profile.displayName);

    const projectId = `prj_${crypto.randomBytes(8).toString('hex')}`;
    const [created] = await db
      .insert(projects)
      .values({
        id: projectId,
        ownerId: profile.id,
        templateId: tpl.id,
        templateVersion: tpl.version,
        title: parsed.data.title || `${tpl.name} for ${recipientName}`,
        recipientName,
        senderName,
        occasion: parsed.data.occasion || 'Birthday',
        status: 'draft',
        content: mergedContent,
        theme: mergedTheme,
      })
      .returning();

    res.status(201).json({
      project: { ...created, passwordHash: undefined, passwordProtected: false },
      template: tpl,
    });
  } catch (error) {
    console.error('Failed to create project:', error);
    res.status(500).json({ error: 'Could not start your draft. Please try again.' });
  }
});

app.get('/api/projects/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [row] = await db
      .select({ project: projects, template: templates, publication: publications })
      .from(projects)
      .innerJoin(templates, eq(projects.templateId, templates.id))
      .leftJoin(publications, eq(publications.projectId, projects.id))
      .where(and(eq(projects.id, req.params['id']), eq(projects.ownerId, profile.id)))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const media = await db
      .select()
      .from(projectMedia)
      .where(eq(projectMedia.projectId, row.project.id))
      .orderBy(desc(projectMedia.createdAt));

    res.json({
      project: {
        ...row.project,
        passwordProtected: Boolean(row.project.passwordHash),
        passwordHash: undefined,
      },
      template: row.template,
      publication: row.publication
        ? {
            ...row.publication,
            passwordProtected: Boolean(row.publication.passwordHash),
            passwordHash: undefined,
          }
        : null,
      media: media.map((m) => ({
        id: m.id,
        fileName: m.fileName,
        mimeType: m.mimeType,
        sizeBytes: m.sizeBytes,
        url: `/api/media/${m.id}`,
        createdAt: m.createdAt,
      })),
    });
  } catch (error) {
    console.error('Failed to load project:', error);
    res.status(500).json({ error: 'Could not load project details.' });
  }
});

app.patch('/api/projects/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = updateProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload.' });
      return;
    }

    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [existing] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, req.params['id']), eq(projects.ownerId, profile.id)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    let nextPasswordHash = existing.passwordHash;
    if (parsed.data.passcode !== undefined) {
      if (parsed.data.passcode === null || parsed.data.passcode.trim() === '') {
        nextPasswordHash = null;
      } else {
        nextPasswordHash = hashPasscode(parsed.data.passcode.trim());
      }
    }

    const nextContent = parsed.data.content
      ? (sanitizeJsonObject(parsed.data.content) as Record<string, unknown>)
      : existing.content;
    const nextTheme = parsed.data.theme
      ? (sanitizeJsonObject(parsed.data.theme) as Record<string, unknown>)
      : existing.theme;

    const [updated] = await db
      .update(projects)
      .set({
        title: parsed.data.title ?? existing.title,
        recipientName: parsed.data.recipientName ?? existing.recipientName,
        senderName: parsed.data.senderName ?? existing.senderName,
        occasion: parsed.data.occasion ?? existing.occasion,
        content: nextContent,
        theme: nextTheme,
        passwordHash: nextPasswordHash,
        status: parsed.data.status ?? existing.status,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, existing.id))
      .returning();

    // Sync published snapshot if already published
    if (existing.status === 'published') {
      const [pub] = await db
        .select()
        .from(publications)
        .where(eq(publications.projectId, existing.id))
        .limit(1);
      if (pub) {
        const [plan] = await db
          .select()
          .from(pricingPlans)
          .where(eq(pricingPlans.slug, pub.planSlug))
          .limit(1);
        const allowPasscode = plan?.allowsPassword ?? false;
        await db
          .update(publications)
          .set({
            snapshotContent: nextContent,
            snapshotTheme: nextTheme,
            passwordHash: allowPasscode ? nextPasswordHash : pub.passwordHash,
            isActive: parsed.data.status === 'deactivated' ? false : pub.isActive,
          })
          .where(eq(publications.id, pub.id));
      }
    }

    res.json({
      project: {
        ...updated,
        passwordProtected: Boolean(updated.passwordHash),
        passwordHash: undefined,
      },
    });
  } catch (error) {
    console.error('Failed to update project:', error);
    res.status(500).json({ error: 'Could not save your changes.' });
  }
});

app.delete('/api/projects/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [existing] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, req.params['id']), eq(projects.ownerId, profile.id)))
      .limit(1);

    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const mediaRows = await db
      .select()
      .from(projectMedia)
      .where(eq(projectMedia.projectId, existing.id));

    await db.delete(projects).where(eq(projects.id, existing.id));

    for (const row of mediaRows) {
      const resolved = path.resolve(UPLOAD_ROOT, path.basename(row.storageKey));
      if (resolved.startsWith(UPLOAD_ROOT + path.sep) && fs.existsSync(resolved)) {
        fs.unlink(resolved, () => {});
      }
    }

    res.json({ deleted: true });
  } catch (error) {
    console.error('Failed to delete project:', error);
    res.status(500).json({ error: 'Could not delete project.' });
  }
});

// -----------------------------------------------------------------------------
// PRIVATE MEDIA UPLOADS & AUTHORIZED DELIVERY
// -----------------------------------------------------------------------------

app.post(
  '/api/projects/:id/media',
  requireAuth,
  upload.single('file'),
  async (req: AuthRequest, res: Response) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'No valid file uploaded.' });
        return;
      }

      if (!checkRateLimit(`upload:${req.user!.uid}`, 20, 60_000)) {
        fs.unlink(file.path, () => {});
        res.status(429).json({ error: 'Too many uploads. Please wait a minute and try again.' });
        return;
      }

      if (!verifyFileMagicBytes(file.path, file.mimetype)) {
        fs.unlink(file.path, () => {});
        res.status(400).json({ error: 'Uploaded file contents do not match its file type.' });
        return;
      }

      const profile = await getOrCreateProfile(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name ?? '',
      );

      const [project] = await db
        .select()
        .from(projects)
        .where(and(eq(projects.id, req.params['id']), eq(projects.ownerId, profile.id)))
        .limit(1);

      if (!project) {
        fs.unlink(file.path, () => {});
        res.status(404).json({ error: 'Project not found.' });
        return;
      }

      const existingCountRows = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(projectMedia)
        .where(eq(projectMedia.projectId, project.id));
      if ((existingCountRows[0]?.count ?? 0) >= 60) {
        fs.unlink(file.path, () => {});
        res.status(400).json({ error: 'Upload limit reached for this project (max 60 files).' });
        return;
      }

      const mediaId = `med_${crypto.randomBytes(8).toString('hex')}`;
      const [inserted] = await db
        .insert(projectMedia)
        .values({
          id: mediaId,
          projectId: project.id,
          ownerId: profile.id,
          fileName: file.originalname.slice(0, 120),
          mimeType: file.mimetype,
          sizeBytes: file.size,
          storageKey: path.basename(file.filename),
        })
        .returning();

      res.status(201).json({
        media: {
          id: inserted.id,
          fileName: inserted.fileName,
          mimeType: inserted.mimeType,
          sizeBytes: inserted.sizeBytes,
          url: `/api/media/${inserted.id}`,
        },
      });
    } catch (error) {
      console.error('Media upload failed:', error);
      res.status(500).json({ error: "That photo didn't make it. Let's try again." });
    }
  },
);

app.get('/api/media/:mediaId', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const [media] = await db
      .select()
      .from(projectMedia)
      .where(eq(projectMedia.id, req.params['mediaId']))
      .limit(1);

    if (!media) {
      res.status(404).json({ error: 'Media not found.' });
      return;
    }

    let authorized = false;

    if (req.user?.uid) {
      const [profile] = await db
        .select()
        .from(profiles)
        .where(eq(profiles.uid, req.user.uid))
        .limit(1);
      if (profile && (profile.id === media.ownerId || profile.role === 'admin')) {
        authorized = true;
      }
    }

    if (!authorized) {
      const [pub] = await db
        .select()
        .from(publications)
        .where(eq(publications.projectId, media.projectId))
        .limit(1);

      if (pub && pub.isActive && new Date(pub.expiresAt) > new Date()) {
        if (!pub.passwordHash) {
          authorized = true;
        } else {
          const accessToken = typeof req.query['access'] === 'string' ? req.query['access'] : '';
          const expected = signAccessToken(`pub:${pub.slug}`);
          if (
            accessToken.length === expected.length &&
            crypto.timingSafeEqual(Buffer.from(accessToken), Buffer.from(expected))
          ) {
            authorized = true;
          }
        }
      }
    }

    if (!authorized) {
      res.status(403).json({ error: 'Media access is restricted.' });
      return;
    }

    const safeFile = path.resolve(UPLOAD_ROOT, path.basename(media.storageKey));
    if (!safeFile.startsWith(UPLOAD_ROOT + path.sep) || !fs.existsSync(safeFile)) {
      res.status(404).json({ error: 'Media file missing.' });
      return;
    }

    res.setHeader('Content-Type', media.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.sendFile(safeFile);
  } catch (error) {
    console.error('Media delivery failed:', error);
    res.status(500).json({ error: 'Could not load media.' });
  }
});

// -----------------------------------------------------------------------------
// OPTIONAL GEMINI AI WRITING ASSISTANT (SERVER-SIDE ONLY)
// -----------------------------------------------------------------------------

const aiAssistSchema = z.object({
  currentText: z.string().max(1500),
  instruction: z.string().min(2).max(200),
  tone: z.enum([
    'Romantic',
    'Cute',
    'Funny',
    'Emotional',
    'Casual',
    'Minimal',
    'Hinglish',
    'English',
    'Hindi',
  ]),
  occasion: z.string().max(60).optional(),
  recipientFirstName: z.string().max(40).optional(),
});

app.post('/api/ai/assist', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const apiKey = process.env['GEMINI_API_KEY'];
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Writing assistant is currently unavailable because GEMINI_API_KEY is not configured.',
      });
      return;
    }

    if (!checkRateLimit(`ai:${req.user!.uid}`, 15, 60_000)) {
      res.status(429).json({ error: 'Please wait a moment before generating more suggestions.' });
      return;
    }

    const parsed = aiAssistSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid writing assistant request.' });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const prompt = [
      `Occasion: ${parsed.data.occasion || 'Personal gift'}`,
      `Tone/Language: ${parsed.data.tone}`,
      parsed.data.recipientFirstName ? `Recipient first name: ${parsed.data.recipientFirstName}` : '',
      `Goal: ${parsed.data.instruction}`,
      parsed.data.currentText
        ? `User's draft text:\n"""\n${parsed.data.currentText}\n"""`
        : 'User has not written a draft yet; write from scratch.',
      'Return 3 heartfelt, authentic, natural human message options (no cheesy corporate clichés, no excessive emojis). Keep each option concise (2-5 sentences).',
    ]
      .filter(Boolean)
      .join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are a warm, emotionally intelligent ghostwriter helping young adults write genuine personal gift messages. Match the requested tone and language naturally.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            suggestions: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['suggestions'],
        },
      },
    });

    const raw = interaction.output_text?.trim() || '{"suggestions":[]}';
    const data = JSON.parse(raw) as { suggestions?: string[] };
    res.json({ suggestions: Array.isArray(data.suggestions) ? data.suggestions.slice(0, 3) : [] });
  } catch (error) {
    console.error('Gemini writing assist failed:', error);
    res.status(502).json({
      error: 'Could not reach the writing assistant right now. You can keep editing manually.',
    });
  }
});

// -----------------------------------------------------------------------------
// RAZORPAY ORDERS, VERIFICATION, WEBHOOK & AUTOMATIC PUBLISHING
// -----------------------------------------------------------------------------

const createOrderSchema = z.object({
  projectId: z.string().min(1),
  planSlug: z.string().min(1),
  termsAccepted: z.literal(true),
  passcode: z.string().max(64).optional(),
});

async function publishProjectForOrder(orderRow: typeof orders.$inferSelect, passcode?: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, orderRow.projectId))
    .limit(1);
  if (!project) throw new Error('Project not found for publication.');

  const [tpl] = await db
    .select()
    .from(templates)
    .where(eq(templates.id, project.templateId))
    .limit(1);
  if (!tpl) throw new Error('Template not found.');

  const [plan] = await db
    .select()
    .from(pricingPlans)
    .where(eq(pricingPlans.id, orderRow.planId))
    .limit(1);
  if (!plan) throw new Error('Pricing plan not found.');

  const existingPub = await db
    .select()
    .from(publications)
    .where(eq(publications.projectId, project.id))
    .limit(1);

  const now = new Date();
  const expiresAt = new Date(now.getTime() + plan.hostingDays * 24 * 60 * 60 * 1000);
  const passwordHash =
    plan.allowsPassword && passcode && passcode.trim()
      ? hashPasscode(passcode.trim())
      : plan.allowsPassword
        ? project.passwordHash
        : null;

  await db
    .update(projects)
    .set({
      status: 'published',
      passwordHash,
      updatedAt: now,
    })
    .where(eq(projects.id, project.id));

  if (existingPub.length > 0) {
    const [updatedPub] = await db
      .update(publications)
      .set({
        snapshotContent: project.content,
        snapshotTheme: project.theme,
        planSlug: plan.slug,
        passwordHash,
        isActive: true,
        expiresAt,
      })
      .where(eq(publications.id, existingPub[0].id))
      .returning();
    return updatedPub;
  }

  const slug = generatePublicationSlug(project.recipientName || 'for-you');
  const [createdPub] = await db
    .insert(publications)
    .values({
      projectId: project.id,
      slug,
      templateSlug: tpl.slug,
      rendererKey: tpl.rendererKey,
      templateVersion: project.templateVersion,
      snapshotContent: project.content,
      snapshotTheme: project.theme,
      planSlug: plan.slug,
      passwordHash,
      isActive: true,
      publishedAt: now,
      expiresAt,
    })
    .returning();

  await db.insert(analyticsEvents).values({
    eventName: 'website_published',
    templateSlug: tpl.slug,
    occasionSlug: project.occasion.toLowerCase().replace(/\s+/g, '-'),
  });

  return createdPub;
}

app.post('/api/orders/create', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!checkRateLimit(`order-create:${req.user!.uid}`, 15, 60_000)) {
      res.status(429).json({ error: 'Please wait a moment before starting another checkout.' });
      return;
    }
    await ensureSeedData();
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please select a package and accept the terms to continue.' });
      return;
    }

    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [project] = await db
      .select()
      .from(projects)
      .where(and(eq(projects.id, parsed.data.projectId), eq(projects.ownerId, profile.id)))
      .limit(1);

    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const [tpl] = await db
      .select()
      .from(templates)
      .where(eq(templates.id, project.templateId))
      .limit(1);

    if (!tpl || tpl.status !== 'published') {
      res.status(400).json({ error: 'This template is not eligible for purchase.' });
      return;
    }

    const [plan] = await db
      .select()
      .from(pricingPlans)
      .where(and(eq(pricingPlans.slug, parsed.data.planSlug), eq(pricingPlans.isActive, true)))
      .limit(1);

    if (!plan) {
      res.status(404).json({ error: 'Selected pricing plan is unavailable.' });
      return;
    }

    if (tpl.eligiblePlanSlugs.length > 0 && !tpl.eligiblePlanSlugs.includes(plan.slug)) {
      res.status(400).json({
        error: `${tpl.name} requires a plan that includes premium interactive templates.`,
      });
      return;
    }

    // Validate photo count against selected plan limit
    const contentPhotos = Array.isArray((project.content as { photos?: unknown[] }).photos)
      ? ((project.content as { photos: unknown[] }).photos.length)
      : 0;
    if (contentPhotos > plan.photoLimit) {
      res.status(400).json({
        error: `Your project currently has ${contentPhotos} photos, which exceeds the ${plan.name} limit of ${plan.photoLimit}. Choose a larger package or trim photos in the studio.`,
      });
      return;
    }

    const addonTotalInr = computeAddonTotalInr(project.content as Record<string, unknown>);
    const authoritativeAmountInr = plan.priceInr + addonTotalInr;

    const orderId = `ord_${crypto.randomBytes(8).toString('hex')}`;
    const razorpayKeyId = process.env['RAZORPAY_KEY_ID'];
    const razorpayKeySecret = process.env['RAZORPAY_KEY_SECRET'];

    let razorpayOrderId: string;
    let isTestMode = false;
    let sandboxToken: string | undefined;

    if (razorpayKeyId && razorpayKeySecret) {
      const authHeader = Buffer.from(`${razorpayKeyId}:${razorpayKeySecret}`).toString('base64');
      const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: authoritativeAmountInr * 100,
          currency: plan.currency,
          receipt: orderId,
          notes: {
            projectId: project.id,
            planSlug: plan.slug,
            addonTotalInr: String(addonTotalInr),
          },
        }),
      });

      if (!rzpResponse.ok) {
        console.error('Razorpay order creation failed:', await rzpResponse.text());
        res.status(502).json({
          error: 'Could not initialize Razorpay checkout. Please verify merchant credentials.',
        });
        return;
      }
      const rzpData = (await rzpResponse.json()) as { id: string };
      razorpayOrderId = rzpData.id;
    } else if (IS_PRODUCTION) {
      res.status(503).json({
        error: 'Payments are temporarily unavailable. Please configure live Razorpay credentials.',
      });
      return;
    } else {
      isTestMode = true;
      razorpayOrderId = `order_dev_${crypto.randomBytes(8).toString('hex')}`;
      sandboxToken = signAccessToken(
        `sandbox:${orderId}:${razorpayOrderId}:${authoritativeAmountInr}`,
      );
    }

    const [createdOrder] = await db
      .insert(orders)
      .values({
        id: orderId,
        ownerId: profile.id,
        projectId: project.id,
        planId: plan.id,
        amountInr: authoritativeAmountInr,
        currency: plan.currency,
        razorpayOrderId,
        status: 'created',
        isTestMode,
      })
      .returning();

    res.status(201).json({
      order: sanitizeOrderForClient(createdOrder),
      plan,
      addonTotalInr,
      razorpayKeyId: razorpayKeyId || null,
      isTestMode,
      sandboxToken,
    });
  } catch (error) {
    console.error('Order creation failed:', error);
    res.status(500).json({ error: 'Could not create your order. Please try again.' });
  }
});

const verifyOrderSchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  passcode: z.string().max(64).optional(),
});

app.post('/api/orders/verify', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    if (!checkRateLimit(`order-verify:${req.user!.uid}`, 20, 60_000)) {
      res.status(429).json({ error: 'Too many verification attempts. Please wait a moment.' });
      return;
    }
    const parsed = verifyOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Incomplete payment verification payload.' });
      return;
    }

    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [orderRow] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.id, parsed.data.orderId), eq(orders.ownerId, profile.id)))
      .limit(1);

    if (!orderRow) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    if (orderRow.razorpayOrderId !== parsed.data.razorpayOrderId) {
      res.status(400).json({ error: 'Order ID mismatch.' });
      return;
    }

    // Idempotency: if already paid, return existing publication (never leak passwordHash)
    if (orderRow.status === 'paid') {
      const [existingPub] = await db
        .select()
        .from(publications)
        .where(eq(publications.projectId, orderRow.projectId))
        .limit(1);
      res.json({
        order: sanitizeOrderForClient(orderRow),
        publication: existingPub
          ? {
              ...existingPub,
              passwordProtected: Boolean(existingPub.passwordHash),
              passwordHash: undefined,
            }
          : null,
      });
      return;
    }

    const razorpayKeySecret = process.env['RAZORPAY_KEY_SECRET'];
    let signatureValid = false;

    if (!orderRow.isTestMode && razorpayKeySecret) {
      const expectedSig = crypto
        .createHmac('sha256', razorpayKeySecret)
        .update(`${parsed.data.razorpayOrderId}|${parsed.data.razorpayPaymentId}`)
        .digest('hex');
      const providedBuf = Buffer.from(parsed.data.razorpaySignature);
      const expectedBuf = Buffer.from(expectedSig);
      signatureValid =
        providedBuf.length === expectedBuf.length && crypto.timingSafeEqual(providedBuf, expectedBuf);
    } else if (orderRow.isTestMode && !razorpayKeySecret) {
      const expectedSandbox = signAccessToken(
        `sandbox:${orderRow.id}:${orderRow.razorpayOrderId}:${orderRow.amountInr}`,
      );
      const providedBuf = Buffer.from(parsed.data.razorpaySignature);
      const expectedBuf = Buffer.from(expectedSandbox);
      signatureValid =
        providedBuf.length === expectedBuf.length && crypto.timingSafeEqual(providedBuf, expectedBuf);
    }

    if (!signatureValid) {
      await db.update(orders).set({ status: 'failed' }).where(eq(orders.id, orderRow.id));
      res.status(400).json({
        error: 'Your surprise is still safe. Payment signature could not be verified.',
      });
      return;
    }

    const [paidOrder] = await db
      .update(orders)
      .set({
        status: 'paid',
        razorpayPaymentId: parsed.data.razorpayPaymentId,
        razorpaySignature: parsed.data.razorpaySignature,
        paidAt: new Date(),
      })
      .where(eq(orders.id, orderRow.id))
      .returning();

    const publication = await publishProjectForOrder(paidOrder, parsed.data.passcode);

    res.json({
      order: sanitizeOrderForClient(paidOrder),
      publication: {
        ...publication,
        passwordProtected: Boolean(publication.passwordHash),
        passwordHash: undefined,
      },
    });
  } catch (error) {
    console.error('Payment verification failed:', error);
    res.status(500).json({
      error: 'Your surprise is still safe. We hit a snag verifying payment—please retry.',
    });
  }
});

app.post('/api/webhooks/razorpay', async (req: Request, res: Response) => {
  try {
    const webhookSecret = process.env['RAZORPAY_WEBHOOK_SECRET'];
    if (!webhookSecret) {
      res.status(503).json({ error: 'Razorpay webhook secret not configured.' });
      return;
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    if (typeof signature !== 'string' || !rawBody) {
      res.status(400).json({ error: 'Missing webhook signature or payload.' });
      return;
    }

    const expected = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    if (
      signature.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ) {
      res.status(401).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const eventId =
      (typeof req.headers['x-razorpay-event-id'] === 'string' &&
        req.headers['x-razorpay-event-id']) ||
      crypto.createHash('sha256').update(rawBody).digest('hex');

    const alreadyProcessed = await db
      .select()
      .from(webhookEvents)
      .where(eq(webhookEvents.eventId, eventId))
      .limit(1);

    if (alreadyProcessed.length > 0) {
      res.json({ received: true, duplicate: true });
      return;
    }

    const eventType = typeof req.body?.event === 'string' ? req.body.event : 'unknown';
    await db.insert(webhookEvents).values({
      eventId,
      eventType,
      payload: req.body ?? {},
    });

    if (eventType === 'payment.captured') {
      const entity = req.body?.payload?.payment?.entity;
      const rzpOrderId = entity?.order_id;
      const rzpPaymentId = entity?.id;
      if (typeof rzpOrderId === 'string') {
        const [orderRow] = await db
          .select()
          .from(orders)
          .where(eq(orders.razorpayOrderId, rzpOrderId))
          .limit(1);
        if (orderRow && orderRow.status !== 'paid') {
          const [paidOrder] = await db
            .update(orders)
            .set({
              status: 'paid',
              razorpayPaymentId: typeof rzpPaymentId === 'string' ? rzpPaymentId : null,
              paidAt: new Date(),
            })
            .where(eq(orders.id, orderRow.id))
            .returning();
          await publishProjectForOrder(paidOrder);
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handling failed:', error);
    res.status(500).json({ error: 'Webhook processing failed.' });
  }
});

app.get('/api/orders', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const rows = await db
      .select({
        order: orders,
        planName: pricingPlans.name,
        hostingDays: pricingPlans.hostingDays,
        projectTitle: projects.title,
        publicationSlug: publications.slug,
      })
      .from(orders)
      .innerJoin(pricingPlans, eq(orders.planId, pricingPlans.id))
      .innerJoin(projects, eq(orders.projectId, projects.id))
      .leftJoin(publications, eq(publications.projectId, projects.id))
      .where(eq(orders.ownerId, profile.id))
      .orderBy(desc(orders.createdAt));

    res.json({ orders: rows });
  } catch (error) {
    console.error('Failed to list orders:', error);
    res.status(500).json({ error: 'Could not load purchase history.' });
  }
});

app.get('/api/orders/:orderId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const profile = await getOrCreateProfile(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );

    const [row] = await db
      .select({
        order: orders,
        plan: pricingPlans,
        project: projects,
        publication: publications,
      })
      .from(orders)
      .innerJoin(pricingPlans, eq(orders.planId, pricingPlans.id))
      .innerJoin(projects, eq(orders.projectId, projects.id))
      .leftJoin(publications, eq(publications.projectId, projects.id))
      .where(and(eq(orders.id, req.params['orderId']), eq(orders.ownerId, profile.id)))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    res.json({
      order: sanitizeOrderForClient(row.order),
      plan: row.plan,
      project: { ...row.project, passwordHash: undefined },
      publication: row.publication
        ? {
            ...row.publication,
            passwordProtected: Boolean(row.publication.passwordHash),
            passwordHash: undefined,
          }
        : null,
    });
  } catch (error) {
    console.error('Failed to load order:', error);
    res.status(500).json({ error: 'Could not load order details.' });
  }
});

// -----------------------------------------------------------------------------
// PUBLIC RECIPIENT ROUTE (/api/publications/:slug)
// -----------------------------------------------------------------------------

app.get('/api/publications/:slug', async (req: Request, res: Response) => {
  try {
    const [pub] = await db
      .select()
      .from(publications)
      .where(eq(publications.slug, req.params['slug']))
      .limit(1);

    if (!pub || !pub.isActive) {
      res.status(404).json({ error: 'This little corner of the internet could not be found.' });
      return;
    }

    if (new Date(pub.expiresAt) < new Date()) {
      res.status(410).json({
        error: 'This keepsake website has expired. Its creator can renew hosting from their dashboard.',
      });
      return;
    }

    const snapshot = pub.snapshotContent as { recipientName?: string; occasion?: string };

    if (pub.passwordHash) {
      res.json({
        locked: true,
        slug: pub.slug,
        templateSlug: pub.templateSlug,
        recipientName: snapshot.recipientName || 'Someone Special',
        occasion: snapshot.occasion || 'A Surprise',
      });
      return;
    }

    res.json({
      locked: false,
      slug: pub.slug,
      templateSlug: pub.templateSlug,
      rendererKey: pub.rendererKey,
      templateVersion: pub.templateVersion,
      planSlug: pub.planSlug,
      content: pub.snapshotContent,
      theme: pub.snapshotTheme,
      publishedAt: pub.publishedAt,
      expiresAt: pub.expiresAt,
    });
  } catch (error) {
    console.error('Failed to load published gift:', error);
    res.status(500).json({ error: 'Could not open this gift right now.' });
  }
});

app.post('/api/publications/:slug/unlock', async (req: Request, res: Response) => {
  try {
    const unlockKey = `unlock:${getClientIp(req)}:${String(req.params['slug'])}`;
    if (!checkRateLimit(unlockKey, 8, 10 * 60_000)) {
      res.status(429).json({
        error: 'Too many passcode attempts. Please wait 10 minutes before trying again.',
      });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Please enter the secret passcode.' });
      return;
    }

    const [pub] = await db
      .select()
      .from(publications)
      .where(eq(publications.slug, req.params['slug']))
      .limit(1);

    if (!pub || !pub.isActive || new Date(pub.expiresAt) < new Date()) {
      res.status(404).json({ error: 'Gift website not available.' });
      return;
    }

    if (!pub.passwordHash || !verifyPasscode(passcode, pub.passwordHash)) {
      res.status(401).json({ error: 'That passcode does not match. Try again.' });
      return;
    }

    const mediaAccessToken = signAccessToken(`pub:${pub.slug}`);
    res.json({
      locked: false,
      slug: pub.slug,
      templateSlug: pub.templateSlug,
      rendererKey: pub.rendererKey,
      templateVersion: pub.templateVersion,
      planSlug: pub.planSlug,
      content: pub.snapshotContent,
      theme: pub.snapshotTheme,
      mediaAccessToken,
    });
  } catch (error) {
    console.error('Unlock publication failed:', error);
    res.status(500).json({ error: 'Could not unlock this gift.' });
  }
});

// -----------------------------------------------------------------------------
// ADMIN DASHBOARD ROUTES (RBAC PROTECTED)
// -----------------------------------------------------------------------------

app.get('/api/admin/overview', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await ensureSeedData();
    const admin = await requireAdminProfile(req, res);
    if (!admin) return;

    const [
      customerCountRows,
      allProjects,
      allOrders,
      allPlans,
      allTemplates,
      allCategories,
      allPublications,
      analyticsRows,
      auditRows,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(profiles),
      db.select().from(projects),
      db
        .select({
          order: orders,
          customerEmail: profiles.email,
          planName: pricingPlans.name,
          projectTitle: projects.title,
        })
        .from(orders)
        .innerJoin(profiles, eq(orders.ownerId, profiles.id))
        .innerJoin(pricingPlans, eq(orders.planId, pricingPlans.id))
        .innerJoin(projects, eq(orders.projectId, projects.id))
        .orderBy(desc(orders.createdAt))
        .limit(50),
      db.select().from(pricingPlans).orderBy(pricingPlans.displayOrder),
      db.select().from(templates).orderBy(templates.id),
      db.select().from(categories).orderBy(categories.displayOrder),
      db
        .select({
          pub: publications,
          projectTitle: projects.title,
          ownerEmail: profiles.email,
        })
        .from(publications)
        .innerJoin(projects, eq(publications.projectId, projects.id))
        .innerJoin(profiles, eq(projects.ownerId, profiles.id))
        .orderBy(desc(publications.publishedAt))
        .limit(50),
      db
        .select({
          eventName: analyticsEvents.eventName,
          count: sql<number>`count(*)::int`,
        })
        .from(analyticsEvents)
        .groupBy(analyticsEvents.eventName),
      db.select().from(adminAuditLogs).orderBy(desc(adminAuditLogs.createdAt)).limit(25),
    ]);

    const now = new Date();
    const expiredPubs = allPublications.filter((p) => new Date(p.pub.expiresAt) < now).length;
    const paidOrders = allOrders.filter((o) => o.order.status === 'paid');
    const pendingOrders = allOrders.filter((o) => o.order.status === 'created');
    const failedOrders = allOrders.filter((o) => o.order.status === 'failed');
    const refundedOrders = allOrders.filter((o) => o.order.status === 'refunded');

    const grossRevenueInr = paidOrders.reduce((sum, o) => sum + o.order.amountInr, 0);
    const refundedInr = refundedOrders.reduce((sum, o) => sum + o.order.amountInr, 0);

    res.json({
      metrics: {
        totalCustomers: customerCountRows[0]?.count ?? 0,
        totalProjects: allProjects.length,
        draftProjects: allProjects.filter((p) => p.status === 'draft').length,
        publishedWebsites: allPublications.filter(
          (p) => p.pub.isActive && new Date(p.pub.expiresAt) >= now,
        ).length,
        expiredWebsites: expiredPubs,
        totalOrders: allOrders.length,
        successfulPayments: paidOrders.length,
        pendingPayments: pendingOrders.length,
        failedPayments: failedOrders.length,
        grossRevenueInr,
        refundedInr,
        netRevenueInr: grossRevenueInr - refundedInr,
      },
      analytics: analyticsRows,
      plans: allPlans,
      templates: allTemplates,
      categories: allCategories,
      orders: allOrders,
      publications: allPublications.map((p) => ({
        ...p.pub,
        passwordHash: undefined,
        projectTitle: p.projectTitle,
        ownerEmail: p.ownerEmail,
      })),
      auditLogs: auditRows,
    });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Could not load admin dashboard.' });
  }
});

const adminPlanUpdateSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  priceInr: z.number().int().min(1).max(100000).optional(),
  photoLimit: z.number().int().min(1).max(500).optional(),
  hostingDays: z.number().int().min(1).max(3650).optional(),
  renewalPriceInr: z.number().int().min(0).max(100000).optional(),
  isActive: z.boolean().optional(),
  allowsPassword: z.boolean().optional(),
});

app.patch('/api/admin/plans/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const admin = await requireAdminProfile(req, res);
    if (!admin) return;

    const id = Number(req.params['id']);
    const parsed = adminPlanUpdateSchema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid pricing plan update.' });
      return;
    }

    const [updated] = await db
      .update(pricingPlans)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(pricingPlans.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Pricing plan not found.' });
      return;
    }

    await db.insert(adminAuditLogs).values({
      adminId: admin.id,
      action: 'update_pricing_plan',
      targetType: 'pricing_plan',
      targetId: String(id),
      details: parsed.data,
    });

    res.json({ plan: updated });
  } catch (error) {
    console.error('Admin update plan failed:', error);
    res.status(500).json({ error: 'Could not update pricing plan.' });
  }
});

const adminTemplateUpdateSchema = z.object({
  status: z.enum(['published', 'coming_soon', 'archived']).optional(),
  startingPriceInr: z.number().int().min(1).max(100000).optional(),
  isFeatured: z.boolean().optional(),
  isNew: z.boolean().optional(),
  tagline: z.string().min(1).max(200).optional(),
});

app.patch('/api/admin/templates/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const admin = await requireAdminProfile(req, res);
    if (!admin) return;

    const id = Number(req.params['id']);
    const parsed = adminTemplateUpdateSchema.safeParse(req.body);
    if (!Number.isInteger(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid template update.' });
      return;
    }

    const [updated] = await db
      .update(templates)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(templates.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Template not found.' });
      return;
    }

    await db.insert(adminAuditLogs).values({
      adminId: admin.id,
      action: 'update_template',
      targetType: 'template',
      targetId: String(id),
      details: parsed.data,
    });

    res.json({ template: updated });
  } catch (error) {
    console.error('Admin update template failed:', error);
    res.status(500).json({ error: 'Could not update template.' });
  }
});

const adminCategoryCreateSchema = z.object({
  name: z.string().min(2).max(60),
  slug: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/),
  tagline: z.string().max(160).default(''),
  description: z.string().max(300).default(''),
  visualTheme: z.enum(['paper', 'blush', 'sage', 'lilac']).default('paper'),
  accentColor: z.string().max(20).default('#B64B5C'),
});

app.post('/api/admin/categories', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const admin = await requireAdminProfile(req, res);
    if (!admin) return;

    const parsed = adminCategoryCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Provide a valid category name and lowercase slug.' });
      return;
    }

    const [created] = await db
      .insert(categories)
      .values({
        ...parsed.data,
        displayOrder: 50,
        isVisible: true,
        isFeatured: false,
      })
      .returning();

    await db.insert(adminAuditLogs).values({
      adminId: admin.id,
      action: 'create_category',
      targetType: 'category',
      targetId: String(created.id),
      details: { slug: created.slug },
    });

    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Admin create category failed:', error);
    res.status(500).json({ error: 'Could not create category (slug may already exist).' });
  }
});

const adminPublicationUpdateSchema = z.object({
  isActive: z.boolean().optional(),
  extendDays: z.number().int().min(1).max(365).optional(),
});

app.patch('/api/admin/publications/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const admin = await requireAdminProfile(req, res);
    if (!admin) return;

    const id = Number(req.params['id']);
    const parsed = adminPublicationUpdateSchema.safeParse(req.body);

    if (!Number.isInteger(id) || !parsed.success) {
      res.status(400).json({ error: 'Invalid publication update.' });
      return;
    }
    const { isActive, extendDays } = parsed.data;

    const [existing] = await db.select().from(publications).where(eq(publications.id, id)).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Publication not found.' });
      return;
    }

    const nextExpiresAt = extendDays
      ? new Date(Math.max(Date.now(), new Date(existing.expiresAt).getTime()) + extendDays * 86400000)
      : existing.expiresAt;

    const [updated] = await db
      .update(publications)
      .set({
        isActive: isActive ?? existing.isActive,
        expiresAt: nextExpiresAt,
      })
      .where(eq(publications.id, id))
      .returning();

    await db.insert(adminAuditLogs).values({
      adminId: admin.id,
      action: 'update_publication',
      targetType: 'publication',
      targetId: String(id),
      details: { isActive, extendDays },
    });

    res.json({ publication: { ...updated, passwordHash: undefined } });
  } catch (error) {
    console.error('Admin publication update failed:', error);
    res.status(500).json({ error: 'Could not update publication.' });
  }
});

// Global API error handler (Multer limits + never expose stack traces)
app.use(
  (
    err: Error & { code?: string; status?: number },
    _req: Request,
    res: Response,
    _next: express.NextFunction,
  ) => {
    if (err instanceof multer.MulterError) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      res.status(status).json({
        error:
          err.code === 'LIMIT_FILE_SIZE'
            ? 'File is too large. Maximum upload size is 8 MB.'
            : 'Invalid file upload request.',
      });
      return;
    }
    if (err.message?.startsWith('Unsupported file type')) {
      res.status(400).json({ error: err.message });
      return;
    }
    console.error('Unhandled request error:', err.message);
    res.status(err.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
      error: 'Something went wrong. Please try again.',
    });
  },
);

// -----------------------------------------------------------------------------
// VITE DEV MIDDLEWARE / PRODUCTION STATIC SPA SERVING
// -----------------------------------------------------------------------------

async function startServer() {
  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-store');
          }
        },
      }),
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const host = process.env['HOST'] || (IS_PRODUCTION ? '0.0.0.0' : '127.0.0.1');
  app.listen(PORT, host, () => {
    console.log(`ForMyPerson server listening on http://${host}:${PORT}`);
  });
}

startServer();
