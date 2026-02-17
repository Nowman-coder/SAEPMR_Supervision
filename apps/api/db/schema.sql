-- =============================================
-- FlexiTrip - Core schema (FINAL + RPC Wallet)
-- =============================================

-- 1) EXTENSIONS
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- 2) CLEANUP (safe reset)
drop function if exists public.wallet_topup(bigint, text) cascade;
drop function if exists public.wallet_debit(bigint, text) cascade;
drop function if exists public.advance_checkin_step(uuid, public.step_code, public.step_status, jsonb) cascade;
drop function if exists public.init_checkin(uuid) cascade;
drop function if exists public.current_role() cascade;
drop function if exists public.handle_new_user() cascade;
drop function if exists public.touch_updated_at() cascade;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists profiles_touch on public.profiles;
drop trigger if exists wallet_touch on public.wallet_accounts;
drop trigger if exists checkin_touch on public.checkin_sessions;

drop table if exists public.notifications cascade;
drop table if exists public.agent_missions cascade;
drop table if exists public.baggages cascade;
drop table if exists public.checkin_steps cascade;
drop table if exists public.checkin_sessions cascade;
drop table if exists public.reservations cascade;
drop table if exists public.voyage_segments cascade;
drop table if exists public.voyages cascade;
drop table if exists public.wallet_transactions cascade;
drop table if exists public.wallet_accounts cascade;
drop table if exists public.profiles cascade;

drop type if exists public.app_role cascade;
drop type if exists public.wallet_tx_type cascade;
drop type if exists public.reservation_status cascade;
drop type if exists public.segment_mode cascade;
drop type if exists public.segment_status cascade;
drop type if exists public.step_code cascade;
drop type if exists public.step_status cascade;
drop type if exists public.baggage_status cascade;
drop type if exists public.mission_status cascade;

-- 3) ENUM TYPES
create type public.app_role as enum ('traveler','pmr','agent','admin');
create type public.wallet_tx_type as enum ('topup','debit','credit','points_add','points_spend');
create type public.reservation_status as enum ('draft','confirmed','cancelled','in_progress','completed');
create type public.segment_mode as enum ('car','train','bus','plane');
create type public.segment_status as enum ('upcoming','in_progress','done','issue');
create type public.step_code as enum (
  'home_checkin','baggage_drop','agent_pickup',
  'security_control','exception_duty_free','exception_toilet','boarding'
);
create type public.step_status as enum ('todo','in_progress','done','skipped','failed');
create type public.baggage_status as enum ('registered','dropped','loaded','delivered','issue');
create type public.mission_status as enum ('upcoming','in_progress','done','cancelled');

-- 4) HELPERS
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 5) PROFILES
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role public.app_role not null default 'traveler'::public.app_role,
  pmr_codes text[] not null default '{}'::text[],
  preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_touch
before update on public.profiles
for each row execute procedure public.touch_updated_at();

-- 6) ROLE FUNCTION (enum return, enum fallback)
create or replace function public.current_role()
returns public.app_role
language sql
stable
as $$
  select coalesce(
    (select p.role from public.profiles p where p.user_id = auth.uid()),
    'traveler'::public.app_role
  );
$$;

-- 7) WALLET TABLES
create table public.wallet_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance_cents bigint not null default 0,
  points int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger wallet_touch
before update on public.wallet_accounts
for each row execute procedure public.touch_updated_at();

create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type public.wallet_tx_type not null,
  amount_cents bigint not null default 0,
  points int not null default 0,
  reference text,
  created_at timestamptz not null default now()
);

-- 8) AUTH TRIGGER (profile + wallet auto)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
declare
  v_role_text text;
  v_role public.app_role;
begin
  v_role_text := coalesce(new.raw_user_meta_data->>'role', 'traveler');
  v_role := v_role_text::public.app_role;

  insert into public.profiles(user_id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    v_role
  )
  on conflict (user_id) do nothing;

  insert into public.wallet_accounts(user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- 9) VOYAGES / SEGMENTS / RESERVATIONS
create table public.voyages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  ref_code text unique not null,
  created_at timestamptz not null default now()
);

create table public.voyage_segments (
  id uuid primary key default gen_random_uuid(),
  voyage_id uuid not null references public.voyages(id) on delete cascade,
  idx int not null,
  mode public.segment_mode not null,
  from_label text not null,
  to_label text not null,
  start_time timestamptz,
  end_time timestamptz,
  status public.segment_status not null default 'upcoming',
  details jsonb not null default '{}'::jsonb,
  unique(voyage_id, idx)
);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  voyage_id uuid not null references public.voyages(id) on delete restrict,
  status public.reservation_status not null default 'confirmed',
  traveler_profile jsonb not null default '{}'::jsonb,
  needs jsonb not null default '{}'::jsonb,
  total_cents bigint not null default 0,
  created_at timestamptz not null default now()
);

-- 10) CHECKIN
create table public.checkin_sessions (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  boarding_qr text unique,
  current_step public.step_code not null default 'home_checkin',
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(reservation_id)
);

