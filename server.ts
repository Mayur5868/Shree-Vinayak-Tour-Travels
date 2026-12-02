import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Security headers (iframe-compatible)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple in-memory sliding-window rate limiter for API routes
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
    }
    bucket.count += 1;
    return next();
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'Shree Vinayak Tour and Travels' });
});

app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/$/, '')
    : `${req.protocol}://${req.get('host')}`;
  res.type('text/plain');
  res.send(
    `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/$/, '')
    : `${req.protocol}://${req.get('host')}`;

  const routes = [
    '/',
    '/about',
    '/domestic-tours',
    '/international-tours',
    '/packages',
    '/upcoming-tours',
    '/group-tours',
    '/custom-tour',
    '/book',
    '/enquiry',
    '/reviews',
    '/gallery',
    '/blog',
    '/travel-guide',
    '/faqs',
    '/contact',
    '/privacy-policy',
    '/terms-and-conditions',
    '/cancellation-policy',
    '/payment-policy',
    '/destinations/kashmir',
    '/destinations/rajasthan',
    '/destinations/kerala',
    '/destinations/ladakh',
    '/destinations/gujarat',
    '/destinations/himachal-pradesh',
    '/destinations/goa',
    '/destinations/dubai',
    '/destinations/bali',
    '/destinations/thailand',
    '/destinations/singapore',
    '/destinations/europe'
  ];

  const today = new Date().toISOString().split('T')[0];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${escapeHtml(baseUrl + route)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route === '/' ? 'daily' : 'weekly'}</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.type('application/xml');
  res.send(xml);
});

app.post('/api/notify', rateLimit(20, 60_000), async (req, res) => {
  const { type, recipientEmail, subject, summaryLines } = req.body || {};

  if (
    typeof type !== 'string' ||
    typeof subject !== 'string' ||
    !Array.isArray(summaryLines)
  ) {
    return res.status(400).json({ error: 'Invalid notification payload.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const validRecipient =
    typeof recipientEmail === 'string' && emailRegex.test(recipientEmail)
      ? recipientEmail
      : null;

  const cleanSubject = subject.slice(0, 180).replace(/[\r\n]+/g, ' ');
  const cleanLines = summaryLines
    .slice(0, 20)
    .map((line: unknown) => String(line).slice(0, 400));

  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const smtpPort = Number(process.env.SMTP_PORT || '587');
  const smtpFrom =
    process.env.SMTP_FROM || 'Shree Vinayak Tour and Travels <Vinayaktour.75@gmail.com>';
  const adminEmail = process.env.ADMIN_NOTIFY_EMAIL || 'Vinayaktour.75@gmail.com';

  if (!smtpHost || !smtpUser || !smtpPass) {
    return res.json({
      sent: false,
      mode: 'logged',
      message: 'Notification recorded. Configure SMTP environment variables to dispatch live emails.'
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; color: #1e293b; max-width: 600px; margin: 0 auto;">
        <div style="background: #0b1f3a; color: #ffffff; padding: 20px 24px;">
          <h2 style="margin: 0; font-size: 20px;">Shree Vinayak Tour and Travels</h2>
        </div>
        <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none;">
          <h3 style="margin-top: 0; color: #0b1f3a;">${escapeHtml(cleanSubject)}</h3>
          <ul style="padding-left: 18px; line-height: 1.7;">
            ${cleanLines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}
          </ul>
          <p style="margin-top: 24px; font-size: 13px; color: #64748b;">
            Helpline: +91 9099455155 | Email: Vinayaktour.75@gmail.com
          </p>
        </div>
      </div>
    `;

    const targets = validRecipient ? [validRecipient, adminEmail] : [adminEmail];
    await transporter.sendMail({
      from: smtpFrom,
      to: Array.from(new Set(targets)).join(', '),
      subject: cleanSubject,
      html: htmlBody,
      text: `${cleanSubject}\n\n${cleanLines.join('\n')}\n\nShree Vinayak Tour and Travels | +91 9099455155`,
    });

    return res.json({ sent: true, mode: 'smtp' });
  } catch (err) {
    console.error('SMTP delivery error:', err);
    return res.status(502).json({
      sent: false,
      mode: 'smtp_error',
      message: 'Could not dispatch email right now. Record was saved securely.',
    });
  }
});

app.post('/api/validate-receipt', rateLimit(15, 60_000), (req, res) => {
  const { fileName, fileSize, mimeType } = req.body || {};
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  if (
    typeof fileName !== 'string' ||
    typeof fileSize !== 'number' ||
    typeof mimeType !== 'string'
  ) {
    return res.status(400).json({ valid: false, error: 'Invalid file metadata.' });
  }
  if (!allowedMimes.includes(mimeType)) {
    return res.status(400).json({ valid: false, error: 'Only JPG, PNG, WebP, or PDF receipts are accepted.' });
  }
  if (fileSize <= 0 || fileSize > 5 * 1024 * 1024) {
    return res.status(400).json({ valid: false, error: 'Receipt file must be under 5 MB.' });
  }
  const baseName = path.basename(fileName);
  const safeName = baseName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '').slice(0, 120) || 'receipt';
  return res.json({ valid: true, safeName });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shree Vinayak Tour and Travels server listening on port ${PORT}`);
  });
}

startServer();
