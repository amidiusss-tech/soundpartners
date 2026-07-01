create extension if not exists pgcrypto;

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  product_slug text not null,
  product_name text not null,
  version text not null,
  provider text not null,
  provider_order_id text not null,
  bill_id text,
  status text not null default 'paid',
  amount text,
  currency text,
  raw_payload jsonb not null default '{}'::jsonb,
  purchased_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_order_id)
);

create index if not exists purchases_email_status_idx
  on public.purchases (lower(email), status);

create index if not exists purchases_email_product_status_idx
  on public.purchases (lower(email), product_slug, status);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists purchases_set_updated_at on public.purchases;
create trigger purchases_set_updated_at
before update on public.purchases
for each row
execute function public.set_updated_at();

alter table public.purchases enable row level security;

drop policy if exists "service role manages purchases" on public.purchases;
create policy "service role manages purchases"
on public.purchases
for all
using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');
