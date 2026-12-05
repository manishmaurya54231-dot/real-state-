import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  createAdminToken,
  hashPasscode,
  requireAdminAuth,
  verifyEnvPasscode,
  verifyPasscodeHash,
} from './server/auth.ts';
import {
  dispatchLeadNotification,
  filterProperties,
  GENERATED_IMAGES,
  getDatabase,
  mutateDatabase,
  slugify,
  UPLOADS_DIR,
  VALID_CATEGORIES,
} from './server/store.ts';
import type {
  Lead,
  LeadRequestType,
  LeadStatus,
  Property,
  PropertyCategory,
  PropertyStatus,
  PropertySubmission,
} from './src/types/realestate.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Sliding-window IP rate limiter for lead/submission spam prevention
const ipBuckets: Record<string, number[]> = {};
function checkRateLimit(ip: string, maxRequests = 12, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const timestamps = (ipBuckets[ip] || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    ipBuckets[ip] = timestamps;
    return false;
  }
  timestamps.push(now);
  ipBuckets[ip] = timestamps;
  return true;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d+]/g, '');
  return digits.length >= 7 && digits.length <= 20;
}

function sanitizeImageArray(images: unknown, fallback: string): string[] {
  if (!Array.isArray(images)) return [fallback];
  const valid = images
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim())
    .filter(
      (s) =>
        s.startsWith('/src/assets/images/') ||
        s.startsWith('/uploads/') ||
        s.startsWith('https://')
    )
    .slice(0, 10);
  return valid.length > 0 ? valid : [fallback];
}

function getBaseUrl(req: express.Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded property images securely with path traversal confinement
  app.get('/uploads/:filename', (req, res) => {
    const filename = path.basename(req.params.filename || '');
    if (!/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid file name.' });
      return;
    }
    const baseDir = path.resolve(UPLOADS_DIR);
    const resolvedPath = path.resolve(baseDir, filename);
    if (!resolvedPath.startsWith(baseDir + path.sep) || !fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    res.sendFile(resolvedPath);
  });

  // Image upload endpoint (strict MIME + 4MB cap + UUID filename)
  app.post('/api/upload', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`upload:${clientIp}`, 20, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Upload limit reached. Please wait a few minutes.' });
      return;
    }
    const { dataUrl } = req.body as { dataUrl?: unknown };
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Image data is required.' });
      return;
    }
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, and WEBP image uploads are supported.' });
      return;
    }
    const mimeType = match[1];
    const base64Data = match[2];
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 4 MB.' });
      return;
    }
    const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
    const filename = `prop-${crypto.randomUUID()}.${ext}`;
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const baseDir = path.resolve(UPLOADS_DIR);
    const targetPath = path.resolve(baseDir, filename);
    if (!targetPath.startsWith(baseDir + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${filename}` });
  });

  // SEO: robots.txt & dynamic sitemap.xml
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const db = getDatabase();
    const staticRoutes = [
      '/',
      '/properties',
      '/projects',
      '/sell',
      '/services',
      '/about',
      '/contact',
      '/insights',
    ];
    const urls = [
      ...staticRoutes.map(
        (route) => `
  <url>
    <loc>${escapeHtml(`${baseUrl}${route}`)}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
      ),
      ...db.properties.map(
        (prop) => `
  <url>
    <loc>${escapeHtml(`${baseUrl}/properties/${prop.slug}`)}</loc>
    <lastmod>${escapeHtml(prop.updatedAt.split('T')[0] || '2026-12-01')}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`
      ),
    ];

    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}
