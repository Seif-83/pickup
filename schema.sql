create table if not exists orders (
  id text primary key,
  item text not null default 'طلب',
  name text not null default '',
  table_num text not null default '',
  status text not null default 'received' check (status in ('received','preparing','ready','done')),
  code text not null,
  sub jsonb,
  created timestamptz not null default now()
);
alter table orders add column if not exists table_num text not null default '';
-- No public policies: only the server (service role key) reads or writes.
alter table orders enable row level security;
