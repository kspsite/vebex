import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const OWNER_EMAIL = process.env.OWNER_EMAIL || 'kassapdoner2027@gmail.com';

// Server-side allowlist — never trust client-supplied product_id
const GUMROAD_PRODUCT_IDS = {
  'website-builder': 'P1h6kbNUXpQUCpR527r41Q==',
  'qr-generator': 'EywEHTpvboJUEKTZi6ou1A==',
} as const;

type LicenseServiceType = keyof typeof GUMROAD_PRODUCT_IDS;

interface GumroadVerifyResponse {
  success?: boolean;
  uses?: number;
  message?: string;
  purchase?: {
    email?: string;
    full_name?: string;
    product_name?: string;
    refunded?: boolean;
    chargebacked?: boolean;
    disputed?: boolean;
  };
}

function escapeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function sendOwnerEmailIfConfigured(params: {
  orderCode: string;
  serviceTitle: string;
  licenseKey: string;
  summary: string;
  details: Record<string, string>;
  purchaseEmail?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;

  const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
  const lines = [
    `Yeni təsdiqlənmiş sifariş (${params.orderCode})`,
    `Xidmət: ${params.serviceTitle}`,
    `Xülasə: ${params.summary}`,
    `Gumroad License Key: ${params.licenseKey}`,
    params.purchaseEmail ? `Gumroad alıcı e-poçtu: ${params.purchaseEmail}` : '',
    '',
    'Sifariş detalları:',
    ...Object.entries(params.details)
      .slice(0, 20)
      .map(([k, v]) => `- ${escapeText(k, 80)}: ${escapeText(v, 400)}`),
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [OWNER_EMAIL],
        subject: `vebex · Ödəniş təsdiqləndi (${params.orderCode})`,
        text: lines,
      }),
    });
    return res.ok;
  } catch (err) {
    console.error('Owner email send error:', err);
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.post('/api/gumroad/verify', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown>;
      const serviceType = body?.serviceType;
      const licenseKey = escapeText(body?.licenseKey, 256);

      if (
        serviceType !== 'website-builder' &&
        serviceType !== 'qr-generator'
      ) {
        res.status(400).json({
          verified: false,
          message: 'Ödəniş təsdiqlənmədi! Kod yanlışdır və ya artıq istifadə edilib.',
        });
        return;
      }

      if (!licenseKey || licenseKey.length < 4) {
        res.status(400).json({
          verified: false,
          message: 'Ödəniş təsdiqlənmədi! Kod yanlışdır və ya artıq istifadə edilib.',
        });
        return;
      }

      const productId = GUMROAD_PRODUCT_IDS[serviceType as LicenseServiceType];
      const formBody = new URLSearchParams({
        product_id: productId,
        license_key: licenseKey,
        increment_uses_count: 'true',
      });

      const gumroadRes = await fetch('https://api.gumroad.com/v2/licenses/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
      });

      const data = (await gumroadRes.json().catch(() => ({}))) as GumroadVerifyResponse;
      const uses = typeof data.uses === 'number' ? data.uses : 0;
      const isInvalidPurchase =
        Boolean(data.purchase?.refunded) ||
        Boolean(data.purchase?.chargebacked) ||
        Boolean(data.purchase?.disputed);

      if (data.success === true && uses <= 1 && !isInvalidPurchase) {
        const orderCode = escapeText(body?.orderCode, 40) || '#VEBEX-0000VBX';
        const serviceTitle =
          serviceType === 'qr-generator' ? 'QR kod yaradıcı' : 'Sayt yaradıcı';
        const summary = escapeText(body?.summary, 300);
        const rawDetails =
          body?.details && typeof body.details === 'object' && !Array.isArray(body.details)
            ? (body.details as Record<string, unknown>)
            : {};
        const details: Record<string, string> = {};
        for (const [k, v] of Object.entries(rawDetails).slice(0, 20)) {
          details[escapeText(k, 80)] = escapeText(v, 400);
        }

        const emailSent = await sendOwnerEmailIfConfigured({
          orderCode,
          serviceTitle,
          licenseKey,
          summary,
          details,
          purchaseEmail: escapeText(data.purchase?.email, 200),
        });

        res.status(200).json({
          verified: true,
          uses,
          emailSent,
          ownerEmail: OWNER_EMAIL,
          message: 'Ödəniş uğurla təsdiqləndi!',
        });
        return;
      }

      res.status(200).json({
        verified: false,
        uses,
        emailSent: false,
        message: 'Ödəniş təsdiqlənmədi! Kod yanlışdır və ya artıq istifadə edilib.',
      });
    } catch (err) {
      console.error('Gumroad verify error:', err);
      res.status(502).json({
        verified: false,
        emailSent: false,
        message: 'Ödəniş təsdiqlənmədi! Kod yanlışdır və ya artıq istifadə edilib.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`vebex server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
