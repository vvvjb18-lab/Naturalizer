-- Run this in the Supabase SQL editor to enable the Credits Wallet,
-- Referral Rewards, Redeem Codes, and Stripe Checkout billing system.
-- All tables have RLS enabled with no public policies: only server-side
-- routes using SUPABASE_SERVICE_ROLE_KEY can read/write them.

create extension if not exists pgcrypto;

-- 1. User accounts & credit wallets
create table if not exists public.user_accounts (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  is_edu_hk boolean not null default false,
  credits integer not null default 0 check (credits >= 0),
  referral_code text not null unique,
  referred_by uuid references public.user_accounts(id) on delete set null,
  referral_rewarded boolean not null default false,
  has_purchased boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_accounts_referral_code_idx
  on public.user_accounts (referral_code);

-- 2. Immutable credit ledger (idempotent via unique ref_key)
create table if not exists public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_accounts(id) on delete cascade,
  delta integer not null,
  balance_after integer not null,
  kind text not null
    check (kind in (
      'signup_bonus',
      'edu_bonus',
      'stripe_topup',
      'first_topup_bonus',
      'referral_bonus',
      'redeem_code',
      'detector_use',
      'rewriter_use',
      'refund',
      'admin_adjust'
    )),
  ref_key text unique,
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists credit_ledger_user_idx
  on public.credit_ledger (user_id, created_at desc);

-- 3. Redeem / promo codes (for FPS, PayMe, Carousell, or giveaways)
create table if not exists public.redeem_codes (
  code text primary key,
  credits integer not null check (credits > 0),
  max_uses integer not null default 1 check (max_uses > 0),
  used_count integer not null default 0 check (used_count >= 0),
  note text not null default '',
  expires_at timestamptz,
  created_by text not null default 'ops',
  created_at timestamptz not null default now()
);

create table if not exists public.redeem_code_uses (
  id uuid primary key default gen_random_uuid(),
  code text not null references public.redeem_codes(code) on delete cascade,
  user_id uuid not null references public.user_accounts(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (code, user_id)
);

-- 4. Atomic wallet credit RPC (idempotent on p_ref_key)
create or replace function public.credit_wallet(
  p_user_id uuid,
  p_delta integer,
  p_kind text,
  p_ref_key text default null,
  p_note text default ''
)
returns table(applied boolean, balance integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_balance integer;
begin
  if p_delta <= 0 then
    raise exception 'credit_wallet requires positive delta';
  end if;

  if p_ref_key is not null and exists (
    select 1 from public.credit_ledger where ref_key = p_ref_key
  ) then
    select u.credits into v_balance from public.user_accounts u where u.id = p_user_id;
    return query select false, coalesce(v_balance, 0);
    return;
  end if;

  update public.user_accounts
     set credits = credits + p_delta,
         updated_at = now()
   where id = p_user_id
   returning credits into v_balance;

  if v_balance is null then
    raise exception 'user not found';
  end if;

  insert into public.credit_ledger (user_id, delta, balance_after, kind, ref_key, note)
  values (p_user_id, p_delta, v_balance, p_kind, p_ref_key, coalesce(p_note, ''));

  return query select true, v_balance;
end;
$$;

-- 5. Atomic wallet debit RPC (prevents negative balance / race conditions)
create or replace function public.debit_wallet(
  p_user_id uuid,
  p_amount integer,
  p_kind text,
  p_ref_key text default null,
  p_note text default ''
)
returns table(ok boolean, balance integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_balance integer;
begin
  if p_amount <= 0 then
    raise exception 'debit_wallet requires positive amount';
  end if;

  if p_ref_key is not null and exists (
    select 1 from public.credit_ledger where ref_key = p_ref_key
  ) then
    select u.credits into v_balance from public.user_accounts u where u.id = p_user_id;
    return query select true, coalesce(v_balance, 0);
    return;
  end if;

  update public.user_accounts
     set credits = credits - p_amount,
         updated_at = now()
   where id = p_user_id
     and credits >= p_amount
   returning credits into v_balance;

  if v_balance is null then
    select u.credits into v_balance from public.user_accounts u where u.id = p_user_id;
    return query select false, coalesce(v_balance, 0);
    return;
  end if;

  insert into public.credit_ledger (user_id, delta, balance_after, kind, ref_key, note)
  values (p_user_id, -p_amount, v_balance, p_kind, p_ref_key, coalesce(p_note, ''));

  return query select true, v_balance;
end;
$$;

-- Enable RLS on all billing tables (service_role bypasses RLS)
alter table public.user_accounts enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.redeem_codes enable row level security;
alter table public.redeem_code_uses enable row level security;

-- Lock down SECURITY DEFINER wallet RPCs to service_role only
revoke all on function public.credit_wallet(uuid, integer, text, text, text)
  from public, anon, authenticated;
grant execute on function public.credit_wallet(uuid, integer, text, text, text)
  to service_role;

revoke all on function public.debit_wallet(uuid, integer, text, text, text)
  from public, anon, authenticated;
grant execute on function public.debit_wallet(uuid, integer, text, text, text)
  to service_role;

-- 6. Atomic promo code redemption RPC (prevents concurrent max_uses race)
create or replace function public.redeem_promo_code(
  p_user_id uuid,
  p_code text
)
returns table(ok boolean, error_code text, credits integer, balance integer)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_promo record;
  v_bal integer;
  v_applied boolean;
begin
  select * into v_promo
    from public.redeem_codes
   where code = p_code
   for update;

  if not found then
    return query select false, 'code_not_found'::text, 0, 0;
    return;
  end if;

  if v_promo.expires_at is not null and v_promo.expires_at < now() then
    return query select false, 'code_expired'::text, 0, 0;
    return;
  end if;

  if v_promo.used_count >= v_promo.max_uses then
    return query select false, 'code_exhausted'::text, 0, 0;
    return;
  end if;

  if exists (
    select 1 from public.redeem_code_uses
     where code = p_code and user_id = p_user_id
  ) then
    return query select false, 'code_already_used'::text, 0, 0;
    return;
  end if;

  insert into public.redeem_code_uses (code, user_id)
  values (p_code, p_user_id);

  update public.redeem_codes
     set used_count = used_count + 1
   where code = p_code;

  select c.applied, c.balance
    into v_applied, v_bal
    from public.credit_wallet(
      p_user_id,
      v_promo.credits,
      'redeem_code',
      'redeem:' || p_code || ':' || p_user_id::text,
      'Redeem code ' || p_code
    ) as c;

  return query select true, null::text, v_promo.credits, coalesce(v_bal, 0);
end;
$$;

revoke all on function public.redeem_promo_code(uuid, text)
  from public, anon, authenticated;
grant execute on function public.redeem_promo_code(uuid, text)
  to service_role;
