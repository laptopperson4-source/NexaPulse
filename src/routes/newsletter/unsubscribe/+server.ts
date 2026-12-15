import { type RequestHandler } from '@sveltejs/kit';
import { newsletterConfig, sha256, supabaseHeaders, type NewsletterRuntime } from '$lib/server/newsletter';

function html(title: string, message: string, action = '') {
  return new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | NexaPulse</title><body style="margin:0;padding:40px 18px;background:#f3f1ef;color:#252326;font-family:Arial,sans-serif"><main style="max-width:560px;margin:8vh auto;padding:42px;background:#fff;border:1px solid #e4dfdc"><p style="color:#741d31;font-size:12px;letter-spacing:3px;font-weight:bold">NEXAPULSE</p><h1 style="font-size:30px;font-weight:500">${title}</h1><p style="color:#625b60;line-height:1.7">${message}</p>${action}<p><a href="/" style="display:inline-block;margin-top:20px;color:#741d31">Return to NexaPulse</a></p></main></body></html>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }
  );
}

export const GET: RequestHandler = async ({ url }) => {
  const token = url.searchParams.get('token') ?? '';
  if (!token || token.length > 200) return html('Unsubscribe', 'This unsubscribe link is invalid or incomplete.', '<p>Request a new link by contacting info@nexapulse.pro.</p>');
  const safeToken = token.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const action = `<form method="post" style="margin-top:28px"><input type="hidden" name="token" value="${safeToken}"><button type="submit" style="border:0;padding:14px 22px;background:#741d31;color:#fff;font-size:14px;cursor:pointer">Confirm unsubscribe</button></form>`;
  return html('Manage your subscription', 'If you no longer want NexaPulse email updates, confirm below. Opening this page alone will not unsubscribe you.', action);
};

export const POST: RequestHandler = async ({ request, platform }) => {
  const form = await request.formData();
  const token = String(form.get('token') ?? '');
  if (!token || token.length > 200) return html('Invalid link', 'This unsubscribe link is invalid.');
  const config = newsletterConfig(platform as NewsletterRuntime | undefined);
  if (!config.supabaseUrl || !config.supabaseServiceKey) return html('Temporarily unavailable', 'Unsubscribe is not configured yet. Please try again later.');
  const tokenHash = await sha256(token);
  const endpoint = `${config.supabaseUrl}/rest/v1/newsletter_subscribers?unsubscribe_token_hash=eq.${tokenHash}&status=eq.confirmed&select=email`;
  const response = await fetch(endpoint, {
    method: 'PATCH',
    headers: { ...supabaseHeaders(config.supabaseServiceKey), Prefer: 'return=representation' },
    // Keep the token hash: the column is NOT NULL, and status=confirmed prevents reuse.
    body: JSON.stringify({ status: 'unsubscribed', unsubscribed_at: new Date().toISOString() })
  });
  if (!response.ok) return html('Unsubscribe unavailable', 'We could not update your subscription. Please try again later.');
  const rows = await response.json() as Array<{ email: string }>;
  if (!rows[0]) return html('No action needed', 'This link has already been used, or the address is no longer subscribed.');

  if (config.resendApiKey) {
    try {
      await fetch(`https://api.resend.com/contacts/${encodeURIComponent(rows[0].email)}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${config.resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ unsubscribed: true })
      });
    } catch {
      // Supabase is the subscription source of truth; campaign audience sync can be retried separately.
    }
  }
  return html('You are unsubscribed', 'Your NexaPulse newsletter subscription has been turned off.');
};
