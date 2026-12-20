create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('sales', 'leader')),
  slug text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  whatsapp text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint sales_identity_required check (
    role = 'leader' or (slug is not null and whatsapp is not null)
  )
);

create table public.products (
    id uuid primary key default gen_random_uuid(),

    name varchar(150) not null,
    category varchar(20) not null,
    speed_mbps integer not null,

    price numeric(12,2) not null,
    original_price numeric(12,2),
    monthly_saving numeric(12,2),
    billing_type varchar(30),
    promo_label varchar(50),

    installation_fee numeric(12,2),
    installation_free boolean default false,

    bonuses jsonb default '[]'::jsonb,
    addons jsonb default '[]'::jsonb,
    tax_included boolean,
    promo_valid_until date,

    description text,
    is_active boolean default true,

    created_at timestamptz default now(),
    updated_at timestamptz default now(),

    constraint valid_category
      check (category in ('FTTH', 'FWA', 'COMBO'))
);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  sales_id uuid not null references public.profiles(id) on delete restrict,
  name text not null,
  nik text not null,
  birth_date date not null,
  email text not null,
  phone text not null,
  phone_secondary text,
  address text not null,
  package_id uuid references public.products(id) on delete set null,
  status text not null default 'baru' check (
    status in ('baru', 'dihubungi', 'tertarik', 'proses', 'berhasil', 'tidak_jadi')
  ),
  consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lead_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  from_status text,
  to_status text not null,
  note text,
  created_at timestamptz not null default now()
);

create index leads_sales_id_created_at_idx on public.leads (sales_id, created_at desc);
create index lead_events_lead_id_created_at_idx on public.lead_events (lead_id, created_at desc);

create or replace function public.is_leader()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'leader' and active = true
  );
$$;

create or replace function public.get_public_sales(p_slug text)
returns table (id uuid, full_name text, slug text, whatsapp text)
language sql
security definer
set search_path = public
as $$
  select id, full_name, slug, whatsapp
  from public.profiles
  where role = 'sales' and active = true and slug = p_slug
  limit 1;
$$;

grant execute on function public.is_leader() to authenticated, anon;
grant execute on function public.get_public_sales(text) to authenticated, anon;

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.leads enable row level security;
alter table public.lead_events enable row level security;

create policy profiles_read on public.profiles
  for select to authenticated using (true);

create policy profiles_insert on public.profiles
  for insert to authenticated with check (public.is_leader());

create policy profiles_update on public.profiles
  for update to authenticated using (public.is_leader()) with check (public.is_leader());

create policy profiles_delete on public.profiles
  for delete to authenticated using (public.is_leader());

create policy products_read on public.products
  for select to anon, authenticated using (true);

create policy products_insert on public.products
  for insert to authenticated with check (public.is_leader());

create policy products_update on public.products
  for update to authenticated using (public.is_leader()) with check (public.is_leader());

create policy products_delete on public.products
  for delete to authenticated using (public.is_leader());

create policy leads_read on public.leads
  for select to authenticated using (sales_id = auth.uid() or public.is_leader());

create policy leads_update on public.leads
  for update to authenticated
  using (sales_id = auth.uid() or public.is_leader())
  with check (sales_id = auth.uid() or public.is_leader());

create policy leads_delete on public.leads
  for delete to authenticated using (public.is_leader());

create policy lead_events_read on public.lead_events
  for select to authenticated using (
    exists (
      select 1 from public.leads l
      where l.id = lead_id and (l.sales_id = auth.uid() or public.is_leader())
    )
  );

create policy lead_events_insert on public.lead_events
  for insert to authenticated with check (
    exists (
      select 1 from public.leads l
      where l.id = lead_id and (l.sales_id = auth.uid() or public.is_leader())
    )
  );

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;

insert into public.products (
    name,
    category,
    speed_mbps,
    price,
    billing_type,
    promo_label,
    installation_fee,
    installation_free,
    bonuses,
    description
)
values
-- FTTH
(
    'XL HOME FTTH 20 Mbps',
    'FTTH',
    20,
    205350,
    NULL,
    NULL,
    100000,
    FALSE,
    '[]',
    'Internet Fiber Optic untuk rumah'
),
(
    'XL HOME FTTH 250 Mbps',
    'FTTH',
    250,
    254190,
    NULL,
    NULL,
    0,
    TRUE,
    '[]',
    'Internet Fiber Optic untuk rumah'
),
(
    'XL HOME FTTH 300 Mbps',
    'FTTH',
    300,
    265290,
    NULL,
    NULL,
    0,
    TRUE,
    '[]',
    'Internet Fiber Optic untuk rumah'
),
(
    'XL HOME FTTH 400 Mbps',
    'FTTH',
    400,
    331890,
    NULL,
    NULL,
    0,
    TRUE,
    '[]',
    'Internet Fiber Optic untuk rumah'
),
(
    'XL HOME FTTH 500 Mbps',
    'FTTH',
    500,
    442890,
    NULL,
    NULL,
    0,
    TRUE,
    '[]',
    'Internet Fiber Optic untuk rumah'
),

