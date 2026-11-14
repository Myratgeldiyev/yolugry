import { SITE_URL } from '@/shared/config/env';
import QRCode from 'qrcode';

// QR code of the site address for the footer. Built once at build time, so
// the generator never reaches the browser.
export const dynamic = 'force-static';

export async function GET() {
  const svg = await QRCode.toString(SITE_URL, { type: 'svg', margin: 1 });
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
