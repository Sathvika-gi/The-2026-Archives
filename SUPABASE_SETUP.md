# Supabase Live Setup (2 Minutes)

Follow these 3 quick steps so photos, videos, and text uploaded from `/admin_newyear` on your phone appear live for everyone — while **only you** can edit or upload:

## 1. Create a Free Supabase Project & Admin User
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **Authentication → Users → Add user** and create your admin login (email + password) that you will use to sign in at `/admin_newyear`.
3. Open **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)

## 2. Run This SQL Once (SQL Editor → New Query)
Paste and run this in your Supabase **SQL Editor**. Public visitors can **read** everything, while only **authenticated** users (you) can upload, edit, or delete:

```sql
-- 1. Table for all text, captions, monthly highlights, letter & media URLs
create table if not exists public.archive_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.archive_state enable row level security;

create policy "Public read archive_state"
  on public.archive_state for select
  using (true);

create policy "Authenticated insert archive_state"
  on public.archive_state for insert
  to authenticated
  with check (true);

create policy "Authenticated update archive_state"
  on public.archive_state for update
  to authenticated
  using (true);

create policy "Authenticated delete archive_state"
  on public.archive_state for delete
  to authenticated
  using (true);

-- 2. Public Storage Bucket for photos & videos (writes restricted to authenticated)
insert into storage.buckets (id, name, public)
values ('archive-media', 'archive-media', true)
on conflict (id) do nothing;

create policy "Public read archive-media"
  on storage.objects for select
  using (bucket_id = 'archive-media');

create policy "Authenticated upload archive-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'archive-media');

create policy "Authenticated update archive-media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'archive-media');

create policy "Authenticated delete archive-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'archive-media');
```

## 3. Add Environment Variables
- **Locally**: Create a `.env` file in the project root with:
  ```env
  VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
  VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
  ```
- **When deploying (Vercel / Netlify / Cloudflare Pages)**: Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your project's **Environment Variables** settings, then deploy!
