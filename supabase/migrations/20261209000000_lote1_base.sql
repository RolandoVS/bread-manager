-- Lote 1: base de BreadManager
-- Sucursales, usuarios con rol, catálogo de panes, proveedores y precios.

create extension if not exists pgcrypto;

-- Tipos ---------------------------------------------------------------
create type public.user_role as enum ('staff', 'manager', 'owner');
create type public.bread_unit as enum ('pieza', 'charola');
create type public.bread_category as enum ('pan_caliente', 'pan_frio', 'galletas', 'baguettes', 'otros');
create type public.order_mode as enum ('programado', 'cuando_sea');
create type public.payment_terms as enum ('semanal', 'contra_entrega');

-- Sucursales ----------------------------------------------------------
create table public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text,
  timezone text not null default 'America/Merida',
  count_times time[] not null default array['12:00'::time, '19:30'::time],
  created_at timestamptz not null default now()
);

-- Perfiles (uno por usuario de Supabase Auth) ------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.user_role not null default 'staff',
  branch_id uuid references public.branches (id) on delete set null,
  created_at timestamptz not null default now()
);

-- Panes ---------------------------------------------------------------
create table public.breads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category public.bread_category not null default 'otros',
  unit public.bread_unit not null default 'pieza',
  pieces_per_tray integer check (pieces_per_tray is null or pieces_per_tray > 0),
  par_level integer check (par_level is null or par_level >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index breads_name_key on public.breads (lower(name));

-- Proveedores ---------------------------------------------------------
-- order_mode = 'programado': entrega en delivery_days y el pedido debe llegar
--   lead_time_hours antes de la entrega (Nuup 48 h, P23 24 h).
-- order_mode = 'cuando_sea': se pide en cualquier momento y la entrega tarda
--   lead_time_hours (Tía 24 h, Ana Torre 48 h, Share the Joy hasta 72 h).
create table public.providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_name text,
  whatsapp text,
  order_mode public.order_mode not null,
  lead_time_hours integer not null check (lead_time_hours >= 0),
  delivery_days smallint[] not null default '{}', -- 0 = domingo ... 6 = sábado
  cutoff_time time, -- hora del día para el límite, si el proveedor usa una
  payment_terms public.payment_terms not null,
  min_order integer check (min_order is null or min_order >= 0),
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint providers_days_valid check (delivery_days <@ array[0,1,2,3,4,5,6]::smallint[])
);
create unique index providers_name_key on public.providers (lower(name));

-- Qué pan vende cada proveedor y a qué precio -------------------------
create table public.provider_prices (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.providers (id) on delete cascade,
  bread_id uuid not null references public.breads (id) on delete cascade,
  price_mxn numeric(10, 2) not null check (price_mxn >= 0),
  valid_from date not null default current_date,
  created_at timestamptz not null default now(),
  unique (provider_id, bread_id, valid_from)
);

-- Funciones de apoyo --------------------------------------------------
create or replace function public.app_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role in ('manager', 'owner') from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'owner' from public.profiles where id = auth.uid()), false)
$$;

-- Al registrarse, se crea el perfil. El primer usuario es el dueño.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  first_branch uuid;
  has_owner boolean;
begin
  select id into first_branch from public.branches order by created_at limit 1;
  select exists (select 1 from public.profiles where role = 'owner') into has_owner;
  insert into public.profiles (id, full_name, role, branch_id)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when has_owner then 'staff'::public.user_role else 'owner'::public.user_role end,
    first_branch
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nadie puede cambiarse su propio rol, salvo el dueño.
create or replace function public.protect_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_owner() then
    raise exception 'Solo el dueño puede cambiar roles';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_role_change();

-- Seguridad por filas (RLS) -------------------------------------------
alter table public.branches enable row level security;
alter table public.profiles enable row level security;
alter table public.breads enable row level security;
alter table public.providers enable row level security;
alter table public.provider_prices enable row level security;

-- Sucursales: todos los usuarios leen; el dueño edita.
create policy branches_read on public.branches for select to authenticated using (true);
create policy branches_write on public.branches for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- Perfiles: cada quien ve y edita el suyo; gerentes ven todos; el dueño edita todos.
create policy profiles_read on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_manager());
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_update_owner on public.profiles for update to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- Catálogo: todos leen; gerente y dueño editan.
create policy breads_read on public.breads for select to authenticated using (true);
create policy breads_write on public.breads for all to authenticated
  using (public.is_manager()) with check (public.is_manager());

create policy providers_read on public.providers for select to authenticated using (true);
create policy providers_write on public.providers for all to authenticated
  using (public.is_manager()) with check (public.is_manager());

create policy provider_prices_read on public.provider_prices for select to authenticated using (true);
create policy provider_prices_write on public.provider_prices for all to authenticated
  using (public.is_manager()) with check (public.is_manager());
