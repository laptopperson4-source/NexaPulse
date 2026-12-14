import { env as privateEnv } from '$env/dynamic/private';

export type NewsletterRuntime = {
  env?: Record<string, string | undefined>;
};

export function newsletterConfig(platform?: NewsletterRuntime) {
  const runtime = platform?.env ?? {};
  const read = (key: string) => runtime[key] ?? privateEnv[key] ?? '';
  return {
    supabaseUrl: read('SUPABASE_URL').replace(/\/$/, ''),
    supabaseServiceKey: read('SUPABASE_SERVICE_ROLE_KEY'),
    resendApiKey: read('RESEND_API_KEY'),
    resendFromEmail: read('RESEND_FROM_EMAIL'),
    resendSegmentId: read('RESEND_SEGMENT_ID'),
    siteUrl: read('SITE_URL').replace(/\/$/, '')
  };
}

export function supabaseHeaders(serviceKey: string, extra: HeadersInit = {}) {
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
    ...Object.fromEntries(new Headers(extra).entries())
  };
}

export async function sha256(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function createToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export async function sendResendEmail(
  apiKey: string,
  from: string,
  to: string,
  subject: string,
  html: string,
  idempotencyKey?: string
) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {})
    },
    body: JSON.stringify({ from, to: [to], subject, html })
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend email request failed (${response.status}): ${detail.slice(0, 300)}`);
  }
  return response.json();
}

export function emailShell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;padding:40px 16px;background:#f3f1ef;font-family:Arial,sans-serif;color:#252326"><div style="max-width:560px;margin:0 auto;padding:38px;background:#fff;border:1px solid #e4dfdc"><p style="margin:0 0 22px;color:#741d31;font-size:12px;letter-spacing:3px;font-weight:bold">NEXAPULSE</p><h1 style="font-size:28px;font-weight:500;line-height:1.2;margin:0 0 18px">${title}</h1>${body}<p style="margin:32px 0 0;color:#777176;font-size:12px;line-height:1.6">NexaPulse · Independent digital software company</p></div></body></html>`;
}

export async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
