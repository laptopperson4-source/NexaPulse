# NexaPulse newsletter setup

The homepage newsletter form uses the dedicated Supabase project **NexaPulse Newsletter** and Resend for confirmation and email delivery.

## 1. Supabase

Project URL:

`https://oyqwntyhjtejfmakbkqz.supabase.co`

The database migration has already created:

- `newsletter_subscribers` — pending, confirmed and unsubscribed email addresses.
- `newsletter_signup_attempts` — short-lived signup rate-limit records.

Both tables have Row Level Security enabled. Public and authenticated roles have no table privileges; the server accesses them with a Supabase secret/service-role key.

In the Supabase dashboard, open **Project Settings → API Keys** and copy the server-side secret key (or legacy `service_role` key). Do not use the publishable/anon key for this variable and never put this key in frontend code or commit it to Git.

## 2. Resend

1. Create or sign in to the NexaPulse Resend account.
2. Add and verify the sending domain `nexapulse.pro` in Resend. Publish the DNS records Resend provides.
3. Create a sending API key.
4. Choose a sender address on the verified domain, for example `NexaPulse <updates@nexapulse.pro>`.

To manage confirmed subscribers and send newsletter campaigns from Resend, create a Segment named **NexaPulse Newsletter** and copy its segment ID. The application adds confirmed subscribers to this segment when `RESEND_SEGMENT_ID` is configured. Without it, subscriber records are still stored in Supabase and confirmation emails still work, but contacts will not be added to a Resend campaign segment.

## 3. Cloudflare Pages environment variables

In the Cloudflare dashboard, open the NexaPulse Pages project and go to **Settings → Variables and Secrets**. Add these values for the Production environment:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | `https://oyqwntyhjtejfmakbkqz.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase server-side secret/service-role key |
| `RESEND_API_KEY` | Resend sending API key |
| `RESEND_FROM_EMAIL` | `NexaPulse <updates@nexapulse.pro>` after domain verification |
| `SITE_URL` | `https://nexapulse.pro` |
| `RESEND_SEGMENT_ID` | Optional: the Resend segment ID from step 2 |

Mark the API keys as encrypted secrets. Do not add them to the repository, client-side variables, or this file. Add the same values to Preview only if you want newsletter signup enabled on preview deployments.

## 4. How the flow works

1. A visitor submits an email address on the homepage.
2. The server validates it, applies a per-IP signup limit, and stores a pending subscriber.
3. Resend sends a double-opt-in confirmation email.
4. The confirmation link marks the subscriber as confirmed. If configured, the address is also added to the Resend segment.
5. The confirmation page sends a welcome message containing an unsubscribe link.
6. Unsubscribe requires a deliberate confirmation click and updates the Supabase record and Resend contact.

The service-role key and Resend API key are only read by server routes. They are never sent to the browser.

## 5. Deployment check

After setting the Cloudflare variables, trigger a new Pages deployment. Then test with an address you control:

- Submit the homepage form.
- Confirm that the confirmation email arrives.
- Open its confirmation link.
- Check the subscriber status in Supabase.
- If a Resend segment ID is configured, confirm that the contact appears in that segment.
- Test the unsubscribe link and verify that the database status changes to `unsubscribed`.

The newsletter will not send live confirmation emails until the Resend API key and verified sender are configured in Cloudflare.
