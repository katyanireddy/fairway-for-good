-- ============================================================
-- FAIRWAY FOR GOOD — Supabase Schema
-- Supabase SQL Editor mein paste karke Run karo
-- ============================================================

-- ─── EXTENSIONS ───
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLE 1: CHARITIES
-- (Users se pehle banao — foreign key dependency hai)
-- ============================================================
create table public.charities (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  category    text not null,           -- 'Environment', 'Health', 'Youth', etc.
  description text,
  image_url   text,
  website     text,
  is_featured boolean default false,
  is_active   boolean default true,
  created_at  timestamptz default now()
);

-- Seed: kuch sample charities daalo
insert into public.charities (name, category, description, is_featured) values
  ('Woodland Trust',          'Environment',  'Protecting and restoring UK woodland.', true),
  ('Youth Sport Trust',       'Youth',        'Empowering young people through sport.', false),
  ('British Heart Foundation','Health',       'Fighting heart and circulatory diseases.', false),
  ('Cancer Research UK',      'Health',       'Life-saving cancer research.', false),
  ('Shelter',                 'Community',    'Fighting homelessness and bad housing.', false);

-- ============================================================
-- TABLE 2: PROFILES
-- (Supabase auth.users ke saath linked — 1:1 relationship)
-- ============================================================
create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  full_name        text,
  email            text,
  avatar_url       text,
  charity_id       uuid references public.charities(id),
  charity_pct      integer default 10 check (charity_pct between 10 and 100),
  role             text default 'subscriber' check (role in ('subscriber', 'admin')),
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

-- ============================================================
-- TABLE 3: SUBSCRIPTIONS
-- ============================================================
create table public.subscriptions (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid not null references public.profiles(id) on delete cascade,
  plan                text not null check (plan in ('monthly', 'yearly')),
  status              text not null default 'active' check (status in ('active', 'cancelled', 'lapsed', 'trialing')),
  stripe_customer_id  text,
  stripe_sub_id       text,
  amount_pence        integer,           -- 900 = £9, 7900 = £79
  current_period_start timestamptz,
  current_period_end   timestamptz,
  cancelled_at        timestamptz,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

-- ============================================================
-- TABLE 4: SCORES
-- (Rolling 5-score ledger per user)
-- ============================================================
create table public.scores (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  score       integer not null check (score between 1 and 45),
  played_at   date not null,
  created_at  timestamptz default now()
);

-- ============================================================
-- TABLE 5: DRAWS
-- (Monthly draw records — admin creates these)
-- ============================================================
create table public.draws (
  id              uuid primary key default uuid_generate_v4(),
  month           text not null,               -- e.g. '2026-03'
  drawn_numbers   integer[] not null,           -- e.g. {34, 12, 7, 28, 41}
  draw_mode       text default 'random' check (draw_mode in ('random', 'algorithmic')),
  status          text default 'pending' check (status in ('pending', 'simulated', 'published')),
  total_pool      numeric(10,2) default 0,
  jackpot_amount  numeric(10,2) default 0,
  match4_amount   numeric(10,2) default 0,
  match3_amount   numeric(10,2) default 0,
  jackpot_rollover boolean default false,
  published_at    timestamptz,
  created_at      timestamptz default now()
);

-- ============================================================
-- TABLE 6: DRAW ENTRIES
-- (Each user's result for a given draw)
-- ============================================================
create table public.draw_entries (
  id              uuid primary key default uuid_generate_v4(),
  draw_id         uuid not null references public.draws(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  user_scores     integer[] not null,           -- snapshot of user's 5 scores at draw time
  matched_numbers integer[],                    -- which numbers matched
  match_count     integer default 0,
  prize_amount    numeric(10,2) default 0,
  payment_status  text default 'none' check (payment_status in ('none', 'pending', 'paid')),
  proof_url       text,                          -- winner uploads screenshot here
  verified_at     timestamptz,
  paid_at         timestamptz,
  created_at      timestamptz default now(),
  unique(draw_id, user_id)
);

-- ============================================================
-- TABLE 7: CHARITY CONTRIBUTIONS
-- (Track how much each user has donated)
-- ============================================================
create table public.charity_contributions (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  charity_id     uuid not null references public.charities(id),
  amount_pence   integer not null,
  month          text not null,              -- '2026-03'
  created_at     timestamptz default now()
);

-- ============================================================
-- INDEXES (Query performance ke liye)
-- ============================================================
create index on public.scores (user_id, played_at desc);
create index on public.subscriptions (user_id, status);
create index on public.draw_entries (draw_id, user_id);
create index on public.draw_entries (user_id, prize_amount desc);
create index on public.charity_contributions (user_id, month);

-- ============================================================
-- FUNCTION: Auto-limit scores to latest 5 per user
-- Jab 6th score aaye — oldest automatically delete ho jaata hai
-- ============================================================
create or replace function enforce_rolling_5_scores()
returns trigger as $$
begin
  delete from public.scores
  where id in (
    select id from public.scores
    where user_id = new.user_id
    order by played_at desc
    offset 5
  );
  return new;
end;
$$ language plpgsql;

create trigger rolling_scores_trigger
after insert on public.scores
for each row execute function enforce_rolling_5_scores();

-- ============================================================
-- FUNCTION: Auto-create profile on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — Production security
-- ============================================================

-- Profiles: user apna hi record dekhe
alter table public.profiles enable row level security;
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles"
  on public.profiles for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Scores: user apne hi scores manage kare
alter table public.scores enable row level security;
create policy "Users can manage own scores"
  on public.scores for all using (auth.uid() = user_id);
create policy "Admins can manage all scores"
  on public.scores for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Subscriptions: user apna hi dekhe
alter table public.subscriptions enable row level security;
create policy "Users can view own subscription"
  on public.subscriptions for select using (auth.uid() = user_id);
create policy "Admins can manage all subscriptions"
  on public.subscriptions for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Draws: sabko read access, sirf admin write
alter table public.draws enable row level security;
create policy "Anyone can view published draws"
  on public.draws for select using (status = 'published');
create policy "Admins can manage draws"
  on public.draws for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Draw entries: user apna result dekhe
alter table public.draw_entries enable row level security;
create policy "Users can view own draw entries"
  on public.draw_entries for select using (auth.uid() = user_id);
create policy "Admins can manage all draw entries"
  on public.draw_entries for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Charities: sabko read, admin write
alter table public.charities enable row level security;
create policy "Anyone can view active charities"
  on public.charities for select using (is_active = true);
create policy "Admins can manage charities"
  on public.charities for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- DONE! Supabase SQL Editor mein yeh sab run karo.
-- ============================================================