create trigger checkin_touch
before update on public.checkin_sessions
for each row execute procedure public.touch_updated_at();

create table public.checkin_steps (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.checkin_sessions(id) on delete cascade,
  step public.step_code not null,
  status public.step_status not null default 'todo',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(session_id, step)
);

-- 11) BAGGAGES / MISSIONS / NOTIFICATIONS
create table public.baggages (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  label text not null,
  code text unique not null,
  baggage_qr text unique,
  weight_kg numeric(5,2),
  status public.baggage_status not null default 'registered',
  created_at timestamptz not null default now()
);

create table public.agent_missions (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  agent_id uuid not null references auth.users(id) on delete restrict,
  segment_id uuid references public.voyage_segments(id) on delete set null,
  status public.mission_status not null default 'upcoming',
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- 12) RPC: INIT CHECKIN
create or replace function public.init_checkin(p_reservation_id uuid)
returns uuid
language plpgsql
security definer
as $$
declare
  sid uuid;
  qr text;
begin
  select id into sid from public.checkin_sessions where reservation_id = p_reservation_id;

  if sid is null then
    qr := encode(gen_random_bytes(16), 'hex');

    insert into public.checkin_sessions(reservation_id, boarding_qr)
    values (p_reservation_id, qr)
    returning id into sid;

    insert into public.checkin_steps(session_id, step)
    select sid, unnest(enum_range(null::public.step_code));
  end if;

  return sid;
end;
$$;

-- 13) RPC: ADVANCE STEP
create or replace function public.advance_checkin_step(
  p_reservation_id uuid,
  p_step public.step_code,
  p_status public.step_status,
  p_payload jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
as $$
declare
  sid uuid;
begin
  select id into sid from public.checkin_sessions where reservation_id = p_reservation_id;
  if sid is null then
    sid := public.init_checkin(p_reservation_id);
  end if;

  update public.checkin_steps
  set
    status = p_status,
    payload = coalesce(payload, '{}'::jsonb) || coalesce(p_payload, '{}'::jsonb),
    updated_at = now()
  where session_id = sid and step = p_step;

  -- next step = first not-done step (order by enum natural order)
  update public.checkin_sessions
  set
    current_step = (
      select cs.step
      from public.checkin_steps cs
      where cs.session_id = sid and cs.status <> 'done'
      order by cs.step
      limit 1
    ),
    is_completed = not exists (
      select 1 from public.checkin_steps cs where cs.session_id = sid and cs.status <> 'done'
    ),
    updated_at = now()
  where id = sid;
end;
$$;

-- 14) RPC: WALLET TOPUP / DEBIT
create or replace function public.wallet_topup(p_amount_cents bigint, p_reference text default null)
returns void
language plpgsql
security definer
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'Amount must be > 0';
  end if;

  insert into public.wallet_transactions(user_id, type, amount_cents, reference)
  values (auth.uid(), 'topup'::public.wallet_tx_type, p_amount_cents, p_reference);

  update public.wallet_accounts
  set balance_cents = balance_cents + p_amount_cents,
      updated_at = now()
  where user_id = auth.uid();

  if not found then
    insert into public.wallet_accounts(user_id, balance_cents)
    values (auth.uid(), p_amount_cents)
    on conflict (user_id) do update
      set balance_cents = public.wallet_accounts.balance_cents + excluded.balance_cents,
          updated_at = now();
  end if;
end;
$$;

create or replace function public.wallet_debit(p_amount_cents bigint, p_reference text default null)
returns void
language plpgsql
security definer
as $$
declare
  v_balance bigint;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'Amount must be > 0';
  end if;

  select balance_cents into v_balance
  from public.wallet_accounts
  where user_id = auth.uid()
  for update;

  if v_balance is null then
    raise exception 'Wallet not found';
  end if;

  if v_balance < p_amount_cents then
    raise exception 'Insufficient funds';
  end if;

  insert into public.wallet_transactions(user_id, type, amount_cents, reference)
  values (auth.uid(), 'debit'::public.wallet_tx_type, p_amount_cents, p_reference);

  update public.wallet_accounts
  set balance_cents = balance_cents - p_amount_cents,
      updated_at = now()
  where user_id = auth.uid();
end;
$$;

-- 15) RLS ON
alter table public.profiles enable row level security;
alter table public.wallet_accounts enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.voyages enable row level security;
alter table public.voyage_segments enable row level security;
alter table public.reservations enable row level security;
alter table public.checkin_sessions enable row level security;
alter table public.checkin_steps enable row level security;
alter table public.baggages enable row level security;
alter table public.agent_missions enable row level security;
alter table public.notifications enable row level security;

-- 16) RLS POLICIES (idempotent)
drop policy if exists "Profiles: read own" on public.profiles;
create policy "Profiles: read own"
on public.profiles for select
using (user_id = auth.uid());

drop policy if exists "Profiles: update own" on public.profiles;
create policy "Profiles: update own"
on public.profiles for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "Voyages: readable by all" on public.voyages;
create policy "Voyages: readable by all"
on public.voyages for select
using (true);

