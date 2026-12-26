create table if not exists orders (
  id text primary key,
  order_number text not null unique,
  created_at timestamptz not null default now(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  trade text not null,
  lock_mode text not null,
  items_json text not null,
  subtotal_cents integer not null,
  notes text not null default '',
  status text not null default 'received'
);

create table if not exists sample_requests (
  id text primary key,
  created_at timestamptz not null default now(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  trade text not null,
  county_id text not null,
  county_label text not null,
  status text not null default 'received'
);

create table if not exists inventory_requests (
  id text primary key,
  created_at timestamptz not null default now(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  trade text not null,
  county_id text not null,
  county_label text not null,
  notes text not null default '',
  status text not null default 'received'
);

create table if not exists seller_sessions (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists orders_created_at_idx on orders (created_at desc);
create index if not exists sample_requests_created_at_idx on sample_requests (created_at desc);
create index if not exists inventory_requests_created_at_idx on inventory_requests (created_at desc);
