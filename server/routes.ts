import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Express, type Request, type Response } from 'express';
import { db, logActivity, UPLOADS_DIR } from './db.ts';
import {
  createSessionToken,
  getConfiguredPasscode,
  requireAdmin,
  revokeSessionToken,
  verifySessionToken,
  type AuthenticatedRequest,
} from './auth.ts';
import { isSmtpConfigured, sendInquiryNotification, sendPasswordResetEmail } from './mailer.ts';
import { generateAssistantReply, type ChatMessage } from './ai.ts';

const VALID_INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Discussion',
  'Quotation Sent',
  'In Progress',
  'Completed',
  'Cancelled',
];

const VALID_PROJECT_TYPES = [
  'Website Development',
  'Video Editing',
  'Photo Editing',
  'AI Solution',
  'Game Development',
  'Other',
];

const VALID_PORTFOLIO_CATEGORIES = ['Websites', 'AI Projects', 'Editing', 'Games'];

const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function sanitizeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function sanitizeRelativeOrHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  return sanitizeHttpUrl(trimmed);
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || `item-${Date.now()}`
  );
}

function safeJsonParseArray<T = string>(raw: string): T[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function timingSafeEqualString(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function registerRoutes(app: Express): void {
  // Serve uploaded project thumbnails safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: false,
      index: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // ==================== PUBLIC API ====================

  app.get('/api/public/bootstrap', (_req: Request, res: Response) => {
    const settingsRow = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<
      string,
      unknown
    >;
    const servicesRows = db
      .prepare('SELECT * FROM services WHERE visible = 1 ORDER BY sort_order ASC, id ASC')
      .all() as Array<Record<string, unknown>>;
    const projectsRows = db
      .prepare('SELECT * FROM projects WHERE published = 1 ORDER BY sort_order ASC, id ASC')
      .all() as Array<Record<string, unknown>>;
    const aiRow = db
      .prepare('SELECT enabled, assistant_name, greeting FROM ai_settings WHERE id = 1')
      .get() as { enabled: number; assistant_name: string; greeting: string };
    const faqRows = db
      .prepare('SELECT id, question, answer FROM ai_faqs ORDER BY sort_order ASC, id ASC')
      .all();

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const geminiConfigured = Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY' && geminiKey.length > 10);

    res.json({
      settings: {
        agencyName: String(settingsRow.agency_name || 'Lakshya Digital Studio'),
        tagline: String(settingsRow.tagline || 'Build. Create. Innovate.'),
        founderName: String(settingsRow.founder_name || 'Lakshya Malik'),
        founderIntro: String(settingsRow.founder_intro || ''),
        contactPhone: String(settingsRow.contact_phone || '9671772205'),
        contactEmail: String(settingsRow.contact_email || 'lakshyabarta7@gmail.com'),
        socialLinks: safeJsonParseArray<{ label: string; url: string }>(
          String(settingsRow.social_links || '[]')
        ),
        announcementText: String(settingsRow.announcement_text || ''),
        announcementEnabled: Boolean(settingsRow.announcement_enabled),
      },
      services: servicesRows.map((s) => ({
        id: Number(s.id),
        title: String(s.title),
        slug: String(s.slug),
        summary: String(s.summary),
        description: String(s.description),
        deliverables: safeJsonParseArray<string>(String(s.deliverables || '[]')),
        examples: safeJsonParseArray<string>(String(s.examples || '[]')),
        pricingLabel: String(s.pricing_label || 'Request a Quote'),
        sortOrder: Number(s.sort_order),
      })),
      projects: projectsRows.map((p) => ({
        id: Number(p.id),
        title: String(p.title),
        slug: String(p.slug),
        description: String(p.description),
        category: String(p.category),
        thumbnailUrl: String(p.thumbnail_url || ''),
        techStack: safeJsonParseArray<string>(String(p.tech_stack || '[]')),
        liveDemoUrl: String(p.live_demo_url || ''),
        githubUrl: String(p.github_url || ''),
        featured: Boolean(p.featured),
        sortOrder: Number(p.sort_order),
      })),
      ai: {
        enabled: Boolean(aiRow?.enabled ?? 1),
        assistantName: aiRow?.assistant_name || 'Lakshya AI',
        greeting: aiRow?.greeting || '',
        geminiConfigured,
        faqs: faqRows,
      },
    });
  });

  app.post('/api/public/inquiries', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`inquiry:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const projectType = typeof body.projectType === 'string' ? body.projectType.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const budgetRange = typeof body.budgetRange === 'string' ? body.budgetRange.trim() : '';
    const timeline = typeof body.timeline === 'string' ? body.timeline.trim() : '';
    const rawRef = typeof body.referenceLink === 'string' ? body.referenceLink.trim() : '';

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Please enter your full name (2–120 characters).' });
      return;
    }
    if (!isValidEmail(email) || email.length > 160) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (phone && !/^[+\d\s().-]{6,24}$/.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number or leave it blank.' });
      return;
    }
    if (!VALID_PROJECT_TYPES.includes(projectType)) {
      res.status(400).json({ error: 'Please select a valid project type.' });
      return;
    }
    if (description.length < 15 || description.length > 4000) {
      res.status(400).json({ error: 'Please provide a project description (15–4000 characters).' });
      return;
    }
    if (!budgetRange || budgetRange.length > 80) {
      res.status(400).json({ error: 'Please select an estimated budget range.' });
      return;
    }
    if (!timeline || timeline.length > 80) {
      res.status(400).json({ error: 'Please select a preferred timeline.' });
      return;
    }

    let referenceLink = '';
    if (rawRef) {
      referenceLink = sanitizeHttpUrl(rawRef);
      if (!referenceLink) {
        res.status(400).json({ error: 'Reference link must be a valid http:// or https:// URL.' });
        return;
      }
    }

    const fingerprint = crypto
      .createHash('sha256')
      .update(`${email.toLowerCase()}|${projectType}|${description.toLowerCase().replace(/\s+/g, ' ')}`)
      .digest('hex');

    const duplicate = db
      .prepare(
        `SELECT id FROM inquiries
         WHERE submission_fingerprint = ?
         AND datetime(created_at) >= datetime('now', '-10 minutes')
         LIMIT 1`
      )
      .get(fingerprint) as { id: number } | undefined;

    if (duplicate) {
      res.status(409).json({
        error: 'A matching inquiry was already received recently. We will review it shortly.',
      });
      return;
    }

    const info = db
      .prepare(
        `INSERT INTO inquiries (
          full_name, email, phone, project_type, description,
          budget_range, timeline, reference_link, status, submission_fingerprint
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)`
      )
      .run(
        fullName,
        email,
        phone,
        projectType,
        description,
        budgetRange,
        timeline,
        referenceLink,
        fingerprint
      );

    const inquiryId = Number(info.lastInsertRowid);
    logActivity('inquiry_created', 'inquiry', String(inquiryId), `New ${projectType} inquiry from ${fullName}`);

    const settings = db.prepare('SELECT contact_email FROM site_settings WHERE id = 1').get() as {
      contact_email: string;
    };

    const emailResult = await sendInquiryNotification(settings?.contact_email || 'lakshyabarta7@gmail.com', {
      id: inquiryId,
      fullName,
      email,
      phone,
      projectType,
      description,
      budgetRange,
      timeline,
      referenceLink,
    });

    res.status(201).json({
      id: inquiryId,
      notifiedByEmail: emailResult.sent,
      message: 'Your project inquiry has been saved. Lakshya Malik will review your details and respond soon.',
    });
  });

  app.post('/api/public/ai/chat', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`ai:${ip}`, 30, 5 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many chat messages. Please wait a moment.' });
      return;
    }

    const aiRow = db.prepare('SELECT enabled FROM ai_settings WHERE id = 1').get() as
      | { enabled: number }
      | undefined;

    if (!aiRow || !aiRow.enabled) {
      res.status(503).json({ error: 'Lakshya AI is currently disabled by the studio administrator.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const messages: ChatMessage[] = [];

    for (const item of rawMessages.slice(-14)) {
      if (
        item &&
        typeof item === 'object' &&
        ('role' in item) &&
        ('content' in item) &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string'
      ) {
        const trimmed = item.content.trim().slice(0, 1500);
        if (trimmed) {
          messages.push({ role: item.role, content: trimmed });
        }
      }
    }

    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please enter a message.' });
      return;
    }

    db.prepare('UPDATE ai_settings SET total_conversations = total_conversations + 1 WHERE id = 1').run();
    const result = await generateAssistantReply(messages);
    res.json(result);
  });

  // ==================== ADMIN AUTH API ====================

  app.get('/api/admin/auth/status', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    let authenticated = false;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const payload = verifySessionToken(authHeader.slice(7).trim());
      if (payload) {
        authenticated = true;
      }
    }

    res.json({
      authenticated,
      smtpConfigured: isSmtpConfigured(),
    });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const passcode = typeof body.passcode === 'string' ? body.passcode : '';

    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const correctPasscode = getConfiguredPasscode();
    const isMatch =
      passcode.length === correctPasscode.length &&
      crypto.timingSafeEqual(Buffer.from(passcode), Buffer.from(correctPasscode));

    if (!isMatch) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    const token = createSessionToken();
    logActivity('admin_login', 'auth', 'admin', 'Admin signed in with passcode');
    res.json({ token });
  });

  app.post('/api/admin/auth/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      revokeSessionToken(authHeader.slice(7).trim());
    }
    res.json({ ok: true });
  });

  // ==================== PROTECTED ADMIN API ====================

  app.get('/api/admin/dashboard', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const totalInquiries = (db.prepare('SELECT COUNT(*) as c FROM inquiries').get() as { c: number }).c;
    const newInquiries = (
      db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'New'").get() as { c: number }
    ).c;
    const inProgressInquiries = (
      db
        .prepare("SELECT COUNT(*) as c FROM inquiries WHERE status IN ('Contacted', 'Discussion', 'Quotation Sent', 'In Progress')")
        .get() as { c: number }
    ).c;
    const completedInquiries = (
      db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'Completed'").get() as { c: number }
    ).c;
    const publishedProjects = (
      db.prepare('SELECT COUNT(*) as c FROM projects WHERE published = 1').get() as { c: number }
    ).c;
    const totalProjects = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
    const visibleServices = (
      db.prepare('SELECT COUNT(*) as c FROM services WHERE visible = 1').get() as { c: number }
    ).c;
    const aiStats = db
      .prepare('SELECT enabled, total_conversations FROM ai_settings WHERE id = 1')
      .get() as { enabled: number; total_conversations: number };

    const recentActivity = db
      .prepare('SELECT id, action, entity_type, entity_id, summary, created_at FROM activity_logs ORDER BY id DESC LIMIT 12')
      .all();

    res.json({
      stats: {
        totalInquiries,
        newInquiries,
        inProgressInquiries,
        completedInquiries,
        publishedProjects,
        totalProjects,
        visibleServices,
        aiEnabled: Boolean(aiStats?.enabled),
        aiConversations: aiStats?.total_conversations || 0,
      },
      recentActivity,
    });
  });

  // --- Inquiries Management ---
  app.get('/api/admin/inquiries', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const projectType = typeof req.query.projectType === 'string' ? req.query.projectType.trim() : '';

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      conditions.push('(LOWER(full_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(description) LIKE ?)');
      const pat = `%${search}%`;
      params.push(pat, pat, pat);
    }
    if (status && status !== 'All') {
      conditions.push('status = ?');
      params.push(status);
    }
    if (projectType && projectType !== 'All') {
      conditions.push('project_type = ?');
      params.push(projectType);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db
      .prepare(`SELECT * FROM inquiries ${where} ORDER BY id DESC`)
      .all(...params) as Array<Record<string, unknown>>;

    res.json({
      inquiries: rows.map((r) => ({
        id: Number(r.id),
        fullName: String(r.full_name),
        email: String(r.email),
        phone: String(r.phone || ''),
        projectType: String(r.project_type),
        description: String(r.description),
        budgetRange: String(r.budget_range),
        timeline: String(r.timeline),
        referenceLink: String(r.reference_link || ''),
        status: String(r.status),
        internalNotes: String(r.internal_notes || ''),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      })),
    });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID' });
      return;
    }

    const existing = db.prepare('SELECT id, full_name, status FROM inquiries WHERE id = ?').get(id) as
      | { id: number; full_name: string; status: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const updates: string[] = [];
    const params: unknown[] = [];

    if (typeof body.status === 'string') {
      if (!VALID_INQUIRY_STATUSES.includes(body.status)) {
        res.status(400).json({ error: 'Invalid inquiry status' });
        return;
      }
      updates.push('status = ?');
      params.push(body.status);
    }

    if (typeof body.internalNotes === 'string') {
      updates.push('internal_notes = ?');
      params.push(body.internalNotes.slice(0, 4000));
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'No valid fields provided to update' });
      return;
    }

    updates.push("updated_at = datetime('now')");
    params.push(id);

    db.prepare(`UPDATE inquiries SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    if (typeof body.status === 'string' && body.status !== existing.status) {
      logActivity(
        'inquiry_status_updated',
        'inquiry',
        String(id),
        `Marked ${existing.full_name}'s inquiry as ${body.status}`
      );
    }
    res.json({ ok: true });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid inquiry ID' });
      return;
    }
    const existing = db.prepare('SELECT full_name FROM inquiries WHERE id = ?').get(id) as
      | { full_name: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
    logActivity('inquiry_deleted', 'inquiry', String(id), `Deleted inquiry from ${existing.full_name}`);
    res.json({ ok: true });
  });

  // --- Portfolio Upload & CRUD ---
  app.post('/api/admin/upload', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are supported.' });
      return;
    }

    const mime = match[1];
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length === 0 || buf.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be under 3 MB.' });
      return;
    }

    // Magic-byte verification
    const isPng =
      buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    const isJpg = buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isWebp =
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP';

    if ((mime === 'image/png' && !isPng) || (mime === 'image/jpeg' && !isJpg) || (mime === 'image/webp' && !isWebp)) {
      res.status(400).json({ error: 'Image content does not match declared file format.' });
      return;
    }

    const ext = mime === 'image/png' ? '.png' : mime === 'image/webp' ? '.webp' : '.jpg';
    const filename = `${crypto.randomUUID()}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }

    fs.writeFileSync(targetPath, buf);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  app.get('/api/admin/projects', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const rows = db
      .prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')
      .all() as Array<Record<string, unknown>>;

    res.json({
      projects: rows.map((p) => ({
        id: Number(p.id),
        title: String(p.title),
        slug: String(p.slug),
        description: String(p.description),
        category: String(p.category),
        thumbnailUrl: String(p.thumbnail_url || ''),
        techStack: safeJsonParseArray<string>(String(p.tech_stack || '[]')),
        liveDemoUrl: String(p.live_demo_url || ''),
        githubUrl: String(p.github_url || ''),
        featured: Boolean(p.featured),
        published: Boolean(p.published),
        sortOrder: Number(p.sort_order),
        createdAt: String(p.created_at),
      })),
    });
  });

  app.post('/api/admin/projects', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : '';
    const thumbnailUrl = typeof body.thumbnailUrl === 'string' ? sanitizeRelativeOrHttpUrl(body.thumbnailUrl) : '';
    const liveDemoUrl = typeof body.liveDemoUrl === 'string' ? sanitizeHttpUrl(body.liveDemoUrl) : '';
    const githubUrl = typeof body.githubUrl === 'string' ? sanitizeHttpUrl(body.githubUrl) : '';
    const techStack = Array.isArray(body.techStack)
      ? body.techStack.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).map((t) => t.trim())
      : [];
    const featured = Boolean(body.featured) ? 1 : 0;
    const published = body.published === false ? 0 : 1;

    if (title.length < 2 || title.length > 140) {
      res.status(400).json({ error: 'Project title must be 2–140 characters.' });
      return;
    }
    if (description.length < 10 || description.length > 1500) {
      res.status(400).json({ error: 'Project description must be 10–1500 characters.' });
      return;
    }
    if (!VALID_PORTFOLIO_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid project category.' });
      return;
    }

    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM projects').get() as { m: number }).m;
    const slug = `${slugify(title)}-${Date.now().toString(36)}`;

    const info = db
      .prepare(
        `INSERT INTO projects (
          title, slug, description, category, thumbnail_url, tech_stack,
          live_demo_url, github_url, featured, published, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        slug,
        description,
        category,
        thumbnailUrl,
        JSON.stringify(techStack),
        liveDemoUrl,
        githubUrl,
        featured,
        published,
        maxOrder + 1
      );

    logActivity('project_created', 'project', String(info.lastInsertRowid), `Added project "${title}"`);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  app.put('/api/admin/projects/reorder', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as { orderedIds?: unknown };
    if (!Array.isArray(body.orderedIds)) {
      res.status(400).json({ error: 'orderedIds array is required' });
      return;
    }
    const ids = body.orderedIds.map(Number).filter((n) => Number.isInteger(n) && n > 0);
    const update = db.prepare("UPDATE projects SET sort_order = ?, updated_at = datetime('now') WHERE id = ?");
    db.transaction(() => {
      ids.forEach((id, idx) => update.run(idx + 1, id));
    })();
    logActivity('projects_reordered', 'project', '', 'Reordered portfolio projects');
    res.json({ ok: true });
  });

  app.patch('/api/admin/projects/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid project ID' });
      return;
    }

    const existing = db.prepare('SELECT id, title FROM projects WHERE id = ?').get(id) as
      | { id: number; title: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const updates: string[] = [];
    const params: unknown[] = [];

    if (typeof body.title === 'string') {
      const t = body.title.trim();
      if (t.length < 2 || t.length > 140) {
        res.status(400).json({ error: 'Title must be 2–140 characters.' });
        return;
      }
      updates.push('title = ?');
      params.push(t);
    }
    if (typeof body.description === 'string') {
      const d = body.description.trim();
      if (d.length < 10 || d.length > 1500) {
        res.status(400).json({ error: 'Description must be 10–1500 characters.' });
        return;
      }
      updates.push('description = ?');
      params.push(d);
    }
    if (typeof body.category === 'string') {
      if (!VALID_PORTFOLIO_CATEGORIES.includes(body.category)) {
        res.status(400).json({ error: 'Invalid category.' });
        return;
      }
      updates.push('category = ?');
      params.push(body.category);
    }
    if (typeof body.thumbnailUrl === 'string') {
      updates.push('thumbnail_url = ?');
      params.push(sanitizeRelativeOrHttpUrl(body.thumbnailUrl));
    }
    if (typeof body.liveDemoUrl === 'string') {
      updates.push('live_demo_url = ?');
      params.push(sanitizeHttpUrl(body.liveDemoUrl));
    }
    if (typeof body.githubUrl === 'string') {
      updates.push('github_url = ?');
      params.push(sanitizeHttpUrl(body.githubUrl));
    }
    if (Array.isArray(body.techStack)) {
      const clean = body.techStack
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim());
      updates.push('tech_stack = ?');
      params.push(JSON.stringify(clean));
    }
    if (typeof body.featured === 'boolean') {
      updates.push('featured = ?');
      params.push(body.featured ? 1 : 0);
    }
    if (typeof body.published === 'boolean') {
      updates.push('published = ?');
      params.push(body.published ? 1 : 0);
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'No fields to update' });
      return;
    }

    updates.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE projects SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    logActivity('project_updated', 'project', String(id), `Updated project "${body.title || existing.title}"`);
    res.json({ ok: true });
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT title FROM projects WHERE id = ?').get(id) as { title: string } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    logActivity('project_deleted', 'project', String(id), `Deleted project "${existing.title}"`);
    res.json({ ok: true });
  });

  // --- Services Management ---
  app.get('/api/admin/services', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const rows = db
      .prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC')
      .all() as Array<Record<string, unknown>>;

    res.json({
      services: rows.map((s) => ({
        id: Number(s.id),
        title: String(s.title),
        slug: String(s.slug),
        summary: String(s.summary),
        description: String(s.description),
        deliverables: safeJsonParseArray<string>(String(s.deliverables || '[]')),
        examples: safeJsonParseArray<string>(String(s.examples || '[]')),
        pricingLabel: String(s.pricing_label || 'Request a Quote'),
        visible: Boolean(s.visible),
        sortOrder: Number(s.sort_order),
      })),
    });
  });

  app.post('/api/admin/services', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const deliverables = Array.isArray(body.deliverables)
      ? body.deliverables.filter((d): d is string => typeof d === 'string' && d.trim().length > 0).map((d) => d.trim())
      : [];
    const examples = Array.isArray(body.examples)
      ? body.examples.filter((e): e is string => typeof e === 'string' && e.trim().length > 0).map((e) => e.trim())
      : [];
    const pricingLabel =
      typeof body.pricingLabel === 'string' && body.pricingLabel.trim()
        ? body.pricingLabel.trim().slice(0, 60)
        : 'Request a Quote';
    const visible = body.visible === false ? 0 : 1;

    if (title.length < 2 || summary.length < 5 || description.length < 10) {
      res.status(400).json({ error: 'Title, summary, and description are required.' });
      return;
    }

    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM services').get() as { m: number }).m;
    const slug = `${slugify(title)}-${Date.now().toString(36)}`;
    const info = db
      .prepare(
        `INSERT INTO services (title, slug, summary, description, deliverables, examples, pricing_label, visible, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        slug,
        summary,
        description,
        JSON.stringify(deliverables),
        JSON.stringify(examples),
        pricingLabel,
        visible,
        maxOrder + 1
      );

    logActivity('service_created', 'service', String(info.lastInsertRowid), `Added service "${title}"`);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  app.put('/api/admin/services/reorder', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as { orderedIds?: unknown };
    if (!Array.isArray(body.orderedIds)) {
      res.status(400).json({ error: 'orderedIds array is required' });
      return;
    }
    const ids = body.orderedIds.map(Number).filter((n) => Number.isInteger(n) && n > 0);
    const update = db.prepare("UPDATE services SET sort_order = ?, updated_at = datetime('now') WHERE id = ?");
    db.transaction(() => {
      ids.forEach((id, idx) => update.run(idx + 1, id));
    })();
    logActivity('services_reordered', 'service', '', 'Reordered agency services');
    res.json({ ok: true });
  });

  app.patch('/api/admin/services/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id, title FROM services WHERE id = ?').get(id) as
      | { id: number; title: string }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const updates: string[] = [];
    const params: unknown[] = [];

    if (typeof body.title === 'string' && body.title.trim().length >= 2) {
      updates.push('title = ?');
      params.push(body.title.trim());
    }
    if (typeof body.summary === 'string' && body.summary.trim().length >= 5) {
      updates.push('summary = ?');
      params.push(body.summary.trim());
    }
    if (typeof body.description === 'string' && body.description.trim().length >= 10) {
      updates.push('description = ?');
      params.push(body.description.trim());
    }
    if (Array.isArray(body.deliverables)) {
      updates.push('deliverables = ?');
      params.push(
        JSON.stringify(
          body.deliverables.filter((d): d is string => typeof d === 'string' && d.trim().length > 0).map((d) => d.trim())
        )
      );
    }
    if (Array.isArray(body.examples)) {
      updates.push('examples = ?');
      params.push(
        JSON.stringify(
          body.examples.filter((e): e is string => typeof e === 'string' && e.trim().length > 0).map((e) => e.trim())
        )
      );
    }
    if (typeof body.pricingLabel === 'string' && body.pricingLabel.trim()) {
      updates.push('pricing_label = ?');
      params.push(body.pricingLabel.trim().slice(0, 60));
    }
    if (typeof body.visible === 'boolean') {
      updates.push('visible = ?');
      params.push(body.visible ? 1 : 0);
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    updates.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE services SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    logActivity('service_updated', 'service', String(id), `Updated service "${body.title || existing.title}"`);
    res.json({ ok: true });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT title FROM services WHERE id = ?').get(id) as { title: string } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Service not found' });
      return;
    }
    db.prepare('DELETE FROM services WHERE id = ?').run(id);
    logActivity('service_deleted', 'service', String(id), `Deleted service "${existing.title}"`);
    res.json({ ok: true });
  });

  // --- AI Assistant Management ---
  app.get('/api/admin/ai', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const row = db.prepare('SELECT * FROM ai_settings WHERE id = 1').get() as Record<string, unknown>;
    const faqs = db.prepare('SELECT id, question, answer, sort_order FROM ai_faqs ORDER BY sort_order ASC, id ASC').all();
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const geminiConfigured = Boolean(geminiKey && geminiKey !== 'MY_GEMINI_API_KEY' && geminiKey.length > 10);

    res.json({
      config: {
        enabled: Boolean(row.enabled),
        assistantName: String(row.assistant_name || 'Lakshya AI'),
        greeting: String(row.greeting || ''),
        verifiedInfo: String(row.verified_info || ''),
        behaviorRules: String(row.behavior_rules || ''),
        totalConversations: Number(row.total_conversations || 0),
        geminiConfigured,
      },
      faqs,
    });
  });

  app.put('/api/admin/ai', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const enabled = body.enabled === false ? 0 : 1;
    const greeting = typeof body.greeting === 'string' ? body.greeting.trim() : '';
    const verifiedInfo = typeof body.verifiedInfo === 'string' ? body.verifiedInfo.trim() : '';
    const behaviorRules = typeof body.behaviorRules === 'string' ? body.behaviorRules.trim() : '';

    if (greeting.length < 5 || verifiedInfo.length < 10) {
      res.status(400).json({ error: 'Greeting and verified agency information are required.' });
      return;
    }

    db.prepare(
      `UPDATE ai_settings
       SET enabled = ?, greeting = ?, verified_info = ?, behavior_rules = ?, updated_at = datetime('now')
       WHERE id = 1`
    ).run(enabled, greeting, verifiedInfo, behaviorRules);

    logActivity('ai_updated', 'ai', '1', `Updated Lakshya AI settings (enabled: ${Boolean(enabled)})`);
    res.json({ ok: true });
  });

  app.post('/api/admin/ai/faqs', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const question = typeof body.question === 'string' ? body.question.trim() : '';
    const answer = typeof body.answer === 'string' ? body.answer.trim() : '';

    if (question.length < 5 || answer.length < 5) {
      res.status(400).json({ error: 'Both question and answer are required.' });
      return;
    }

    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM ai_faqs').get() as { m: number }).m;
    const info = db
      .prepare('INSERT INTO ai_faqs (question, answer, sort_order) VALUES (?, ?, ?)')
      .run(question, answer, maxOrder + 1);

    logActivity('faq_added', 'ai_faq', String(info.lastInsertRowid), `Added AI FAQ "${question.slice(0, 60)}"`);
    res.status(201).json({ id: Number(info.lastInsertRowid) });
  });

  app.delete('/api/admin/ai/faqs/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM ai_faqs WHERE id = ?').run(id);
    logActivity('faq_deleted', 'ai_faq', String(id), 'Removed an AI FAQ entry');
    res.json({ ok: true });
  });

  // --- Website Settings ---
  app.get('/api/admin/settings', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const row = db.prepare('SELECT * FROM site_settings WHERE id = 1').get() as Record<string, unknown>;
    res.json({
      settings: {
        agencyName: String(row.agency_name),
        tagline: String(row.tagline),
        founderName: String(row.founder_name),
        founderIntro: String(row.founder_intro),
        contactPhone: String(row.contact_phone),
        contactEmail: String(row.contact_email),
        socialLinks: safeJsonParseArray<{ label: string; url: string }>(String(row.social_links || '[]')),
        announcementText: String(row.announcement_text || ''),
        announcementEnabled: Boolean(row.announcement_enabled),
      },
    });
  });

  app.put('/api/admin/settings', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const agencyName = typeof body.agencyName === 'string' ? body.agencyName.trim() : '';
    const tagline = typeof body.tagline === 'string' ? body.tagline.trim() : '';
    const founderName = typeof body.founderName === 'string' ? body.founderName.trim() : 'Lakshya Malik';
    const founderIntro = typeof body.founderIntro === 'string' ? body.founderIntro.trim() : '';
    const contactPhone = typeof body.contactPhone === 'string' ? body.contactPhone.trim() : '';
    const contactEmail = typeof body.contactEmail === 'string' ? body.contactEmail.trim() : '';
    const announcementText = typeof body.announcementText === 'string' ? body.announcementText.trim() : '';
    const announcementEnabled = body.announcementEnabled ? 1 : 0;

    if (!agencyName || !tagline || !founderIntro || !contactPhone || !isValidEmail(contactEmail)) {
      res.status(400).json({ error: 'All core studio settings and a valid contact email are required.' });
      return;
    }

    const cleanSocials: Array<{ label: string; url: string }> = [];
    if (Array.isArray(body.socialLinks)) {
      for (const item of body.socialLinks) {
        if (item && typeof item === 'object' && 'label' in item && 'url' in item) {
          const label = typeof item.label === 'string' ? item.label.trim().slice(0, 40) : '';
          const url = typeof item.url === 'string' ? sanitizeHttpUrl(item.url) : '';
          if (label && url) {
            cleanSocials.push({ label, url });
          }
        }
      }
    }

    db.prepare(
      `UPDATE site_settings SET
        agency_name = ?, tagline = ?, founder_name = ?, founder_intro = ?,
        contact_phone = ?, contact_email = ?, social_links = ?,
        announcement_text = ?, announcement_enabled = ?, updated_at = datetime('now')
       WHERE id = 1`
    ).run(
      agencyName,
      tagline,
      founderName,
      founderIntro,
      contactPhone,
      contactEmail,
      JSON.stringify(cleanSocials),
      announcementText,
      announcementEnabled
    );

    logActivity('settings_updated', 'settings', '1', 'Updated website settings');
    res.json({ ok: true });
  });
}
