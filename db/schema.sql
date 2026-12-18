-- LaunchDesk — PostgreSQL schema (production mode)
-- Works on Neon / Supabase free tiers. Run this file, then db/seed.sql.
-- Demo mode does not need a database at all.

create extension if not exists pgcrypto;

create type plan_status as enum ('live', 'draft', 'archived');
create type subscriber_status as enum ('active', 'trialing', 'past_due', 'paused', 'canceled');
create type team_role as enum ('Owner', 'Admin', 'Member');
create type billing_interval as enum ('month', 'year');

create table workspaces (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  plan          text not null default 'Starter' check (plan in ('Starter', 'Growth', 'Scale')),
  currency      text not null default 'USD',
  payout_email  text,
  email_receipts   boolean not null default true,
  dunning_emails   boolean not null default true,
  trial_reminders  boolean not null default false,
  created_at    timestamptz not null default now()
);

create table users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  password_hash text not null,           -- bcrypt/argon2 hash, never plaintext
  name          text not null,
  created_at    timestamptz not null default now()
);

create table team_members (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references workspaces (id) on delete cascade,
  user_id       uuid references users (id) on delete set null,
  name          text not null,
  email         text not null,
  role          team_role not null default 'Member',
  status        text not null default 'invited' check (status in ('active', 'invited')),
  joined_at     date not null default current_date,
  unique (workspace_id, email)
);
-- One Owner per workspace:
create unique index one_owner_per_workspace
  on team_members (workspace_id) where role = 'Owner';

create table sessions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references users (id) on delete cascade,
  token_hash    text not null unique,    -- store a hash of the JWT/cookie token
  expires_at    timestamptz not null,
  created_at    timestamptz not null default now()
);

create table products (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references workspaces (id) on delete cascade,
  slug          text not null,
  name          text not null,
  tagline       text not null default '',
  kind          text not null default 'Software',
  status        plan_status not null default 'draft',
  accent        text not null default '#c2410c',
  created_at    timestamptz not null default now(),
  unique (workspace_id, slug)
);

create table plans (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products (id) on delete cascade,
  slug          text not null,
  name          text not null,
  price_cents   integer not null check (price_cents >= 0),
  interval      billing_interval not null default 'month',
  features      text[] not null default '{}',
  status        plan_status not null default 'draft',
  trial_days    integer not null default 0 check (trial_days between 0 and 90),
  -- Stripe-ready: filled when a Stripe Price is created for this plan.
  stripe_price_id text,
  created_at    timestamptz not null default now(),
  unique (product_id, slug)
);

create table subscribers (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references workspaces (id) on delete cascade,
  product_id    uuid not null references products (id) on delete restrict,
  plan_id       uuid not null references plans (id) on delete restrict,
  name          text not null,
  email         text not null,
  status        subscriber_status not null default 'trialing',
  mrr_cents     integer not null default 0 check (mrr_cents >= 0),
  country       text,
  joined_at     date not null default current_date,
  renewal_at    date,
  stripe_customer_id     text,
  stripe_subscription_id text,
  created_at    timestamptz not null default now(),
  unique (workspace_id, email, product_id)
);
create index subscribers_workspace_status_idx on subscribers (workspace_id, status);
create index subscribers_renewal_idx on subscribers (renewal_at);

create table activity_log (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null references workspaces (id) on delete cascade,
  kind          text not null check (kind in ('signup', 'payment', 'churn', 'plan', 'team')),
  text          text not null,
  detail        text not null default '',
  created_at    timestamptz not null default now()
);
create index activity_workspace_time_idx on activity_log (workspace_id, created_at desc);

-- Dashboard aggregates (production equivalents of GET /api/metrics):
--   MRR        = sum(mrr_cents) where status = 'active'
--   Churn %    = canceled / total * 100
--   ARPU       = MRR / count(status = 'active')
