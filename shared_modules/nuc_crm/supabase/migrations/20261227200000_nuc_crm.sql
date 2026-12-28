-- Lead CRM: leads, activity log, outbound messages, reply drafts, settings, documents.
-- Every table is service-role only (RLS on, no client policies); the admin API gates access.

create table if not exists public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  lane text not null default 'contact',
  name text not null default '',
  email text not null default '',
  email_normalized text not null default '',
  company text,
  sender_type text,
  message text not null default '',
  answers jsonb not null default '{}'::jsonb,
  utm jsonb not null default '{}'::jsonb,
  consent_at timestamptz,
  consent_version text,
  stage text not null default 'new',
  size text,
  budget_gap boolean not null default false,
  quote_ref text,
  estimate_path text,
  estimate_email_sent_at timestamptz,
  owner text not null default 'Unassigned',
  next_action_at timestamptz,
  lost_reason text,
  contact_submission_id uuid,
  anonymized_at timestamptz
);

alter table public.crm_leads drop constraint if exists crm_leads_lane_check;
alter table public.crm_leads add constraint crm_leads_lane_check
  check (lane in ('quote', 'partner', 'contact', 'referral'));

alter table public.crm_leads drop constraint if exists crm_leads_stage_check;
alter table public.crm_leads add constraint crm_leads_stage_check
  check (stage in (
    'new', 'replied', 'discovery_call', 'repo_outline',
    'confirmed_quote', 'pilot', 'won', 'lost'
  ));

alter table public.crm_leads drop constraint if exists crm_leads_size_check;
alter table public.crm_leads add constraint crm_leads_size_check
  check (size is null or size in ('S', 'M', 'L', 'XL'));

alter table public.crm_leads drop constraint if exists crm_leads_lost_reason_check;
alter table public.crm_leads add constraint crm_leads_lost_reason_check
  check (
    (stage = 'lost' and lost_reason in (
      'no_budget', 'timing', 'unsupported_stack',
      'chose_another_option', 'no_reply', 'other'
    ))
    or (stage <> 'lost' and lost_reason is null)
  );

create unique index if not exists crm_leads_quote_ref_uidx
  on public.crm_leads (quote_ref) where quote_ref is not null;
create index if not exists crm_leads_created_at_idx
  on public.crm_leads (created_at desc);
create index if not exists crm_leads_stage_idx on public.crm_leads (stage);
create index if not exists crm_leads_email_normalized_idx
  on public.crm_leads (email_normalized);
create index if not exists crm_leads_contact_submission_idx
  on public.crm_leads (contact_submission_id)
  where contact_submission_id is not null;

alter table public.crm_leads enable row level security;

create table if not exists public.crm_quote_reference_counters (
  year integer primary key,
  last_number integer not null
);

alter table public.crm_quote_reference_counters enable row level security;

create or replace function public.crm_allocate_quote_reference()
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  current_year integer := (extract(year from timezone('UTC', now())))::integer;
  allocated integer;
begin
  insert into public.crm_quote_reference_counters (year, last_number)
  values (current_year, 1)
  on conflict (year)
  do update set last_number = public.crm_quote_reference_counters.last_number + 1
  returning last_number into allocated;

  return 'NQ-' || current_year::text || '-' || lpad(allocated::text, 4, '0');
end;
$$;

revoke execute on function public.crm_allocate_quote_reference()
  from public, anon, authenticated;
grant execute on function public.crm_allocate_quote_reference() to service_role;

create table if not exists public.crm_lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.crm_leads (id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  author text not null default 'system',
  created_at timestamptz not null default now()
);

create index if not exists crm_lead_activities_lead_idx
  on public.crm_lead_activities (lead_id, created_at desc);

alter table public.crm_lead_activities enable row level security;

create table if not exists public.crm_outbound_messages (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.crm_leads (id) on delete cascade,
  kind text not null,
  to_email text not null,
  subject text not null,
  body_snapshot text not null,
  attachment_path text,
  status text not null,
  provider_id text,
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  error text
);

alter table public.crm_outbound_messages
  drop constraint if exists crm_outbound_messages_kind_check;
alter table public.crm_outbound_messages
  add constraint crm_outbound_messages_kind_check
  check (kind in ('estimate_email', 'draft_reply'));

alter table public.crm_outbound_messages
  drop constraint if exists crm_outbound_messages_status_check;
alter table public.crm_outbound_messages
  add constraint crm_outbound_messages_status_check
  check (status in ('generated', 'sent', 'failed', 'not_sent'));

create index if not exists crm_outbound_messages_lead_idx
  on public.crm_outbound_messages (lead_id, created_at desc);

alter table public.crm_outbound_messages enable row level security;

create table if not exists public.crm_reply_drafts (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.crm_leads (id) on delete cascade,
  category text not null default 'general_question',
  language text not null default 'en',
  subject text not null default '',
  body text not null default '',
  status text not null default 'draft',
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.crm_reply_drafts
  drop constraint if exists crm_reply_drafts_status_check;
alter table public.crm_reply_drafts
  add constraint crm_reply_drafts_status_check
  check (status in ('draft', 'sent', 'copied', 'discarded', 'failed'));

create index if not exists crm_reply_drafts_lead_idx
  on public.crm_reply_drafts (lead_id, created_at desc);

alter table public.crm_reply_drafts enable row level security;

create table if not exists public.crm_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text
);

alter table public.crm_settings enable row level security;

create table if not exists public.crm_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null,
  description text not null default '',
  storage_path text,
  html_template text,
  placeholders text[] not null default '{}',
  file_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.crm_documents drop constraint if exists crm_documents_kind_check;
alter table public.crm_documents add constraint crm_documents_kind_check
  check (
    (kind = 'pdf' and storage_path is not null)
    or (kind = 'html' and html_template is not null)
  );

create unique index if not exists crm_documents_title_uidx
  on public.crm_documents (title);

alter table public.crm_documents enable row level security;

insert into storage.buckets (id, name, public)
values
  ('crm-documents', 'crm-documents', false),
  ('crm-estimates', 'crm-estimates', false)
on conflict (id) do update set public = excluded.public;
