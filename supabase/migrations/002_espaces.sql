create or replace function new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone'); return new; end $$;

create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create policy p_admin on profiles for select using (is_admin());
create policy c_admin on campaigns for select using (is_admin());
create policy w_admin on wallet_transactions for select using (is_admin());
drop policy c_insert on campaigns;
create policy c_insert on campaigns for insert with check (user_id = auth.uid() and status = 'review');

create function admin_credit(p_user uuid, p_amount bigint, p_currency text, p_ref text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Accès refusé'; end if;
  if p_amount <= 0 or length(trim(p_ref)) < 4 then raise exception 'Montant ou référence invalide'; end if;
  if exists (select 1 from wallet_transactions where idempotency_key = 'depot:' || upper(trim(p_ref))) then
    raise exception 'Référence déjà utilisée'; end if;
  perform wallet_post(p_user, p_amount, p_currency, 'depot:' || upper(trim(p_ref)));
end $$;

create function admin_decide(p_campaign uuid, p_approve boolean)
returns void language plpgsql security definer set search_path = public as $$
declare c campaigns;
begin
  if not is_admin() then raise exception 'Accès refusé'; end if;
  select * into c from campaigns where id = p_campaign and status = 'review' for update;
  if not found then raise exception 'Campagne déjà traitée'; end if;
  if p_approve then perform wallet_post(c.user_id, -c.budget_cents, c.currency, 'campagne:' || c.id); end if;
  update campaigns set status = case when p_approve then 'approved' else 'rejected' end where id = c.id;
end $$;
revoke execute on function admin_credit, admin_decide from public, anon;
grant execute on function admin_credit, admin_decide to authenticated;
