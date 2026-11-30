create table if not exists products (
  id serial primary key,
  name text not null,
  material text not null default '',
  price int not null check (price >= 0),
  stock int not null default 0,
  shape text not null default 'box',
  color text not null default '#e8b9cf',
  image_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id serial primary key,
  name text not null,
  phone text not null,
  address text not null,
  city text not null,
  notes text not null default '',
  items jsonb not null,
  subtotal int not null,
  shipping int not null,
  total int not null,
  payment_method text not null check (payment_method in ('cod', 'card')),
  payment_status text not null default 'pending',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

-- Starter products (only inserted when the table is empty). Edit or delete them from /admin.
insert into products (name, material, price, stock, shape, color)
select * from (values
  ('The Mini Box', 'Blush leather, gold clasp', 1850, 10, 'box', '#e8b9cf'),
  ('The Everyday Tote', 'Rose suede, fits a laptop', 2400, 10, 'tote', '#cf8fae'),
  ('The Hobo', 'Berry leather, shoulder strap', 2150, 10, 'hobo', '#9c4f73'),
  ('The Bucket', 'Ivory leather, drawstring top', 1950, 10, 'bucket', '#f4ece6')
) as v(name, material, price, stock, shape, color)
where not exists (select 1 from products);
