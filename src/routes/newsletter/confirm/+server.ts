import { type RequestHandler } from '@sveltejs/kit';
import {
  createToken,
  emailShell,
  newsletterConfig,
  sendResendEmail,
  sha256,
  supabaseHeaders,
  type NewsletterRuntime
} from '$lib/server/newsletter';

function page(title: string, message: string, success = true) {
  const color = success ? '#315d45' : '#741d31';
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | NexaPulse</title><body style="margin:0;padding:40px 18px;background:#f3f1ef;color:#252326;font-family:Arial,sans-serif"><main style="max-width:560px;margin:8vh auto;padding:42px;background:#fff;border:1px solid #e4dfdc"><p style="color:#741d31;font-size:12px;letter-spacing:3px;font-weight:bold">NEXAPULSE</p><h1 style="font-size:30px;font-weight:500">${title}</h1><p style="color:#625b60;line-height:1.7">${message}</p><a href="/" style="display:inline-block;margin-top:20px;padding:13px 20px;background:${color};color:white;text-decoration:none">Return to NexaPulse</a></main></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  );
}

export const GET: RequestHandler = async ({ url, request, platform }) => {
  const token = url.searchParams.get('token') ?? '';
  if (!token || token.length > 200) return page('Invalid link', 'This confirmation link is invalid or incomplete.', false);

  const config = newsletterConfig(platform as NewsletterRuntime | undefined);
  if (!config.supabaseUrl || !config.supabaseServiceKey) {
    return page('Temporarily unavailable', 'Newsletter confirmation is not configured yet. Please try again later.', false);
  }

  const tokenHash = await sha256(token);
  const endpoint = `${config.supabaseUrl}/rest/v1/newsletter_subscribers?confirmation_token_hash=eq.${tokenHash}&status=eq.pending&select=id,email`;
  const headers = supabaseHeaders(config.supabaseServiceKey);
  const unsubscribeToken = createToken();
  const unsubscribeHash = await sha256(unsubscribeToken);
  const update = await fetch(endpoint, {
    method: 'PATCH',
    headers: { ...headers, Prefer: 'return=representation' },
    body: JSON.stringify({
      status: 'confirmed',
      confirmation_token_hash: null,
      unsubscribe_token_hash: unsubscribeHash,
      confirmed_at: new Date().toISOString()
    })
  });

  if (!update.ok) return page('Confirmation unavailable', 'We could not confirm your subscription. Please try again later.', false);
  const rows = await update.json() as Array<{ id: string; email: string }>;
  if (!rows[0]) return page('Link already used or expired', 'This link may already have been used. If you are already subscribed, no further action is needed.', false);

  const siteUrl = config.siteUrl || new URL(request.url).origin;
  const unsubscribeUrl = `${siteUrl}/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

  if (config.resendApiKey && config.resendFromEmail) {
    if (config.resendSegmentId) {
      await fetch('https://api.resend.com/contacts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${config.resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: rows[0].email, unsubscribed: false, segments: [{ id: config.resendSegmentId }] })
      });
    }

    try {
      const html = emailShell(
        'You are on the list',
        `<p style="font-size:15px;line-height:1.7;color:#5f585d">Your subscription is confirmed. We will send occasional updates about NexaPulse products, projects and activities.</p><p style="font-size:13px;line-height:1.7;color:#777176">You can <a href="${unsubscribeUrl}" style="color:#741d31">unsubscribe at any time</a>.</p>`
      );
      await sendResendEmail(
        config.resendApiKey,
        config.resendFromEmail,
        rows[0].email,
        'You are subscribed to NexaPulse updates',
        html,
        `newsletter-welcome-${rows[0].id}`
      );
    } catch {
      // The subscription is confirmed even if the optional welcome email fails.
    }
  }

  return page('Subscription confirmed', 'Your email is confirmed. You will receive occasional NexaPulse updates.');
};
