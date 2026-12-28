create type user_role as enum ('client','reseller','admin');
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text,
  role user_role not null default 'client'
);
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles,
  service text not null check (service in ('facebook','instagram','tiktok','youtube','google','whatsapp','sms')),
  name text not null, link text, message text,
  budget_cents bigint not null check (budget_cents > 0),
  currency text not null check (currency in ('USD','CDF')),
  status text not null default 'draft' check (status in ('draft','review','approved','running','done','rejected')),
  scheduled_at timestamptz, created_at timestamptz not null default now()
);
create table wallet_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references profiles,
  amount_cents bigint not null check (amount_cents <> 0),
  currency text not null check (currency in ('USD','CDF')),
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);
create table sms_optouts (phone text primary key, created_at timestamptz not null default now());
create table settings (key text primary key, value jsonb not null);

alter table profiles enable row level security;
alter table campaigns enable row level security;
alter table wallet_transactions enable row level security;
alter table sms_optouts enable row level security;
alter table settings enable row level security;

create policy p_read on profiles for select using (id = auth.uid());
create policy p_update on profiles for update using (id = auth.uid());
revoke update on profiles from anon, authenticated;
grant update (full_name, phone) on profiles to authenticated;
create policy c_read on campaigns for select using (user_id = auth.uid());
create policy c_insert on campaigns for insert with check (user_id = auth.uid() and status = 'draft');
create policy w_read on wallet_transactions for select using (user_id = auth.uid());

create function new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id) values (new.id); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

-- Seule écriture autorisée du portefeuille : pas de double débit ni de solde négatif
create function wallet_post(p_user uuid, p_amount bigint, p_currency text, p_key text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform 1 from profiles where id = p_user for update;
  if exists (select 1 from wallet_transactions where idempotency_key = p_key) then return; end if;
  if p_amount < 0 and coalesce((select sum(amount_cents) from wallet_transactions
      where user_id = p_user and currency = p_currency), 0) + p_amount < 0 then
    raise exception 'Solde insuffisant';
  end if;
  insert into wallet_transactions (user_id, amount_cents, currency, idempotency_key)
  values (p_user, p_amount, p_currency, p_key);
end $$;
revoke execute on function wallet_post from public, anon, authenticated;
grant execute on function wallet_post to service_role;
