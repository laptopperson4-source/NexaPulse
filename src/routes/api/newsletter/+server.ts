import { json, type RequestHandler } from '@sveltejs/kit';
import {
  createToken,
  emailShell,
  hmac,
  newsletterConfig,
  sendResendEmail,
  sha256,
  supabaseHeaders,
  type NewsletterRuntime
} from '$lib/server/newsletter';

export const POST: RequestHandler = async ({ request, platform }) => {
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).origin !== new URL(request.url).origin) {
    return json({ message: 'Request not allowed.' }, { status: 403 });
  }

  let payload: { email?: string; website?: string };
  try {
    payload = await request.json();
  } catch {
    return json({ message: 'Enter a valid email address.' }, { status: 400 });
  }

  // Honeypot field: silently accept automated submissions without processing them.
  if (payload.website) return json({ message: 'Check your inbox for a confirmation link.' });

  const email = String(payload.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ message: 'Enter a valid email address.' }, { status: 400 });
  }

  const config = newsletterConfig(platform as NewsletterRuntime | undefined);
  if (!config.supabaseUrl || !config.supabaseServiceKey || !config.resendApiKey || !config.resendFromEmail) {
    return json({ message: 'Newsletter signup is not configured yet.' }, { status: 503 });
  }

  const headers = supabaseHeaders(config.supabaseServiceKey);
  const ip = request.headers.get('CF-Connecting-IP') ?? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const ipHash = await hmac(ip, config.supabaseServiceKey);
  const now = new Date();
  const hourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
  const attemptsUrl = `${config.supabaseUrl}/rest/v1/newsletter_signup_attempts`;

  const rateResponse = await fetch(
    `${attemptsUrl}?ip_hash=eq.${ipHash}&attempted_at=gte.${encodeURIComponent(hourAgo)}&select=id`,
    { headers }
  );
  if (!rateResponse.ok) return json({ message: 'Signup is temporarily unavailable. Try again later.' }, { status: 503 });
  const attempts = await rateResponse.json() as unknown[];
  if (attempts.length >= 5) {
    return json({ message: 'Too many attempts. Please try again in an hour.' }, { status: 429 });
  }

  await fetch(`${attemptsUrl}?attempted_at=lt.${encodeURIComponent(new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString())}`, {
    method: 'DELETE',
    headers
  });
  const attemptInsert = await fetch(attemptsUrl, {
    method: 'POST',
    headers: { ...headers, Prefer: 'return=minimal' },
    body: JSON.stringify({ ip_hash: ipHash })
  });
  if (!attemptInsert.ok) return json({ message: 'Signup is temporarily unavailable. Try again later.' }, { status: 503 });

  const subscribersUrl = `${config.supabaseUrl}/rest/v1/newsletter_subscribers`;
  const lookup = await fetch(
    `${subscribersUrl}?email=eq.${encodeURIComponent(email)}&select=id,status,last_confirmation_sent_at`,
    { headers }
  );
  if (!lookup.ok) return json({ message: 'Signup is temporarily unavailable. Try again later.' }, { status: 503 });
  const existing = (await lookup.json()) as Array<{ id: string; status: string; last_confirmation_sent_at: string | null }>;

  if (existing[0]?.status === 'confirmed') {
    return json({ message: 'If this address is eligible, a confirmation email will be sent.' });
  }

  if (existing[0]?.status === 'pending' && existing[0].last_confirmation_sent_at) {
    const lastSent = new Date(existing[0].last_confirmation_sent_at).getTime();
    if (Number.isFinite(lastSent) && now.getTime() - lastSent < 5 * 60 * 1000) {
      return json({ message: 'If this address is eligible, a confirmation email will be sent.' });
    }
  }

  const confirmationToken = createToken();
  const confirmationHash = await sha256(confirmationToken);
  const unsubscribeHash = await sha256(createToken());
  const subscriber = {
    email,
    status: 'pending',
    confirmation_token_hash: confirmationHash,
    unsubscribe_token_hash: unsubscribeHash,
    last_confirmation_sent_at: now.toISOString(),
    unsubscribed_at: null,
    confirmed_at: null,
    source: 'homepage'
  };

  const write = existing[0]
    ? await fetch(`${subscribersUrl}?id=eq.${existing[0].id}`, {
        method: 'PATCH',
        headers: { ...headers, Prefer: 'return=minimal' },
        body: JSON.stringify(subscriber)
      })
    : await fetch(subscribersUrl, {
        method: 'POST',
        headers: { ...headers, Prefer: 'return=minimal' },
        body: JSON.stringify(subscriber)
      });

  if (!write.ok) return json({ message: 'Signup is temporarily unavailable. Try again later.' }, { status: 503 });

  const siteUrl = config.siteUrl || new URL(request.url).origin;
  const confirmationUrl = `${siteUrl}/newsletter/confirm?token=${encodeURIComponent(confirmationToken)}`;
  const html = emailShell(
    'Confirm your newsletter signup',
    `<p style="font-size:15px;line-height:1.7;color:#5f585d">Confirm your email address to receive occasional NexaPulse updates about our products, projects and activities.</p><p style="margin:28px 0"><a href="${confirmationUrl}" style="display:inline-block;padding:14px 22px;background:#741d31;color:#fff;text-decoration:none;font-size:14px">Confirm subscription</a></p><p style="font-size:12px;line-height:1.6;color:#777176">If you did not request these updates, you can ignore this email.</p>`
  );

  try {
    await sendResendEmail(
      config.resendApiKey,
      config.resendFromEmail,
      email,
      'Confirm your NexaPulse newsletter signup',
      html,
      `newsletter-confirm-${confirmationHash}`
    );
  } catch {
    return json({ message: 'We saved your request but could not send the confirmation email. Please try again shortly.' }, { status: 502 });
  }

  return json({ message: 'Check your inbox for a confirmation link.' });
};
