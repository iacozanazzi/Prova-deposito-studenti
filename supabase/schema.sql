-- ============================================================
-- Deposito Studenti — Supabase Schema
-- Run this in the Supabase SQL editor (project > SQL editor)
-- ============================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================
-- TABLES
-- ============================================================

-- Cities where the service operates
create table if not exists public.cities (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null unique,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- User profiles (extends auth.users)
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  role       text not null default 'student' check (role in ('student', 'manager', 'admin')),
  full_name  text not null default '',
  phone      text,
  city_id    uuid references public.cities(id),   -- null for students
  created_at timestamptz not null default now()
);

-- Physical pickup locations per city (residences, portinerie)
create table if not exists public.pickup_points (
  id         uuid primary key default gen_random_uuid(),
  city_id    uuid not null references public.cities(id) on delete cascade,
  name       text not null,
  address    text not null,
  notes      text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- Available pickup date/time slots per pickup point (created by managers)
create table if not exists public.pickup_dates (
  id               uuid primary key default gen_random_uuid(),
  pickup_point_id  uuid not null references public.pickup_points(id) on delete cascade,
  date             date not null,
  time_slot_start  time not null,
  time_slot_end    time not null,
  max_capacity     integer not null default 20,
  booked_count     integer not null default 0,
  is_active        boolean not null default true,
  created_at       timestamptz not null default now(),
  unique(pickup_point_id, date)
);

-- Delivery date windows per city (September, set by managers)
create table if not exists public.delivery_dates (
  id         uuid primary key default gen_random_uuid(),
  city_id    uuid not null references public.cities(id) on delete cascade,
  date       date not null,
  notes      text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- Discount / promo codes
create table if not exists public.discount_codes (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique,
  discount_type  text not null check (discount_type in ('percent', 'fixed')),
  discount_value numeric(8,2) not null,
  max_uses       integer,       -- null = unlimited
  used_count     integer not null default 0,
  valid_from     date,
  valid_until    date,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now()
);

-- Orders (one per booking session)
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  student_id        uuid not null references public.profiles(id) on delete cascade,
  city_id           uuid not null references public.cities(id),
  pickup_point_id   uuid not null references public.pickup_points(id),
  pickup_date_id    uuid not null references public.pickup_dates(id),
  delivery_date_id  uuid references public.delivery_dates(id),
  discount_code_id  uuid references public.discount_codes(id),
  status            text not null default 'booked' check (
                      status in ('booked', 'picked_up', 'in_storage', 'out_for_delivery', 'delivered', 'cancelled')
                    ),
  total_price       numeric(8,2) not null,
  manager_earnings  numeric(8,2) not null,
  discount_amount   numeric(8,2) not null default 0,
  student_notes     text,
  manager_notes     text,
  paid_at           timestamptz null,
  payment_method    text null check (payment_method in ('cash','bank_transfer','paypal','satispay','other')),
  payment_notes     text null,
  paid_by           uuid null references public.profiles(id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  CONSTRAINT payment_fields_consistent CHECK (
    (paid_at IS NULL) = (payment_method IS NULL)
  )
);

-- Individual boxes within an order
create table if not exists public.order_items (
  id                     uuid primary key default gen_random_uuid(),
  order_id               uuid not null references public.orders(id) on delete cascade,
  box_size               text not null check (box_size in ('small', 'medium', 'large')),
  quantity               integer not null check (quantity > 0),
  unit_price             numeric(8,2) not null,
  unit_manager_earnings  numeric(8,2) not null
);

-- In-app messages between student and manager (per order)
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  sender_id   uuid not null references public.profiles(id) on delete cascade,
  body        text not null,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Audit trail for order status changes (populated by trigger only)
create table if not exists public.order_status_history (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  old_status  text,
  new_status  text not null,
  changed_by  uuid references public.profiles(id) on delete set null,
  changed_at  timestamptz not null default now()
);

-- ============================================================
-- INDEXES
-- ============================================================

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_city_id on public.profiles(city_id);
create index if not exists idx_pickup_points_city_id on public.pickup_points(city_id);
create index if not exists idx_pickup_dates_pickup_point_id on public.pickup_dates(pickup_point_id);
create index if not exists idx_pickup_dates_date on public.pickup_dates(date);
create index if not exists idx_delivery_dates_city_id on public.delivery_dates(city_id);
create index if not exists idx_orders_student_id on public.orders(student_id);
create index if not exists idx_orders_city_id on public.orders(city_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_pickup_date_id on public.orders(pickup_date_id);
create index if not exists idx_orders_paid_at on public.orders(paid_at) where paid_at is not null;
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_messages_order_id on public.messages(order_id);
create index if not exists idx_messages_sender_id on public.messages(sender_id);
create index if not exists idx_order_status_history_order_id on public.order_status_history(order_id);

-- ============================================================
-- TRIGGERS & FUNCTIONS
-- ============================================================

-- 1. Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'student'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Auto-update orders.updated_at on any update
create or replace function public.update_orders_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at
  before update on public.orders
  for each row execute procedure public.update_orders_updated_at();

-- 3. Log status changes to order_status_history
create or replace function public.log_order_status_change()
returns trigger
language plpgsql
security definer
as $$
begin
  if old.status is distinct from new.status then
    insert into public.order_status_history (order_id, old_status, new_status, changed_by)
    values (new.id, old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;

drop trigger if exists log_status_change on public.orders;
create trigger log_status_change
  after update on public.orders
  for each row execute procedure public.log_order_status_change();

-- 4. Increment booked_count when order created
create or replace function public.increment_pickup_capacity()
returns trigger
language plpgsql
security definer
as $$
begin
  update public.pickup_dates
  set booked_count = booked_count + 1
  where id = new.pickup_date_id;
  return new;
end;
$$;

drop trigger if exists order_increment_capacity on public.orders;
create trigger order_increment_capacity
  after insert on public.orders
  for each row execute procedure public.increment_pickup_capacity();

-- 5. Decrement booked_count when order cancelled
create or replace function public.decrement_pickup_capacity()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.status = 'cancelled' and old.status != 'cancelled' then
    update public.pickup_dates
    set booked_count = greatest(booked_count - 1, 0)
    where id = new.pickup_date_id;
  end if;
  return new;
end;
$$;

drop trigger if exists order_decrement_capacity on public.orders;
create trigger order_decrement_capacity
  after update on public.orders
  for each row execute procedure public.decrement_pickup_capacity();

-- ============================================================
-- RPC: Create order atomically (called from server action)
-- ============================================================

create or replace function public.create_order(
  p_student_id       uuid,
  p_city_id          uuid,
  p_pickup_point_id  uuid,
  p_pickup_date_id   uuid,
  p_delivery_date_id uuid,
  p_discount_code_id uuid,
  p_total_price      numeric,
  p_manager_earnings numeric,
  p_discount_amount  numeric,
  p_student_notes    text,
  p_items            jsonb   -- [{box_size, quantity, unit_price, unit_manager_earnings}]
)
returns uuid
language plpgsql
security definer
as $$
declare
  v_order_id uuid;
  v_item     jsonb;
  v_capacity integer;
  v_booked   integer;
begin
  -- Check capacity
  select max_capacity, booked_count
  into v_capacity, v_booked
  from public.pickup_dates
  where id = p_pickup_date_id;

  if v_booked >= v_capacity then
    raise exception 'pickup_date_full';
  end if;

  -- Create order
  insert into public.orders (
    student_id, city_id, pickup_point_id, pickup_date_id,
    delivery_date_id, discount_code_id,
    total_price, manager_earnings, discount_amount, student_notes
  ) values (
    p_student_id, p_city_id, p_pickup_point_id, p_pickup_date_id,
    p_delivery_date_id, p_discount_code_id,
    p_total_price, p_manager_earnings, p_discount_amount, p_student_notes
  )
  returning id into v_order_id;

  -- Insert items
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    insert into public.order_items (
      order_id, box_size, quantity, unit_price, unit_manager_earnings
    ) values (
      v_order_id,
      v_item->>'box_size',
      (v_item->>'quantity')::integer,
      (v_item->>'unit_price')::numeric,
      (v_item->>'unit_manager_earnings')::numeric
    );
  end loop;

  -- Increment discount code usage if applicable
  if p_discount_code_id is not null then
    update public.discount_codes
    set used_count = used_count + 1
    where id = p_discount_code_id;
  end if;

  return v_order_id;
end;
$$;

-- ============================================================
-- HELPER FUNCTIONS (security definer → bypass RLS when reading
-- the current user's own profile, avoiding infinite recursion)
-- ============================================================

create or replace function public.get_my_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

create or replace function public.get_my_city_id()
returns uuid
language sql
security definer
stable
set search_path = public
as $$
  select city_id from profiles where id = auth.uid();
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.cities enable row level security;
alter table public.pickup_points enable row level security;
alter table public.pickup_dates enable row level security;
alter table public.delivery_dates enable row level security;
alter table public.discount_codes enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.messages enable row level security;
alter table public.order_status_history enable row level security;

-- ---- profiles ----
-- Users can read/update own profile
create policy "profiles: own read" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles: own update" on public.profiles
  for update using (auth.uid() = id);

-- Managers can read profiles of students with orders in their city
create policy "profiles: manager read students" on public.profiles
  for select using (
    get_my_role() = 'manager'
    and role = 'student'
    and exists (
      select 1 from public.orders o
      where o.student_id = profiles.id
        and o.city_id = get_my_city_id()
    )
  );

-- Admins read all
create policy "profiles: admin all" on public.profiles
  for all using (get_my_role() = 'admin');

-- ---- cities ----
create policy "cities: public read active" on public.cities
  for select using (is_active = true);

create policy "cities: admin all" on public.cities
  for all using (get_my_role() = 'admin');

-- ---- pickup_points ----
create policy "pickup_points: public read active" on public.pickup_points
  for select using (is_active = true);

create policy "pickup_points: manager crud own city" on public.pickup_points
  for all using (
    get_my_role() = 'manager' and get_my_city_id() = pickup_points.city_id
  );

create policy "pickup_points: admin all" on public.pickup_points
  for all using (get_my_role() = 'admin');

-- ---- pickup_dates ----
create policy "pickup_dates: public read active future" on public.pickup_dates
  for select using (is_active = true and date >= current_date);

create policy "pickup_dates: manager crud own city" on public.pickup_dates
  for all using (
    get_my_role() = 'manager'
    and exists (
      select 1 from public.pickup_points pp
      where pp.id = pickup_dates.pickup_point_id
        and pp.city_id = get_my_city_id()
    )
  );

create policy "pickup_dates: admin all" on public.pickup_dates
  for all using (get_my_role() = 'admin');

-- ---- delivery_dates ----
create policy "delivery_dates: public read active future" on public.delivery_dates
  for select using (is_active = true and date >= current_date);

create policy "delivery_dates: manager crud own city" on public.delivery_dates
  for all using (
    get_my_role() = 'manager' and get_my_city_id() = delivery_dates.city_id
  );

create policy "delivery_dates: admin all" on public.delivery_dates
  for all using (get_my_role() = 'admin');

-- ---- discount_codes ----
-- Students can select (to validate) but not see all fields — handled at app level
create policy "discount_codes: authenticated read active" on public.discount_codes
  for select using (auth.uid() is not null and is_active = true);

create policy "discount_codes: admin all" on public.discount_codes
  for all using (get_my_role() = 'admin');

create policy "discount_codes: manager read" on public.discount_codes
  for select using (get_my_role() = 'manager');

-- ---- orders ----
create policy "orders: student own read" on public.orders
  for select using (auth.uid() = student_id);

create policy "orders: student own insert" on public.orders
  for insert with check (auth.uid() = student_id);

create policy "orders: student limited update" on public.orders
  for update using (
    auth.uid() = student_id and status = 'booked'
  );

create policy "orders: manager city read" on public.orders
  for select using (
    get_my_role() = 'manager' and get_my_city_id() = orders.city_id
  );

create policy "orders: manager city update" on public.orders
  for update using (
    get_my_role() = 'manager' and get_my_city_id() = orders.city_id
  );

create policy "orders: admin all" on public.orders
  for all using (get_my_role() = 'admin');

-- ---- order_items ----
create policy "order_items: student own read" on public.order_items
  for select using (
    exists (select 1 from public.orders where id = order_items.order_id and student_id = auth.uid())
  );

create policy "order_items: student own insert" on public.order_items
  for insert with check (
    exists (select 1 from public.orders where id = order_items.order_id and student_id = auth.uid())
  );

create policy "order_items: manager city read" on public.order_items
  for select using (
    get_my_role() = 'manager'
    and exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.city_id = get_my_city_id()
    )
  );

create policy "order_items: admin all" on public.order_items
  for all using (get_my_role() = 'admin');

-- ---- messages ----
create policy "messages: student own order" on public.messages
  for all using (
    exists (select 1 from public.orders where id = messages.order_id and student_id = auth.uid())
  );

create policy "messages: manager city" on public.messages
  for all using (
    get_my_role() = 'manager'
    and exists (
      select 1 from public.orders o
      where o.id = messages.order_id and o.city_id = get_my_city_id()
    )
  );

create policy "messages: admin all" on public.messages
  for all using (get_my_role() = 'admin');

-- ---- order_status_history ----
create policy "history: student own read" on public.order_status_history
  for select using (
    exists (select 1 from public.orders where id = order_status_history.order_id and student_id = auth.uid())
  );

create policy "history: manager city read" on public.order_status_history
  for select using (
    get_my_role() = 'manager'
    and exists (
      select 1 from public.orders o
      where o.id = order_status_history.order_id and o.city_id = get_my_city_id()
    )
  );

create policy "history: admin all" on public.order_status_history
  for all using (get_my_role() = 'admin');

-- ============================================================
-- SEED: Initial cities (add yours here)
-- ============================================================

insert into public.cities (name, slug) values
  ('Bologna', 'bologna'),
  ('Padova', 'padova'),
  ('Milano', 'milano'),
  ('Torino', 'torino'),
  ('Firenze', 'firenze')
on conflict (slug) do nothing;

-- ============================================================
-- HELPER: decrement booked_count on cancellation
-- ============================================================

create or replace function public.decrement_booked_count(p_pickup_date_id uuid)
returns void
language sql
security definer
as $$
  update public.pickup_dates
  set booked_count = greatest(0, booked_count - 1)
  where id = p_pickup_date_id;
$$;
