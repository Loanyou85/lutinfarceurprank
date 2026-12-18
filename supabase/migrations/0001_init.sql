-- Lutin Farceur Prank — schéma initial
-- Toutes les écritures passent par le serveur (clé service_role).
-- Le client (clé anon) ne peut que LIRE ses propres données grâce aux règles RLS.

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────────────────────────
-- Profils (1 ligne par utilisateur Supabase Auth)
-- ─────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  credits integer not null default 0 check (credits >= 0),
  marketing_opt_in boolean not null default false,
  terms_accepted_at timestamptz,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Création automatique du profil à l'inscription (lien magique).
-- Les consentements sont transmis dans user_metadata au moment de signInWithOtp.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, marketing_opt_in, terms_accepted_at)
  values (
    new.id,
    new.email,
    coalesce((new.raw_user_meta_data ->> 'marketing_opt_in')::boolean, false),
    nullif(new.raw_user_meta_data ->> 'terms_accepted_at', '')::timestamptz
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────
-- Vidéos (une « commande » = une vidéo, du brouillon à la livraison)
-- ─────────────────────────────────────────────────────────────
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'draft' check (status in (
    'draft',             -- parcours en cours (photo, bêtise…)
    'awaiting_payment',  -- l'utilisateur est parti sur Stripe Checkout
    'queued',            -- crédit débité, génération sur le point de démarrer
    'generating',        -- requête en file d'attente chez fal.ai
    'editing',           -- montage ffmpeg en cours sur le worker
    'ready',             -- livrée
    'failed'             -- échec définitif (crédit remboursé)
  )),

  -- Photos (stockage privé, supprimées automatiquement)
  room_photo_path text,
  elf_photo_path text,
  photos_deleted_at timestamptz,
  borrow_mascot boolean not null default false,
  orientation text check (orientation in ('landscape', 'portrait')),
  room_label text,            -- ex. « SALON », affiché dans l'incrustation caméra
  elf_description text,       -- description courte (anglais) du lutin vu sur la photo
  checks jsonb not null default '{}'::jsonb,

  -- Bêtise
  mischief_preset text,
  mischief_custom text,
  action_en text,

  -- Crédit
  credit_consumed boolean not null default false,
  credit_refunded boolean not null default false,
  paid_at timestamptz,

  -- Génération
  model text,
  fal_request_id text,
  fal_video_url text,
  attempts integer not null default 0,
  regenerations_used integer not null default 0,
  regenerating boolean not null default false,  -- régénération gratuite en cours
  edit_failures integer not null default 0,     -- échecs du montage ffmpeg
  last_error text,
  generation_started_at timestamptz,
  editing_started_at timestamptz,

  -- Livrables
  output_vertical_path text,
  output_horizontal_path text,
  last_frame_path text,
  ready_at timestamptz,
  ready_email_sent_at timestamptz,
  expires_at timestamptz,
  deleted_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index videos_user_idx on public.videos (user_id, created_at desc);
create index videos_status_idx on public.videos (status);
create index videos_expires_idx on public.videos (expires_at) where deleted_at is null;

-- ─────────────────────────────────────────────────────────────
-- Essais de génération (suivi des coûts fal.ai)
-- ─────────────────────────────────────────────────────────────
create table public.generation_attempts (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  attempt_no integer not null,
  is_regeneration boolean not null default false,
  model text not null,
  endpoint text not null,
  fal_request_id text,
  fal_response_url text,
  fal_status_url text,
  duration_seconds numeric not null,
  cost_usd numeric not null default 0,
  status text not null default 'submitted' check (status in ('submitted', 'succeeded', 'failed')),
  error text,
  prompt text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create index attempts_video_idx on public.generation_attempts (video_id);
create index attempts_request_idx on public.generation_attempts (fal_request_id);

-- ─────────────────────────────────────────────────────────────
-- Achats Stripe
-- ─────────────────────────────────────────────────────────────
create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  stripe_session_id text not null unique,
  stripe_payment_intent text,
  pack text not null,
  credits integer not null,
  amount_cents integer not null,
  currency text not null default 'eur',
  video_id uuid references public.videos (id) on delete set null,
  waiver_accepted_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index purchases_user_idx on public.purchases (user_id, created_at desc);

-- ─────────────────────────────────────────────────────────────
-- Journal des crédits (audit)
-- ─────────────────────────────────────────────────────────────
create table public.credit_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  delta integer not null,
  reason text not null,
  video_id uuid references public.videos (id) on delete set null,
  purchase_id uuid references public.purchases (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────
-- Réglages modifiables sans redéployer (modèle vidéo, seuils…)
-- ─────────────────────────────────────────────────────────────
create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (key, value) values
  ('video_model', '"kling-o1"'),               -- 'kling-o1' (principal) ou 'kling-v3-pro' (secours)
  ('auto_fallback', 'true'),                    -- bascule auto vers le secours si le principal est indisponible
  ('cctv_style', '"bw"'),                       -- 'bw' (noir et blanc) ou 'nightvision' (vert)
  ('price_per_second_usd', '{"kling-o1": 0.112, "kling-v3-pro": 0.112}'),
  ('usd_to_eur', '0.92'),
  ('min_brightness', '28'),
  ('min_sharpness', '18'),
  ('max_auto_retries', '2')
on conflict (key) do nothing;

-- ─────────────────────────────────────────────────────────────
-- updated_at automatique
-- ─────────────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger videos_touch before update on public.videos
  for each row execute function public.touch_updated_at();

-- ─────────────────────────────────────────────────────────────
-- Fonctions atomiques sur les crédits (appelées uniquement côté serveur)
-- ─────────────────────────────────────────────────────────────

-- Débite 1 crédit pour une vidéo. Idempotent : un même video_id n'est jamais débité deux fois.
-- Retourne 'ok' | 'already' | 'insufficient' | 'not_found'.
create or replace function public.consume_credit(p_user uuid, p_video uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_consumed boolean;
begin
  select credit_consumed into v_consumed
    from videos where id = p_video and user_id = p_user
    for update;
  if not found then return 'not_found'; end if;
  if v_consumed then return 'already'; end if;

  update profiles set credits = credits - 1 where id = p_user and credits > 0;
  if not found then return 'insufficient'; end if;

  update videos set credit_consumed = true, paid_at = now() where id = p_video;
  insert into credit_ledger (user_id, delta, reason, video_id) values (p_user, -1, 'video', p_video);
  return 'ok';
end;
$$;

-- Rembourse le crédit d'une vidéo (échec définitif). Idempotent.
create or replace function public.refund_credit(p_video uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid;
begin
  update videos set credit_refunded = true
    where id = p_video and credit_consumed and not credit_refunded
    returning user_id into v_user;
  if v_user is null then return false; end if;

  update profiles set credits = credits + 1 where id = v_user;
  insert into credit_ledger (user_id, delta, reason, video_id) values (v_user, 1, 'refund_failed_generation', p_video);
  return true;
end;
$$;

-- Enregistre un paiement Stripe et crédite le compte. Idempotent sur stripe_session_id.
-- Retourne true si le paiement est nouveau, false s'il avait déjà été traité.
create or replace function public.fulfill_purchase(
  p_user uuid,
  p_session text,
  p_payment_intent text,
  p_pack text,
  p_credits integer,
  p_amount integer,
  p_currency text,
  p_video uuid,
  p_waiver timestamptz
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_purchase uuid;
begin
  insert into purchases (user_id, stripe_session_id, stripe_payment_intent, pack, credits, amount_cents, currency, video_id, waiver_accepted_at)
  values (p_user, p_session, p_payment_intent, p_pack, p_credits, p_amount, p_currency, p_video, p_waiver)
  on conflict (stripe_session_id) do nothing
  returning id into v_purchase;

  if v_purchase is null then return false; end if;

  update profiles set credits = credits + p_credits where id = p_user;
  insert into credit_ledger (user_id, delta, reason, purchase_id) values (p_user, p_credits, 'purchase:' || p_pack, v_purchase);
  return true;
end;
$$;

-- Ces fonctions ne doivent JAMAIS être appelables depuis le navigateur.
revoke all on function public.consume_credit(uuid, uuid) from public, anon, authenticated;
revoke all on function public.refund_credit(uuid) from public, anon, authenticated;
revoke all on function public.fulfill_purchase(uuid, text, text, text, integer, integer, text, uuid, timestamptz) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ─────────────────────────────────────────────────────────────
-- RLS : lecture de ses propres données uniquement
-- ─────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.generation_attempts enable row level security;
alter table public.purchases enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.app_settings enable row level security;

create policy "profil : lecture perso" on public.profiles for select using (auth.uid() = id);
create policy "vidéos : lecture perso" on public.videos for select using (auth.uid() = user_id);
create policy "achats : lecture perso" on public.purchases for select using (auth.uid() = user_id);
-- generation_attempts, credit_ledger, app_settings : aucun accès client (service_role uniquement).

-- ─────────────────────────────────────────────────────────────
-- Stockage privé
-- ─────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('uploads', 'uploads', false, 10485760, array['image/jpeg']),
  ('videos',  'videos',  false, 209715200, array['video/mp4', 'image/jpeg']),
  ('mascot',  'mascot',  false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
-- Aucune policy storage : seuls le serveur et le worker (service_role) lisent/écrivent,
-- et l'utilisateur n'accède aux fichiers que par des liens signés qui expirent.
