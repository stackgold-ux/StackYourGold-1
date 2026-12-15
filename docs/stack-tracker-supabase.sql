-- My Stack tracker — Supabase setup (one time, ~10 minutes)
-- 1. Create a free project at supabase.com
-- 2. SQL Editor -> paste this file -> Run
-- 3. Authentication -> Providers -> Email: enable (magic link is default)
-- 4. Authentication -> URL Configuration: Site URL = https://stackyourgold.com
--    Redirect URLs add: https://stackyourgold.com/#worth
-- 5. Project Settings -> API: copy Project URL + anon public key into Vercel env:
--    VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY  (then redeploy / promote)
-- The anon key is safe in the browser: row-level security below means each
-- logged-in stacker can only read/write their own rows.

create table public.stack_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  metal text not null check (metal in ('gold','silver','platinum','copper')),
  oz numeric not null check (oz > 0),
  qty integer not null default 1 check (qty > 0),
  cost numeric not null default 0 check (cost >= 0),
  created_at timestamptz not null default now()
);

alter table public.stack_items enable row level security;

create policy "stackers read own stack"   on public.stack_items for select using (auth.uid() = user_id);
create policy "stackers add own stack"    on public.stack_items for insert with check (auth.uid() = user_id);
create policy "stackers update own stack" on public.stack_items for update using (auth.uid() = user_id);
create policy "stackers delete own stack" on public.stack_items for delete using (auth.uid() = user_id);
