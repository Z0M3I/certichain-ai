-- CertiChain AI — initial schema
-- Run this in Supabase Studio → SQL Editor, or with `supabase db push`.
--
-- Security model:
--   * Row Level Security is enabled and NO policies are defined.
--   * All reads/writes go through the Next.js server using the service role key.
--   * The anon/public key cannot query this table directly.
--   * The server never returns holder_email to public consumers.

create extension if not exists pgcrypto;

create table if not exists public.certificates (
  id                uuid primary key default gen_random_uuid(),
  certificate_id    text not null unique,
  sha256            char(64) not null unique,
  holder_name       text not null,
  holder_email      text,
  institution       text not null,
  program           text not null,
  grade             text,
  issued_at         timestamptz not null,
  expires_at        timestamptz,
  status            text not null default 'active'
                    check (status in ('active', 'revoked', 'expired')),
  issuer_name       text not null,
  solana_signature  text,
  solana_slot       bigint,
  solana_network    text not null default 'devnet'
                    check (solana_network in ('devnet', 'mainnet-beta', 'simulated')),
  metadata          jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint certificates_sha256_format check (sha256 ~ '^[a-f0-9]{64}$'),
  constraint certificates_certificate_id_format check (certificate_id ~ '^CC-[0-9]{4}-[A-Z0-9]{4,16}$'),
  constraint certificates_expiry_after_issue check (expires_at is null or expires_at > issued_at)
);

create index if not exists certificates_created_at_idx
  on public.certificates (created_at desc);

create index if not exists certificates_status_idx
  on public.certificates (status);

create index if not exists certificates_institution_idx
  on public.certificates (institution);

create index if not exists certificates_solana_signature_idx
  on public.certificates (solana_signature)
  where solana_signature is not null;

-- Keep updated_at accurate without trusting the application.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists certificates_set_updated_at on public.certificates;
create trigger certificates_set_updated_at
  before update on public.certificates
  for each row execute function public.set_updated_at();

alter table public.certificates enable row level security;

-- Intentionally no policies: service role only.

comment on table public.certificates is
  'Issued academic credentials and their Solana anchoring proof. Managed server-side only.';
comment on column public.certificates.sha256 is
  'SHA-256 of the original document. The document itself is never stored.';
comment on column public.certificates.solana_signature is
  'Signature of the Memo transaction that anchors certificate_id + sha256.';