-- FWA
(
    'XL HOME FWA 100 Mbps Bulanan',
    'FWA',
    100,
    243000,
    'monthly',
    NULL,
    0,
    TRUE,
    '[]',
    'Internet tanpa kabel, jangkauan lebih luas'
),
(
    'XL HOME FWA 50 Mbps',
    'FWA',
    50,
    721500,
    'pay_3_get_4',
    'Pay 3 Get 4',
    NULL,
    FALSE,
    '["Gratis Vidio Lite", "Gratis Catchplay+"]',
    'Internet tanpa kabel, jangkauan lebih luas'
),
(
    'XL HOME FWA 100 Mbps Pay 3 Get 4',
    'FWA',
    100,
    877000,
    'pay_3_get_4',
    'Pay 3 Get 4',
    NULL,
    FALSE,
    '["Gratis Vidio Lite", "Gratis Catchplay+"]',
    'Internet tanpa kabel, jangkauan lebih luas'
),
(
    'XL HOME FWA 100 Mbps Pay 3 Get 3',
    'FWA',
    100,
    721500,
    'pay_3_get_3',
    'Pay 3 Get 3',
    NULL,
    FALSE,
    '["Gratis Vidio Lite", "Gratis Catchplay+"]',
    'Internet tanpa kabel, jangkauan lebih luas'
);

insert into public.products (
    name,
    category,
    speed_mbps,
    price,
    original_price,
    monthly_saving,
    billing_type,
    promo_label,
    installation_fee,
    installation_free,
    bonuses,
    addons,
    tax_included,
    promo_valid_until,
    description
)
values
(
    'XL HOME COMBO 50 Mbps + PRIO 80GB',
    'COMBO',
    50,
    239000,
    299000,
    60000,
    'monthly',
    'XL HOME COMBO',
    NULL,
    FALSE,
    '[
      "Unlimited telepon XL/AXIS/SMARTFREN",
      "Google Cloud 400GB selama 6 bulan",
      "Google Gemini selama 6 bulan"
    ]',
    '[
      {
        "description": "Tambah Rp40.000 untuk mendapatkan 2 nomor XL Prioritas"
      }
    ]',
    FALSE,
    '2027-01-16',
    'Internet rumah 50 Mbps dan XL Prioritas PRIO 80GB, 1 nomor XL Prioritas.'
),
(
    'XL HOME COMBO 50 Mbps + ULTRA 5G+',
    'COMBO',
    50,
    289000,
    399000,
    110000,
    'monthly',
    'XL HOME COMBO',
    NULL,
    FALSE,
    '[
      "Unlimited telepon XL/AXIS/SMARTFREN",
      "Google Cloud 400GB selama 6 bulan",
      "Google Gemini selama 6 bulan"
    ]',
    '[
      {
        "description": "Tambah Rp60.000 untuk mendapatkan 2 nomor XL Prioritas"
      }
    ]',
    FALSE,
    '2027-01-16',
    'Internet rumah 50 Mbps dan XL Prioritas ULTRA 5G+, unlimited, 1 nomor XL Prioritas, 5GB Instant Roaming dan roaming di 9 negara.'
),
(
    'XL HOME COMBO 100 Mbps + ULTRA 5G+',
    'COMBO',
    100,
    369000,
    619000,
    250000,
    'monthly',
    'XL HOME COMBO',
    NULL,
    FALSE,
    '[
      "Unlimited telepon XL/AXIS/SMARTFREN",
      "Google Cloud 400GB selama 6 bulan",
      "Google Gemini selama 6 bulan"
    ]',
    '[
      {
        "description": "Tambah Rp20.000 untuk mendapatkan 3 nomor XL Prioritas"
      }
    ]',
    FALSE,
    '2027-01-16',
    'Internet rumah 100 Mbps dan XL Prioritas ULTRA 5G+, unlimited, 2 nomor XL Prioritas, 5GB Instant Roaming dan roaming di 9 negara.'
);