</urlset>`);
  });

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Public bootstrap payload
  app.get('/api/bootstrap', (_req, res) => {
    const db = getDatabase();
    res.json({
      settings: db.settings,
      properties: db.properties,
      testimonials: db.testimonials,
      teamMembers: db.teamMembers,
      articles: db.articles,
    });
  });

  // Dynamic property search & filtering
  app.get('/api/properties', (req, res) => {
    const db = getDatabase();
    const query = req.query;
    const amenitiesRaw =
      typeof query.amenities === 'string' && query.amenities.trim() !== ''
        ? query.amenities.split(',').map((a) => a.trim()).filter(Boolean)
        : undefined;

    const results = filterProperties(db.properties, {
      q: typeof query.q === 'string' ? query.q : undefined,
      city: typeof query.city === 'string' ? query.city : undefined,
      locality: typeof query.locality === 'string' ? query.locality : undefined,
      listingType: typeof query.listingType === 'string' ? query.listingType : undefined,
      status: typeof query.status === 'string' ? query.status : undefined,
      category: typeof query.category === 'string' ? query.category : undefined,
      minPrice: query.minPrice ? Number(query.minPrice) : undefined,
      maxPrice: query.maxPrice ? Number(query.maxPrice) : undefined,
      bedrooms: query.bedrooms ? Number(query.bedrooms) : undefined,
      bathrooms: query.bathrooms ? Number(query.bathrooms) : undefined,
      minArea: query.minArea ? Number(query.minArea) : undefined,
      maxArea: query.maxArea ? Number(query.maxArea) : undefined,
      furnishing: typeof query.furnishing === 'string' ? query.furnishing : undefined,
      possessionStatus: typeof query.possessionStatus === 'string' ? query.possessionStatus : undefined,
      amenities: amenitiesRaw,
      featured: query.featured === 'true' ? true : undefined,
      isNewListing: query.isNewListing === 'true' ? true : undefined,
      isProject: query.isProject === 'true' ? true : undefined,
      sort: typeof query.sort === 'string' ? query.sort : 'newest',
    });

    res.json({ properties: results, total: results.length });
  });

  // Single property detail + similar properties
  app.get('/api/properties/:slug', (req, res) => {
    const db = getDatabase();
    const property = db.properties.find(
      (p) => p.slug === req.params.slug || p.id === req.params.slug
    );
    if (!property) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    const similar = db.properties
      .filter((p) => p.id !== property.id)
      .sort((a, b) => {
        const aScore = (a.category === property.category ? 2 : 0) + (a.listingType === property.listingType ? 1 : 0);
        const bScore = (b.category === property.category ? 2 : 0) + (b.listingType === property.listingType ? 1 : 0);
        return bScore - aScore;
      })
      .slice(0, 3);

    res.json({ property, similar });
  });

  // Printable property specification brochure download
  app.get('/api/properties/:slug/brochure', (req, res) => {
    const db = getDatabase();
    const property = db.properties.find(
      (p) => p.slug === req.params.slug || p.id === req.params.slug
    );
    if (!property) {
      res.status(404).send('Property not found');
      return;
    }

    const formattedPrice =
      property.listingType === 'Rent'
        ? `$${property.price.toLocaleString('en-US')} / month`
        : `$${property.price.toLocaleString('en-US')}`;

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(property.title)} – Specification Brochure | ${escapeHtml(db.settings.agencyName)}</title>
  <style>
    body { font-family: Georgia, serif; color: #252525; background: #F8F7F4; margin: 0; padding: 40px; line-height: 1.6; }
    .sheet { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2DDD3; padding: 48px; }
    .brand { color: #142B45; font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; font-family: Arial, sans-serif; }
    h1 { color: #142B45; font-size: 32px; margin: 12px 0 6px; }
    .meta { color: #666; font-family: Arial, sans-serif; font-size: 14px; margin-bottom: 24px; }
    .price { color: #C5A46D; font-size: 24px; font-weight: bold; margin-bottom: 24px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; border-top: 1px solid #E2DDD3; border-bottom: 1px solid #E2DDD3; padding: 20px 0; margin: 24px 0; font-family: Arial, sans-serif; font-size: 13px; }
    .label { color: #777; display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; }
    .val { color: #142B45; font-weight: 600; font-size: 15px; }
    h2 { color: #142B45; font-size: 18px; margin-top: 28px; border-bottom: 1px solid #EFECE6; padding-bottom: 6px; }
    ul { font-family: Arial, sans-serif; font-size: 14px; columns: 2; }
    .footer { margin-top: 36px; padding-top: 20px; border-top: 1px solid #E2DDD3; font-family: Arial, sans-serif; font-size: 13px; color: #444; }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="brand">${escapeHtml(db.settings.agencyName)} · Property Dossier${property.isDemo ? ' (Sample Listing)' : ''}</div>
    <h1>${escapeHtml(property.title)}</h1>
    <div class="meta">${escapeHtml(property.address)} · ${escapeHtml(property.category)} · ${escapeHtml(property.status)}</div>
    <div class="price">${escapeHtml(formattedPrice)}</div>
    <div class="grid">
      <div><span class="label">Bedrooms / Bathrooms</span><span class="val">${property.bedrooms} Bed · ${property.bathrooms} Bath</span></div>
      <div><span class="label">Built-Up Area</span><span class="val">${property.builtUpAreaSqFt.toLocaleString('en-US')} Sq Ft</span></div>
      <div><span class="label">Carpet Area</span><span class="val">${property.carpetAreaSqFt.toLocaleString('en-US')} Sq Ft</span></div>
      <div><span class="label">Furnishing</span><span class="val">${escapeHtml(property.furnishing)}</span></div>
      <div><span class="label">Possession</span><span class="val">${escapeHtml(property.possessionStatus)}</span></div>
      <div><span class="label">Parking & Balconies</span><span class="val">${property.parking} Parking · ${property.balconies} Balconies</span></div>
    </div>
    <h2>Architectural Overview</h2>
    <p>${escapeHtml(property.description)}</p>
    ${property.floorPlanSummary ? `<h2>Floor Plan Layout</h2><p>${escapeHtml(property.floorPlanSummary)}</p>` : ''}
    <h2>Amenities & Specifications</h2>
    <ul>${property.amenities.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
    <div class="footer">
      <strong>Private Viewing & Advisory Contact:</strong> ${escapeHtml(property.agentName)} (${escapeHtml(property.agentTitle)}) · ${escapeHtml(db.settings.phoneDisplay)} · ${escapeHtml(db.settings.email)}
    </div>
  </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${property.slug}-brochure.html"`
    );
    res.send(html);
  });

  // Public Lead Capture (Enquiry, Site Visit, Callback, Consultation, Contact, Newsletter)
  app.post('/api/leads', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`lead:${clientIp}`, 12, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many submissions. Please try again in a few minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    // Honeypot spam protection
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Invalid submission detected.' });
      return;
    }

    const requestType = (typeof body.requestType === 'string' ? body.requestType : 'General Contact') as LeadRequestType;
    const isNewsletter = requestType === 'Newsletter';
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : isNewsletter ? 'Newsletter Subscriber' : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const intent = (
      body.intent === 'Buying' ||
      body.intent === 'Renting' ||
      body.intent === 'Selling' ||
      body.intent === 'Advisory'
        ? body.intent
        : 'Buying'
    ) as Lead['intent'];

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isNewsletter) {
      if (fullName.length < 2 || fullName.length > 120) {
        res.status(400).json({ error: 'Please enter your full name.' });
        return;
      }
      if (!isValidPhone(phone)) {
        res.status(400).json({ error: 'Please enter a valid phone number (at least 7 digits).' });
        return;
      }
      if (message.length > 2500) {
        res.status(400).json({ error: 'Message cannot exceed 2,500 characters.' });
        return;
      }
    }

    try {
      const created = await mutateDatabase(async (db) => {
        const lead: Lead = {
          id: `lead-${crypto.randomUUID().slice(0, 8)}`,
          requestType,
          fullName: fullName.slice(0, 120),
          phone: phone.slice(0, 32),
          email: email.slice(0, 160),
          interestedPropertyId:
            typeof body.interestedPropertyId === 'string' ? body.interestedPropertyId.slice(0, 64) : undefined,
          interestedPropertyTitle:
            typeof body.interestedPropertyTitle === 'string'
              ? body.interestedPropertyTitle.slice(0, 160)
              : undefined,
          intent,
          preferredBudget:
            typeof body.preferredBudget === 'string' ? body.preferredBudget.slice(0, 80) : undefined,
          preferredDate:
            typeof body.preferredDate === 'string' ? body.preferredDate.slice(0, 40) : undefined,
          message: message || (isNewsletter ? 'Subscribed to market insights.' : ''),
          status: requestType === 'Site Visit' ? 'visit_scheduled' : 'new',
          emailNotificationStatus: 'logged_local',
          createdAt: new Date().toISOString(),
        };

        const notif = await dispatchLeadNotification(lead, db.settings);
        lead.emailNotificationStatus = notif.channel === 'webhook' ? 'sent_webhook' : 'logged_local';
        db.leads.unshift(lead);
        db.notificationLogs.unshift(notif);
        if (db.notificationLogs.length > 200) db.notificationLogs.length = 200;
        return lead;
      });

      res.status(201).json({
        lead: created,
        message: isNewsletter
          ? 'You have been subscribed to Aurelia Estates market insights.'
          : 'Your request has been received. An advisor will respond within one business day.',
      });
    } catch (err) {
      console.error('Failed to persist lead:', err);
      res.status(500).json({ error: 'Unable to save your enquiry right now. Please try again.' });
    }
  });

  // Public Owner "List Your Property" Submission
  app.post('/api/submissions', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`sub:${clientIp}`, 8, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait before submitting another property.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(400).json({ error: 'Invalid submission detected.' });
      return;
    }

    const ownerName = typeof body.ownerName === 'string' ? body.ownerName.trim() : '';
    const contactNumber = typeof body.contactNumber === 'string' ? body.contactNumber.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const propertyLocation = typeof body.propertyLocation === 'string' ? body.propertyLocation.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const propertyType = (
      typeof body.propertyType === 'string' && VALID_CATEGORIES.has(body.propertyType as PropertyCategory)
        ? body.propertyType
        : 'Residential Properties'
    ) as PropertyCategory;
    const listingType = body.listingType === 'Rent' ? 'Rent' : 'Buy';
    const expectedPrice = Number(body.expectedPrice);
    const propertySizeSqFt = Number(body.propertySizeSqFt);
    const bedrooms = Math.max(0, Number(body.bedrooms) || 0);
    const description = typeof body.description === 'string' ? body.description.trim() : '';

    if (ownerName.length < 2) {
      res.status(400).json({ error: 'Owner name is required.' });
      return;
    }
    if (!isValidPhone(contactNumber)) {
      res.status(400).json({ error: 'A valid contact phone number is required.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    if (propertyLocation.length < 3 || city.length < 2) {
      res.status(400).json({ error: 'Property city and location are required.' });
      return;
    }
    if (!Number.isFinite(expectedPrice) || expectedPrice <= 0) {
      res.status(400).json({ error: 'Please specify a valid expected price.' });
      return;
    }
    if (!Number.isFinite(propertySizeSqFt) || propertySizeSqFt <= 0) {
      res.status(400).json({ error: 'Please specify property size in sq ft.' });
      return;
    }

    try {
      const submission = await mutateDatabase((db) => {
        const record: PropertySubmission = {
          id: `sub-${crypto.randomUUID().slice(0, 8)}`,
          ownerName: ownerName.slice(0, 120),
          contactNumber: contactNumber.slice(0, 32),
          email: email.slice(0, 160),
          propertyLocation: propertyLocation.slice(0, 200),
          city: city.slice(0, 80),
          propertyType,
          listingType,
          expectedPrice,
          propertySizeSqFt,
          bedrooms,
          description: description.slice(0, 3000),
          images: sanitizeImageArray(body.images, GENERATED_IMAGES.courtyardResidence),
          reviewStatus: 'pending',
          createdAt: new Date().toISOString(),
        };
        db.submissions.unshift(record);
        return record;
      });

      res.status(201).json({
        submission,
        message: 'Your property has been submitted for editorial review before publication.',
      });
    } catch (err) {
      console.error('Submission write failed:', err);
      res.status(500).json({ error: 'Unable to record property submission. Please try again.' });
    }
  });

  // Admin Auth Endpoints
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const db = getDatabase();
    const envConfigured = Boolean(envPasscode && envPasscode.length > 0);
    const dbConfigured = Boolean(db.adminCredentialHash);
    res.json({
      configured: envConfigured || dbConfigured,
      envConfigured,
      requiresInitialSetup: !envConfigured && !dbConfigured,
    });
  });

  app.post('/api/admin/setup', async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode && envPasscode.length > 0) {
      res.status(403).json({ error: 'Administrator passcode is managed by environment configuration.' });
      return;
    }
    const { passcode } = req.body as { passcode?: unknown };
    if (typeof passcode !== 'string' || passcode.trim().length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters long.' });
      return;
    }

    const result = await mutateDatabase((db) => {
      if (db.adminCredentialHash) {
        return { alreadyClaimed: true as const };
      }
      db.adminCredentialHash = hashPasscode(passcode.trim());
      return { alreadyClaimed: false as const };
    });

    if (result.alreadyClaimed) {
      res.status(409).json({ error: 'Administrator passcode has already been claimed. Please sign in.' });
      return;
    }

    const token = createAdminToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const { passcode } = req.body as { passcode?: unknown };
    if (typeof passcode !== 'string' || passcode.trim().length === 0) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const db = getDatabase();

    let authorized = false;
    if (envPasscode && envPasscode.length > 0) {
      authorized = verifyEnvPasscode(passcode.trim(), envPasscode);
    } else if (db.adminCredentialHash) {
      authorized = verifyPasscodeHash(passcode.trim(), db.adminCredentialHash);
    } else {
      res.status(400).json({ error: 'Admin passcode not configured yet. Please complete initial setup.' });
      return;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }

    const token = createAdminToken();
    res.json({ token });
  });

  // Protected Admin CMS APIs
  app.get('/api/admin/overview', requireAdminAuth, (_req, res) => {
    const db = getDatabase();
    res.json({
      properties: db.properties,
      leads: db.leads,
      submissions: db.submissions,
      testimonials: db.testimonials,
      teamMembers: db.teamMembers,
      settings: db.settings,
      notificationLogs: db.notificationLogs,
    });
  });

  app.post('/api/admin/properties', requireAdminAuth, async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const city = typeof body.city === 'string' ? body.city.trim() : '';
    const locality = typeof body.locality === 'string' ? body.locality.trim() : '';
    const address = typeof body.address === 'string' ? body.address.trim() : '';
    const price = Number(body.price);
    const builtUpAreaSqFt = Number(body.builtUpAreaSqFt);
    const carpetAreaSqFt = Number(body.carpetAreaSqFt) || builtUpAreaSqFt;

    if (title.length < 3 || !city || !address || !Number.isFinite(price) || price <= 0) {
      res.status(400).json({ error: 'Title, city, address, and valid price are required.' });
      return;
    }

    const category = (
      typeof body.category === 'string' && VALID_CATEGORIES.has(body.category as PropertyCategory)
        ? body.category
        : 'Residential Properties'
    ) as PropertyCategory;

    const listingType = body.listingType === 'Rent' ? 'Rent' : 'Buy';
    const status: PropertyStatus =
      body.status === 'Sold'
        ? 'Sold'
        : body.status === 'For Rent' || listingType === 'Rent'
          ? 'For Rent'
          : 'For Sale';

    const created = await mutateDatabase((db) => {
      const baseSlug = slugify(`${title}-${city}`) || `property-${Date.now()}`;
      const uniqueSlug = db.properties.some((p) => p.slug === baseSlug)
        ? `${baseSlug}-${Date.now().toString().slice(-4)}`
        : baseSlug;
      const now = new Date().toISOString();

      const prop: Property = {
        id: `prop-${crypto.randomUUID().slice(0, 8)}`,
        slug: uniqueSlug,
        title,
        isDemo: Boolean(body.isDemo),
        featured: Boolean(body.featured),
        isNewListing: body.isNewListing !== undefined ? Boolean(body.isNewListing) : true,
        isProject: Boolean(body.isProject),
        listingType,
        status,
        category,
        price,
        currency: 'USD',
        city,
        locality: locality || city,
        address,
        lat: Number(body.lat) || db.settings.officeLat,
        lng: Number(body.lng) || db.settings.officeLng,
        bedrooms: Math.max(0, Number(body.bedrooms) || 0),
        bathrooms: Math.max(0, Number(body.bathrooms) || 0),
        balconies: Math.max(0, Number(body.balconies) || 0),
        parking: Math.max(0, Number(body.parking) || 0),
        builtUpAreaSqFt: Math.max(100, builtUpAreaSqFt || 1500),
        carpetAreaSqFt: Math.max(100, carpetAreaSqFt || 1300),
        floorDetails: typeof body.floorDetails === 'string' && body.floorDetails.trim() ? body.floorDetails.trim() : 'Standard',
        propertyAge: typeof body.propertyAge === 'string' && body.propertyAge.trim() ? body.propertyAge.trim() : 'New Listing',
        furnishing:
          body.furnishing === 'Furnished' || body.furnishing === 'Semi-Furnished'
            ? body.furnishing
            : 'Unfurnished',
        possessionStatus:
          body.possessionStatus === 'Under Construction' ? 'Under Construction' : 'Ready to Move',
        amenities: Array.isArray(body.amenities)
          ? body.amenities.filter((a): a is string => typeof a === 'string')
          : ['Security Surveillance', 'Covered Parking'],
        nearbyPlaces: {
          schools: ['Local Preparatory School (10 min)'],
          hospitals: ['Regional Medical Center (12 min)'],
          markets: ['Neighborhood Retail District (6 min)'],
          transport: ['Primary Transit Hub (8 min)'],
        },
        description:
          typeof body.description === 'string' && body.description.trim()
            ? body.description.trim()
            : `${title} located in ${locality || city}.`,
        images: sanitizeImageArray(body.images, GENERATED_IMAGES.courtyardResidence),
        floorPlanSummary: typeof body.floorPlanSummary === 'string' ? body.floorPlanSummary.trim() : undefined,
        virtualTourUrl: typeof body.virtualTourUrl === 'string' ? body.virtualTourUrl.trim() : undefined,
        agentName: typeof body.agentName === 'string' && body.agentName.trim() ? body.agentName.trim() : db.teamMembers[0]?.name || 'Advisory Team',
        agentTitle: db.teamMembers[0]?.role || 'Property Advisor',
        agentPhone: db.settings.phoneDisplay,
        agentEmail: db.settings.email,
        createdAt: now,
        updatedAt: now,
      };
      db.properties.unshift(prop);
      return prop;
    });

    res.status(201).json({ property: created });
  });

  app.patch('/api/admin/properties/:id', requireAdminAuth, async (req, res) => {
    const id = req.params.id;
    const body = req.body as Record<string, unknown>;
    const updated = await mutateDatabase((db) => {
      const idx = db.properties.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      const existing = db.properties[idx];
      const next: Property = {
        ...existing,
        title: typeof body.title === 'string' && body.title.trim() ? body.title.trim() : existing.title,
        city: typeof body.city === 'string' && body.city.trim() ? body.city.trim() : existing.city,
        locality: typeof body.locality === 'string' && body.locality.trim() ? body.locality.trim() : existing.locality,
        address: typeof body.address === 'string' && body.address.trim() ? body.address.trim() : existing.address,
        price: typeof body.price === 'number' && body.price > 0 ? body.price : existing.price,
        featured: typeof body.featured === 'boolean' ? body.featured : existing.featured,
        isNewListing: typeof body.isNewListing === 'boolean' ? body.isNewListing : existing.isNewListing,
        isProject: typeof body.isProject === 'boolean' ? body.isProject : existing.isProject,
        isDemo: typeof body.isDemo === 'boolean' ? body.isDemo : existing.isDemo,
        status:
          body.status === 'For Sale' || body.status === 'For Rent' || body.status === 'Sold'
            ? body.status
            : existing.status,
        listingType:
          body.listingType === 'Buy' || body.listingType === 'Rent'
            ? body.listingType
            : existing.listingType,
        category:
          typeof body.category === 'string' && VALID_CATEGORIES.has(body.category as PropertyCategory)
            ? (body.category as PropertyCategory)
            : existing.category,
        bedrooms: typeof body.bedrooms === 'number' ? body.bedrooms : existing.bedrooms,
        bathrooms: typeof body.bathrooms === 'number' ? body.bathrooms : existing.bathrooms,
        builtUpAreaSqFt: typeof body.builtUpAreaSqFt === 'number' ? body.builtUpAreaSqFt : existing.builtUpAreaSqFt,
        carpetAreaSqFt: typeof body.carpetAreaSqFt === 'number' ? body.carpetAreaSqFt : existing.carpetAreaSqFt,
        description: typeof body.description === 'string' ? body.description.trim() : existing.description,
        images: Array.isArray(body.images) ? sanitizeImageArray(body.images, existing.images[0]) : existing.images,
        updatedAt: new Date().toISOString(),
      };
      db.properties[idx] = next;
      return next;
    });

    if (!updated) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    res.json({ property: updated });
  });

  app.delete('/api/admin/properties/:id', requireAdminAuth, async (req, res) => {
    const id = req.params.id;
    const removed = await mutateDatabase((db) => {
      const before = db.properties.length;
      db.properties = db.properties.filter((p) => p.id !== id);
      return db.properties.length < before;
    });
    if (!removed) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  app.patch('/api/admin/leads/:id', requireAdminAuth, async (req, res) => {
    const { status } = req.body as { status?: LeadStatus };
    const validStatuses: LeadStatus[] = ['new', 'contacted', 'visit_scheduled', 'qualified', 'closed'];
    if (!status || !validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid lead status.' });
      return;
    }
    const updated = await mutateDatabase((db) => {
      const lead = db.leads.find((l) => l.id === req.params.id);
      if (!lead) return null;
      lead.status = status;
      return lead;
    });
    if (!updated) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json({ lead: updated });
  });

  app.post('/api/admin/submissions/:id/approve', requireAdminAuth, async (req, res) => {
    const result = await mutateDatabase((db) => {
      const sub = db.submissions.find((s) => s.id === req.params.id);
      if (!sub) return null;
      sub.reviewStatus = 'approved';

      const now = new Date().toISOString();
      const baseSlug = slugify(`${sub.propertyType}-${sub.city}-${sub.id}`);
      const newProperty: Property = {
        id: `prop-${crypto.randomUUID().slice(0, 8)}`,
        slug: baseSlug,
        title: `${sub.propertyLocation} (${sub.propertyType})`,
        isDemo: false,
        featured: false,
        isNewListing: true,
        isProject: false,
        listingType: sub.listingType,
        status: sub.listingType === 'Rent' ? 'For Rent' : 'For Sale',
        category: sub.propertyType,
        price: sub.expectedPrice,
        currency: 'USD',
        city: sub.city,
        locality: sub.propertyLocation,
        address: `${sub.propertyLocation}, ${sub.city}`,
        lat: db.settings.officeLat,
        lng: db.settings.officeLng,
        bedrooms: sub.bedrooms,
        bathrooms: Math.max(1, sub.bedrooms),
        balconies: 1,
        parking: 1,
        builtUpAreaSqFt: sub.propertySizeSqFt,
        carpetAreaSqFt: Math.round(sub.propertySizeSqFt * 0.88),
        floorDetails: 'Owner Submitted Specification',
        propertyAge: 'Verified Owner Listing',
        furnishing: 'Semi-Furnished',
        possessionStatus: 'Ready to Move',
        amenities: ['Security Surveillance', 'Covered Parking'],
        nearbyPlaces: {
          schools: ['Contact advisor for neighborhood profile'],
          hospitals: ['Contact advisor for neighborhood profile'],
          markets: ['Contact advisor for neighborhood profile'],
          transport: ['Contact advisor for neighborhood profile'],
        },
        description: sub.description || `Owner-listed ${sub.propertyType} in ${sub.propertyLocation}, ${sub.city}.`,
        images: sub.images.length > 0 ? sub.images : [GENERATED_IMAGES.courtyardResidence],
        agentName: db.teamMembers[0]?.name || 'Advisory Team',
        agentTitle: db.teamMembers[0]?.role || 'Principal Broker',
        agentPhone: db.settings.phoneDisplay,
        agentEmail: db.settings.email,
        createdAt: now,
        updatedAt: now,
      };
      db.properties.unshift(newProperty);
      return { submission: sub, property: newProperty };
    });

    if (!result) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    res.json(result);
  });

  app.patch('/api/admin/submissions/:id', requireAdminAuth, async (req, res) => {
    const { reviewStatus } = req.body as { reviewStatus?: 'pending' | 'approved' | 'rejected' };
    if (reviewStatus !== 'pending' && reviewStatus !== 'approved' && reviewStatus !== 'rejected') {
      res.status(400).json({ error: 'Invalid review status.' });
      return;
    }
    const updated = await mutateDatabase((db) => {
      const sub = db.submissions.find((s) => s.id === req.params.id);
      if (!sub) return null;
      sub.reviewStatus = reviewStatus;
      return sub;
    });
    if (!updated) {
      res.status(404).json({ error: 'Submission not found.' });
      return;
    }
    res.json({ submission: updated });
  });

  app.post('/api/admin/testimonials', requireAdminAuth, async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const clientName = typeof body.clientName === 'string' ? body.clientName.trim() : '';
    const quote = typeof body.quote === 'string' ? body.quote.trim() : '';
    if (!clientName || !quote) {
      res.status(400).json({ error: 'Client name and quote are required.' });
      return;
    }
    const testimonial = await mutateDatabase((db) => {
      const entry = {
        id: `test-${crypto.randomUUID().slice(0, 8)}`,
        clientName,
        roleOrLocation: typeof body.roleOrLocation === 'string' ? body.roleOrLocation.trim() : 'Client',
        transactionType: typeof body.transactionType === 'string' ? body.transactionType.trim() : 'Property Advisory',
        quote,
        isDemo: false,
        createdAt: new Date().toISOString(),
      };
      db.testimonials.unshift(entry);
      return entry;
    });
    res.status(201).json({ testimonial });
  });

  app.delete('/api/admin/testimonials/:id', requireAdminAuth, async (req, res) => {
    await mutateDatabase((db) => {
      db.testimonials = db.testimonials.filter((t) => t.id !== req.params.id);
    });
    res.json({ deleted: true });
  });

  app.post('/api/admin/team', requireAdminAuth, async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const role = typeof body.role === 'string' ? body.role.trim() : '';
    if (!name || !role) {
      res.status(400).json({ error: 'Team member name and role are required.' });
      return;
    }
    const member = await mutateDatabase((db) => {
      const initials = name
        .split(/\s+/)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 2);
      const entry = {
        id: `team-${crypto.randomUUID().slice(0, 8)}`,
        name,
        role,
        specialty: typeof body.specialty === 'string' ? body.specialty.trim() : 'Luxury & Commercial Advisory',
        bio: typeof body.bio === 'string' ? body.bio.trim() : '',
        email: typeof body.email === 'string' ? body.email.trim() : db.settings.email,
        phone: typeof body.phone === 'string' ? body.phone.trim() : db.settings.phoneDisplay,
        initials: initials || 'AE',
        isDemo: false,
      };
      db.teamMembers.push(entry);
      return entry;
    });
    res.status(201).json({ member });
  });

  app.delete('/api/admin/team/:id', requireAdminAuth, async (req, res) => {
    await mutateDatabase((db) => {
      db.teamMembers = db.teamMembers.filter((m) => m.id !== req.params.id);
    });
    res.json({ deleted: true });
  });

  app.patch('/api/admin/settings', requireAdminAuth, async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const updated = await mutateDatabase((db) => {
      db.settings = {
        ...db.settings,
        agencyName: typeof body.agencyName === 'string' && body.agencyName.trim() ? body.agencyName.trim() : db.settings.agencyName,
        tagline: typeof body.tagline === 'string' ? body.tagline.trim() : db.settings.tagline,
        heroHeadline: typeof body.heroHeadline === 'string' && body.heroHeadline.trim() ? body.heroHeadline.trim() : db.settings.heroHeadline,
        heroSubheadline: typeof body.heroSubheadline === 'string' ? body.heroSubheadline.trim() : db.settings.heroSubheadline,
        officeAddress: typeof body.officeAddress === 'string' ? body.officeAddress.trim() : db.settings.officeAddress,
        city: typeof body.city === 'string' ? body.city.trim() : db.settings.city,
        phoneDisplay: typeof body.phoneDisplay === 'string' ? body.phoneDisplay.trim() : db.settings.phoneDisplay,
        phoneHref: typeof body.phoneHref === 'string' ? body.phoneHref.trim() : db.settings.phoneHref,
        whatsappNumber: typeof body.whatsappNumber === 'string' ? body.whatsappNumber.trim() : db.settings.whatsappNumber,
        email: typeof body.email === 'string' ? body.email.trim() : db.settings.email,
        businessHours: typeof body.businessHours === 'string' ? body.businessHours.trim() : db.settings.businessHours,
        aboutOverview: typeof body.aboutOverview === 'string' ? body.aboutOverview.trim() : db.settings.aboutOverview,
        mission: typeof body.mission === 'string' ? body.mission.trim() : db.settings.mission,
        vision: typeof body.vision === 'string' ? body.vision.trim() : db.settings.vision,
        gaMeasurementId: typeof body.gaMeasurementId === 'string' ? body.gaMeasurementId.trim() : db.settings.gaMeasurementId,
        demoNotice: typeof body.demoNotice === 'string' ? body.demoNotice.trim() : db.settings.demoNotice,
        officeLat: typeof body.officeLat === 'number' ? body.officeLat : db.settings.officeLat,
        officeLng: typeof body.officeLng === 'number' ? body.officeLng : db.settings.officeLng,
        customStats: Array.isArray(body.customStats) ? body.customStats : db.settings.customStats,
      };
      return db.settings;
    });
    res.json({ settings: updated });
  });

  // Frontend middleware / static production dist
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aurelia Estates server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
