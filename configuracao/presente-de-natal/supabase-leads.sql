-- Presente de Natal 2026: captura de leads no Supabase (projeto Sampa-Campanhas)
-- A página grava com a chave pública (anon). A política só permite INSERIR: ninguém lê a lista pelo navegador.
create table if not exists public.presente_natal_leads (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  nome          text not null check (char_length(nome) between 5 and 120),
  nasc          date not null check (nasc between date '1900-01-01' and current_date),
  email         text not null check (char_length(email) <= 160 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  email_norm    text generated always as (lower(trim(email))) stored,
  whatsapp      text check (whatsapp is null or whatsapp ~ '^55[1-9][0-9]9?[0-9]{8}$'),
  aceite        boolean not null check (aceite = true),
  codigo        text,
  origem        text check (char_length(origem) <= 300),
  campanha      text check (char_length(campanha) <= 150),
  email_enviado boolean not null default false,
  constraint presente_natal_leads_email_uq unique (email_norm)
);

alter table public.presente_natal_leads enable row level security;

drop policy if exists "anon pode inserir lead" on public.presente_natal_leads;
create policy "anon pode inserir lead" on public.presente_natal_leads
  for insert to anon, authenticated with check (aceite = true and whatsapp is not null);

revoke all on public.presente_natal_leads from anon, authenticated;
grant insert on public.presente_natal_leads to anon, authenticated;
