-- Les maths c’est cool — schéma Supabase pour les comptes et le classement entre amis.
-- À coller une fois dans l'éditeur SQL de ton projet Supabase (SQL Editor > New query > Run).

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  pseudo text not null check (char_length(pseudo) between 2 and 24),
  phone text,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists phone text;

create table if not exists public.leaderboard (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  pseudo text not null,
  best_seconde integer not null default 0,
  best_premiere integer not null default 0,
  best_terminale integer not null default 0,
  best_expertes integer not null default 0,
  chapters_done integer not null default 0,
  exercises_done integer not null default 0,
  generated integer not null default 0,
  is_creator boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.leaderboard add column if not exists is_creator boolean not null default false;

alter table public.profiles enable row level security;
alter table public.leaderboard enable row level security;

-- Helpers de modération, définis avant les policies qui les utilisent.
-- Le badge créateur est imposé par l'email du compte, côté base.
create or replace function public.is_creator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'luminstart@gmail.com';
$$;

-- Un compte banni ne peut plus écrire dans l'application.
create or replace function public.is_banned(target uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return exists (select 1 from public.banned_users where user_id = target);
end $$;

-- Tout le monde peut lire le classement.
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select using (true);

drop policy if exists "leaderboard_select" on public.leaderboard;
create policy "leaderboard_select" on public.leaderboard for select using (true);

-- Chaque joueur ne peut écrire que sa propre ligne.
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id and not public.is_banned(auth.uid()));

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id and not public.is_banned(auth.uid()));

drop policy if exists "leaderboard_insert_own" on public.leaderboard;
create policy "leaderboard_insert_own" on public.leaderboard for insert with check (auth.uid() = user_id and not public.is_banned(auth.uid()));

drop policy if exists "leaderboard_update_own" on public.leaderboard;
create policy "leaderboard_update_own" on public.leaderboard for update using (auth.uid() = user_id and not public.is_banned(auth.uid()));

-- RLS définit QUI peut accéder à quoi, mais il faut aussi donner les droits SQL de base aux rôles.
grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.leaderboard to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant insert, update on public.leaderboard to authenticated;

-- Mise à jour en direct du classement.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'leaderboard'
  ) then
    alter publication supabase_realtime add table public.leaderboard;
  end if;
end $$;

-- ------------------------------------------------------------------ DUELS
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references public.profiles(id) on delete cascade,
  theme text not null default 'all',
  level_id text not null default 'all',
  chapters text[] not null default '{}',
  question_count integer not null default 5,
  difficulty text not null default 'mixte',
  status text not null default 'waiting' check (status in ('waiting', 'live', 'finished')),
  current_question integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.room_players (
  room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  pseudo text not null,
  score integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

alter table public.rooms enable row level security;
alter table public.room_players enable row level security;

-- Seuls les utilisateurs connectés peuvent lire les salons (un code suit une connexion).
drop policy if exists "rooms_select" on public.rooms;
create policy "rooms_select" on public.rooms for select using (auth.role() = 'authenticated');
drop policy if exists "rooms_insert_own" on public.rooms;
create policy "rooms_insert_own" on public.rooms for insert with check (auth.uid() = host_id and not public.is_banned(auth.uid()));
drop policy if exists "rooms_update_own" on public.rooms;
create policy "rooms_update_own" on public.rooms for update using (auth.uid() = host_id and not public.is_banned(auth.uid()));
drop policy if exists "rooms_delete_own" on public.rooms;
create policy "rooms_delete_own" on public.rooms for delete using (auth.uid() = host_id and not public.is_banned(auth.uid()));

-- Chaque joueur connecté lit la salle d'attente et le score des autres, mais ne modifie que sa ligne.
drop policy if exists "room_players_select" on public.room_players;
create policy "room_players_select" on public.room_players for select using (auth.role() = 'authenticated');
drop policy if exists "room_players_insert_own" on public.room_players;
create policy "room_players_insert_own" on public.room_players for insert with check (auth.uid() = user_id and not public.is_banned(auth.uid()));
drop policy if exists "room_players_update_own" on public.room_players;
create policy "room_players_update_own" on public.room_players for update using (auth.uid() = user_id and not public.is_banned(auth.uid()));
drop policy if exists "room_players_delete_own" on public.room_players;
create policy "room_players_delete_own" on public.room_players for delete using (auth.uid() = user_id and not public.is_banned(auth.uid()));

grant usage on schema public to anon, authenticated;
grant select on public.rooms to authenticated;
grant select on public.room_players to authenticated;
grant insert, update, delete on public.rooms to authenticated;
grant insert, update, delete on public.room_players to authenticated;
-- Retire l'accès anonyme accordé par les anciennes versions du schéma.
revoke select on public.rooms, public.room_players from anon;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'rooms'
  ) then
    alter publication supabase_realtime add table public.rooms;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'room_players'
  ) then
    alter publication supabase_realtime add table public.room_players;
  end if;
end $$;

-- ------------------------------------------------------------- SÉCURITÉ
-- Le badge créateur est imposé par la base : un joueur ne peut pas se le donner.
-- Change l'adresse ci-dessous si l'email du créateur change (à garder en sync avec VITE_CREATOR_EMAIL).
create or replace function public.set_creator_flag()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.is_creator := coalesce(auth.jwt() ->> 'email', '') = 'luminstart@gmail.com';
  return new;
end $$;

