-- Kalaa Vastra — Supabase PostgreSQL Schema
-- Run this SQL in your Supabase project's SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Real Photos table (stores verified store & product photography)
create table if not exists public.real_photos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  category text not null check (category in ('Kids Wear', 'Designer Blouses', 'Bridal Wear', 'Lehenga Collection', 'Gowns & Party Wear', 'Traditional Ethnic Wear', 'Embroidery & Handwork')),
  caption text not null default '' check (char_length(caption) <= 300),
  image_url text not null,
  source text not null default 'owner_upload' check (source in ('owner_upload', 'google_maps')),
  is_hero boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Visit Inquiries table (stores guest visit & consultation requests)
create table if not exists public.visit_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  contact text not null check (char_length(contact) between 5 and 160),
  interest text not null check (char_length(interest) between 2 and 120),
  preferred_date text,
  message text not null default '' check (char_length(message) <= 1000),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (backend Express uses service_role key)
alter table public.real_photos enable row level security;
alter table public.visit_inquiries enable row level security;

-- Optional public read policy for real_photos
drop policy if exists "Public can read real photos" on public.real_photos;
create policy "Public can read real photos"
  on public.real_photos
  for select
  to anon, authenticated
  using (true);

-- Optional Storage Bucket for uploaded real photos
insert into storage.buckets (id, name, public)
values ('kalaa-vastra-photos', 'kalaa-vastra-photos', true)
on conflict (id) do nothing;