drop policy if exists "Segments: readable by all" on public.voyage_segments;
create policy "Segments: readable by all"
on public.voyage_segments for select
using (true);

drop policy if exists "Wallet: read own" on public.wallet_accounts;
create policy "Wallet: read own"
on public.wallet_accounts for select
using (user_id = auth.uid());

drop policy if exists "WalletTx: read own" on public.wallet_transactions;
create policy "WalletTx: read own"
on public.wallet_transactions for select
using (user_id = auth.uid());

drop policy if exists "Reservations: owner or staff" on public.reservations;
create policy "Reservations: owner or staff"
on public.reservations for select
using (
  user_id = auth.uid()
  or public.current_role() in ('agent'::public.app_role,'admin'::public.app_role)
);

drop policy if exists "Reservations: owner insert" on public.reservations;
create policy "Reservations: owner insert"
on public.reservations for insert
with check (user_id = auth.uid());

drop policy if exists "CheckinSessions: owner or staff" on public.checkin_sessions;
create policy "CheckinSessions: owner or staff"
on public.checkin_sessions for select
using (
  exists (
    select 1
    from public.reservations r
    where r.id = reservation_id
      and (r.user_id = auth.uid() or public.current_role() in ('agent'::public.app_role,'admin'::public.app_role))
  )
);

drop policy if exists "CheckinSteps: owner or staff" on public.checkin_steps;
create policy "CheckinSteps: owner or staff"
on public.checkin_steps for select
using (
  exists (
    select 1
    from public.checkin_sessions s
    join public.reservations r on r.id = s.reservation_id
    where s.id = session_id
      and (r.user_id = auth.uid() or public.current_role() in ('agent'::public.app_role,'admin'::public.app_role))
  )
);

drop policy if exists "Baggages: owner or staff" on public.baggages;
create policy "Baggages: owner or staff"
on public.baggages for select
using (
  exists (
    select 1
    from public.reservations r
    where r.id = reservation_id
      and (r.user_id = auth.uid() or public.current_role() in ('agent'::public.app_role,'admin'::public.app_role))
  )
);

drop policy if exists "Missions: assigned or admin" on public.agent_missions;
create policy "Missions: assigned or admin"
on public.agent_missions for select
using (
  agent_id = auth.uid()
  or public.current_role() = 'admin'::public.app_role
);

drop policy if exists "Notifications: read own" on public.notifications;
create policy "Notifications: read own"
on public.notifications for select
using (user_id = auth.uid());

-- 17) GRANTS FOR RPC (so anon/authenticated can call)
grant execute on function public.init_checkin(uuid) to authenticated;
grant execute on function public.advance_checkin_step(uuid, public.step_code, public.step_status, jsonb) to authenticated;
grant execute on function public.wallet_topup(bigint, text) to authenticated;
grant execute on function public.wallet_debit(bigint, text) to authenticated;



create or replace function public.wallet_topup(
  p_amount_cents bigint,
  p_reference text default null
)
returns void
language plpgsql
security definer
as $$
begin
  if p_amount_cents <= 0 then
    raise exception 'Topup amount must be positive';
  end if;

  -- Update balance
  update public.wallet_accounts
  set balance_cents = balance_cents + p_amount_cents,
      updated_at = now()
  where user_id = auth.uid();

  if not found then
    raise exception 'Wallet account not found';
  end if;

  -- Insert transaction
  insert into public.wallet_transactions (
    user_id,
    type,
    amount_cents,
    points,
    reference
  )
  values (
    auth.uid(),
    'topup',
    p_amount_cents,
    0,
    p_reference
  );
end;
$$;

create or replace function public.wallet_debit(
  p_amount_cents bigint,
  p_reference text default null
)
returns void
language plpgsql
security definer
as $$
declare
  current_balance bigint;
begin
  if p_amount_cents <= 0 then
    raise exception 'Debit amount must be positive';
  end if;

  select balance_cents
  into current_balance
  from public.wallet_accounts
  where user_id = auth.uid()
  for update;

  if current_balance is null then
    raise exception 'Wallet account not found';
  end if;

  if current_balance < p_amount_cents then
    raise exception 'Insufficient balance';
  end if;

  -- Update balance
  update public.wallet_accounts
  set balance_cents = balance_cents - p_amount_cents,
      updated_at = now()
  where user_id = auth.uid();

  -- Insert transaction
  insert into public.wallet_transactions (
    user_id,
    type,
    amount_cents,
    points,
    reference
  )
  values (
    auth.uid(),
    'debit',
    p_amount_cents,
    0,
    p_reference
  );
end;
$$;


create or replace function public.wallet_points_add(
  p_points int,
  p_reference text default null
)
returns void
language plpgsql
security definer
as $$
begin
  if p_points <= 0 then
    raise exception 'Points must be positive';
  end if;

  update public.wallet_accounts
  set points = points + p_points,
      updated_at = now()
  where user_id = auth.uid();

  insert into public.wallet_transactions (
    user_id,
    type,
    amount_cents,
    points,
    reference
  )
  values (
    auth.uid(),
    'points_add',
    0,
    p_points,
    p_reference
  );
end;
$$;
