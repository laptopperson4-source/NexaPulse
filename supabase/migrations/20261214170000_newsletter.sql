-- NexaPulse homepage newsletter storage.
-- Apply to the dedicated NexaPulse Newsletter Supabase project.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'unsubscribed')),
  confirmation_token_hash text,
  unsubscribe_token_hash text not null,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  last_confirmation_sent_at timestamptz,
  source text not null default 'homepage'
);

create index if not exists newsletter_subscribers_status_created_idx
  on public.newsletter_subscribers (status, created_at desc);

alter table public.newsletter_subscribers enable row level security;
revoke all on table public.newsletter_subscribers from anon, authenticated;
grant select, insert, update, delete on table public.newsletter_subscribers to service_role;

create table if not exists public.newsletter_signup_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  attempted_at timestamptz not null default now()
);

create index if not exists newsletter_signup_attempts_ip_time_idx
  on public.newsletter_signup_attempts (ip_hash, attempted_at desc);

alter table public.newsletter_signup_attempts enable row level security;
revoke all on table public.newsletter_signup_attempts from anon, authenticated;
grant select, insert, update, delete on table public.newsletter_signup_attempts to service_role;