drop trigger if exists leaderboard_creator_flag on public.leaderboard;
create trigger leaderboard_creator_flag
  before insert or update on public.leaderboard
  for each row execute function public.set_creator_flag();

-- Limite réelle de 8 joueurs par salon, vérifiée par la base et pas seulement par le navigateur.
create or replace function public.limit_room_players()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  player_count integer;
begin
  select count(*) into player_count from public.room_players where room_id = new.room_id;
  if player_count >= 8 then
    raise exception 'Le salon est plein (8 joueurs maximum).';
  end if;
  return new;
end $$;

drop trigger if exists room_players_limit on public.room_players;
create trigger room_players_limit
  before insert on public.room_players
  for each row execute function public.limit_room_players();

-- Garde-fous simples sur les valeurs écrites par les navigateurs.
alter table public.room_players drop constraint if exists room_players_score_check;
alter table public.room_players add constraint room_players_score_check check (score >= 0 and score <= 10000);
alter table public.rooms drop constraint if exists rooms_question_count_check;
alter table public.rooms add constraint rooms_question_count_check check (question_count between 1 and 20);

-- ------------------------------------------------- SUPPRESSION DU COMPTE
-- L'utilisateur peut supprimer son propre compte depuis l'onglet Compte.
-- La fonction tourne avec les droits du propriétaire de la base (security definer)
-- mais vérifie auth.uid() : impossible de supprimer le compte de quelqu'un d'autre.
-- Les tables profiles, leaderboard, rooms et room_players sont en cascade.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Connecte-toi pour supprimer ton compte.';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.delete_own_account() from public;
grant execute on function public.delete_own_account() to authenticated;

-- --------------------------------------------------------- MODÉRATION
-- Signalements de pseudos abusifs : tout joueur connecté peut envoyer un
-- signalement, mais seul le créateur peut les lire et les traiter.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reported_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'resolved', 'ignored')),
  created_at timestamptz not null default now()
);

create table if not exists public.banned_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text not null default '',
  banned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Paramètres globaux (arrêt d'urgence, message affiché).
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (key, value)
values ('maintenance', '{"enabled": false, "message": ""}'::jsonb)
on conflict (key) do nothing;

alter table public.reports enable row level security;
alter table public.banned_users enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "reports_select_creator" on public.reports;
create policy "reports_select_creator" on public.reports for select using (public.is_creator());
drop policy if exists "banned_select_own_or_creator" on public.banned_users;
create policy "banned_select_own_or_creator" on public.banned_users for select using (auth.uid() = user_id or public.is_creator());
drop policy if exists "settings_select_all" on public.app_settings;
create policy "settings_select_all" on public.app_settings for select using (true);

grant select on public.reports to authenticated;
grant select on public.banned_users to authenticated;
grant select on public.app_settings to anon, authenticated;
revoke all on public.reports, public.banned_users from anon;
revoke update, delete on public.app_settings from anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reports'
  ) then
    alter publication supabase_realtime add table public.reports;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'banned_users'
  ) then
    alter publication supabase_realtime add table public.banned_users;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_settings'
  ) then
    alter publication supabase_realtime add table public.app_settings;
  end if;
end $$;

create or replace function public.report_user(target uuid, reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Connecte-toi pour signaler un pseudo.';
  end if;
  if public.is_banned(auth.uid()) then
    raise exception 'Ton compte ne peut plus utiliser cette fonction.';
  end if;
  if target = auth.uid() then
    raise exception 'Tu ne peux pas signaler ton propre pseudo.';
  end if;
  if char_length(coalesce(reason, '')) < 3 or char_length(reason) > 500 then
    raise exception 'Précise le motif du signalement (3 à 500 caractères).';
  end if;
  insert into public.reports (reporter_id, reported_id, reason)
  values (auth.uid(), target, trim(reason));
end $$;

create or replace function public.ban_user(target uuid, reason text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_creator() then
    raise exception 'Cette action est réservée au créateur.';
  end if;
  insert into public.banned_users (user_id, reason, banned_by)
  values (target, coalesce(reason, ''), auth.uid())
  on conflict (user_id) do update
    set reason = excluded.reason, banned_by = excluded.banned_by, created_at = now();
end $$;

create or replace function public.unban_user(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_creator() then
    raise exception 'Cette action est réservée au créateur.';
  end if;
  delete from public.banned_users where user_id = target;
end $$;

create or replace function public.resolve_report(report_id uuid, next_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_creator() then
    raise exception 'Cette action est réservée au créateur.';
  end if;
  update public.reports set status = next_status where id = report_id;
end $$;

create or replace function public.set_maintenance(enabled boolean, message text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_creator() then
    raise exception 'Cette action est réservée au créateur.';
  end if;
  insert into public.app_settings (key, value, updated_at)
  values ('maintenance', jsonb_build_object('enabled', enabled, 'message', coalesce(message, '')), now())
  on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;
end $$;

revoke all on function
  public.report_user(uuid, text),
  public.ban_user(uuid, text),
  public.unban_user(uuid),
  public.resolve_report(uuid, text),
  public.set_maintenance(boolean, text)
from public;

grant execute on function public.report_user(uuid, text) to authenticated;
grant execute on function public.ban_user(uuid, text) to authenticated;
grant execute on function public.unban_user(uuid) to authenticated;
grant execute on function public.resolve_report(uuid, text) to authenticated;
grant execute on function public.set_maintenance(boolean, text) to authenticated;
