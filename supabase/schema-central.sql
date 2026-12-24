-- Cópia de referência das tabelas do site no Supabase central (projeto BotsFamiliaDiniz).
-- Já aplicadas lá pelas migrations central_dluxo_schemas_e_marketing e comercial_tabelas_site
-- (15/12/2026). Use este arquivo só para montar um Postgres local de desenvolvimento/testes:
--   psql "$DATABASE_URL" -f supabase/schema-central.sql
-- NÃO rode no Supabase: as tabelas já existem lá.

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
end $$;

create schema if not exists marketing;
create schema if not exists comercial;
create schema if not exists producao;
create schema if not exists financeiro;

create or replace function marketing.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ===== marketing =====
create table marketing.conteudo_site (
  id text primary key default gen_random_uuid()::text,
  section text not null,
  title text not null,
  slug text not null unique,
  subtitle text,
  category text,
  body_json jsonb not null default '{}'::jsonb,
  cover_image text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_conteudo_site_upd before update on marketing.conteudo_site
  for each row execute function marketing.set_updated_at();
create index on marketing.conteudo_site (section, is_published);

create table marketing.posts_instagram (
  id text primary key default gen_random_uuid()::text,
  day_slot text not null default 'SEGUNDA_REEL_COLLAB'
    check (day_slot in ('SEGUNDA_REEL_COLLAB','QUARTA_CARROSSEL_TECNICO','SEXTA_REEL_BASTIDOR')),
  pillar text not null,
  format text not null,
  title text not null,
  hook text not null,
  caption text not null,
  visual_briefing text not null,
  cta_target text not null,
  is_third_party_tagged boolean not null default false,
  collab_architect text,
  architect_approved boolean not null default false,
  approved_by_leo boolean not null default false,
  leo_feedback_notes text,
  status text not null default 'DRAFT'
    check (status in ('DRAFT','AWAITING_ARCHITECT','AWAITING_LEO_WHATSAPP','APPROVED_BY_LEO','SCHEDULED','PUBLISHED')),
  scheduled_for timestamptz,
  published_at timestamptz,
  meta_media_id text,
  media_paths text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_posts_instagram_upd before update on marketing.posts_instagram
  for each row execute function marketing.set_updated_at();
create index on marketing.posts_instagram (status, scheduled_for);

create table marketing.eventos_lead (
  id text primary key default gen_random_uuid()::text,
  channel text not null
    check (channel in ('INSTAGRAM_FEED','INSTAGRAM_BIO','INSTAGRAM_DESTAQUE','FACEBOOK','ARQUITETO_PARCEIRO','GOOGLE','INDICACAO','DIRETO_SITE')),
  campaign_or_post text,
  referring_architect text,
  destination text not null
    check (destination in ('INSIGHT','WHATSAPP','GOOGLE_MEET','PORTFOLIO')),
  session_id text,
  meeting_id text,
  created_at timestamptz not null default now()
);
create index on marketing.eventos_lead (channel, created_at);

create table marketing.conversas_dm (
  id text primary key default gen_random_uuid()::text,
  sender_handle text not null unique,
  audience_profile text not null default 'CLIENTE_FINAL',
  human_takeover boolean not null default false,
  handoff_reason text,
  last_message_preview text,
  updated_at timestamptz not null default now()
);
create trigger trg_conversas_dm_upd before update on marketing.conversas_dm
  for each row execute function marketing.set_updated_at();

create table marketing.concorrentes (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  market_category text not null,
  neighborhood text,
  strengths text not null,
  limitations_vs_dluxo text not null,
  typical_price_delta_pct numeric(6,3) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ===== comercial =====
create table comercial.clientes (
  id text primary key default gen_random_uuid()::text,
  google_id text unique,
  name text not null,
  email text not null unique,
  whatsapp_phone text not null unique,
  whatsapp_verified boolean not null default false,
  role text not null default 'CLIENT',
  last_quota_used_at timestamptz,
  quota_override boolean not null default false,
  created_at timestamptz not null default now()
);

create table comercial.regioes_atendidas (
  id text primary key default gen_random_uuid()::text,
  label text not null,
  city text not null,
  uf text not null default 'BA',
  cep_start text not null,
  cep_end text not null,
  regional_multiplier numeric(6,3) not null default 1.0,
  is_active boolean not null default true
);

create table comercial.config_precos (
  id text primary key default gen_random_uuid()::text,
  label text not null,
  m2_marcenaria_simples numeric(12,2) not null,
  m2_marcenaria_media numeric(12,2) not null,
  m2_dluxo_alto_padrao numeric(12,2) not null,
  m2_loja_modulado_padrao numeric(12,2) not null,
  m2_loja_modulado_alto_padrao numeric(12,2) not null,
  band_spread_pct numeric(6,3) not null default 0.12,
  useful_sheet_area_m2 numeric(6,2) not null default 4.90,
  max_file_size_mb int not null default 10,
  max_pdf_pages_per_room int not null default 5,
  max_total_pdf_pages int not null default 12,
  google_meet_booking_url text,
  whatsapp_official_number text not null,
  instagram_handle text not null default '@dluxomoveisplanejados',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table comercial.catalogo_fornecedores (
  id text primary key default gen_random_uuid()::text,
  category text not null,
  brand text not null,
  model_name text not null,
  tier text not null,
  technical_summary text not null,
  application_hint text not null,
  calcme_material_name text,
  calcme_unit text,
  is_active boolean not null default true
);

create table comercial.diagnosticos (
  id text primary key default gen_random_uuid()::text,
  user_id text not null references comercial.clientes(id),
  obra_cep text not null,
  obra_city text not null,
  obra_neighborhood text,
  construction_stage text not null,
  architect_name text,
  client_notes text,
  lead_source_channel text not null default 'DIRETO_SITE',
  referring_architect text,
  whatsapp_human_eval_opt_in boolean not null default false,
  status text not null default 'COMPLETED',
  created_at timestamptz not null default now()
);
create index on comercial.diagnosticos (user_id);

create table comercial.ambientes_analisados (
  id text primary key default gen_random_uuid()::text,
  session_id text not null references comercial.diagnosticos(id) on delete cascade,
  room_order int not null,
  room_type text not null,
  room_name text not null,
  uploaded_files_json jsonb not null default '[]'::jsonb,
  user_anchor_meters numeric(8,3),
  scale_confidence numeric(4,3) not null default 0.92,
  equivalent_area_m2 numeric(10,3) not null default 0,
  complexity_factor numeric(6,3) not null default 1.0,
  interactive_report_json jsonb not null default '{}'::jsonb,
  backstage_calcme_items_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index on comercial.ambientes_analisados (session_id);

create table comercial.reunioes (
  id text primary key default gen_random_uuid()::text,
  user_id text references comercial.clientes(id),
  client_name text not null,
  client_whatsapp text not null,
  client_email text not null,
  obra_neighborhood text,
  construction_stage text not null,
  preferred_date text not null,
  preferred_slot text not null,
  topic text not null,
  lead_source_channel text not null default 'DIRETO_SITE',
  meet_room_url text,
  status text not null default 'CONFIRMED',
  created_at timestamptz not null default now()
);
create index on comercial.reunioes (user_id);

create table comercial.uso_orcamento (
  id text primary key default gen_random_uuid()::text,
  tipo text not null,
  chave text not null,
  criado_em timestamptz not null default now()
);
create index on comercial.uso_orcamento (tipo, chave, criado_em);

-- RLS ligado e sem policies = só o servidor (conexão direta / service role) acessa
alter table marketing.conteudo_site         enable row level security;
alter table marketing.posts_instagram       enable row level security;
alter table marketing.eventos_lead          enable row level security;
alter table marketing.conversas_dm          enable row level security;
alter table marketing.concorrentes          enable row level security;
alter table comercial.clientes              enable row level security;
alter table comercial.regioes_atendidas     enable row level security;
alter table comercial.config_precos         enable row level security;
alter table comercial.catalogo_fornecedores enable row level security;
alter table comercial.diagnosticos          enable row level security;
alter table comercial.ambientes_analisados  enable row level security;
alter table comercial.reunioes              enable row level security;
alter table comercial.uso_orcamento         enable row level security;

revoke all on schema marketing, comercial, producao, financeiro from anon, authenticated;
