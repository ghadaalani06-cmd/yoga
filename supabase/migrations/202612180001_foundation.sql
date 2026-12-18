-- Still Phase 1 foundation
-- Apply with Supabase CLI after linking the intended Supabase project.
-- Direct booking writes are intentionally not exposed yet; Phase 2 will add
-- a capacity-safe transactional RPC before accepting real reservations.

create extension if not exists pgcrypto;

create type public.org_role as enum ('owner', 'admin', 'manager', 'instructor', 'front_desk');
create type public.booking_status as enum ('pending', 'confirmed', 'cancelled', 'attended', 'no_show');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  preferred_currency char(3) not null default 'AED',
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  legal_name text,
  description text,
  country_code char(2) not null default 'AE',
  default_currency char(3) not null default 'AED',
  timezone text not null default 'Asia/Dubai',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.org_role not null default 'instructor',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  address_line1 text,
  address_line2 text,
  city text,
  emirate text,
  country_code char(2) not null default 'AE',
  latitude numeric(9,6),
  longitude numeric(9,6),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, id)
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  location_id uuid references public.locations(id) on delete set null,
  name text not null,
  description text,
  category text not null default 'wellness',
  duration_minutes integer not null check (duration_minutes > 0),
  price_minor integer not null default 0 check (price_minor >= 0),
  currency char(3) not null default 'AED',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id, id),
  foreign key (organization_id, location_id)
    references public.locations(organization_id, id)
);

create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  location_id uuid references public.locations(id) on delete set null,
  service_id uuid,
  instructor_user_id uuid references public.profiles(id) on delete set null,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  price_minor integer not null default 0 check (price_minor >= 0),
  currency char(3) not null default 'AED',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  unique (organization_id, id),
  foreign key (organization_id, service_id)
    references public.services(organization_id, id),
  foreign key (organization_id, location_id)
    references public.locations(organization_id, id)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  class_session_id uuid not null,
  customer_user_id uuid not null references public.profiles(id) on delete restrict,
  status public.booking_status not null default 'pending',
  amount_minor integer not null check (amount_minor >= 0),
  currency char(3) not null default 'AED',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id, class_session_id)
    references public.class_sessions(organization_id, id)
);

create index organization_members_user_idx on public.organization_members(user_id);
create index locations_org_idx on public.locations(organization_id);
create index services_org_active_idx on public.services(organization_id, is_active);
create index class_sessions_org_start_idx on public.class_sessions(organization_id, starts_at);
create index bookings_customer_created_idx on public.bookings(customer_user_id, created_at desc);
create index bookings_session_status_idx on public.bookings(class_session_id, status);

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_org_role(target_org uuid, allowed_roles public.org_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members m
    where m.organization_id = target_org
      and m.user_id = auth.uid()
      and m.role = any(allowed_roles)
  );
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.locations enable row level security;
alter table public.services enable row level security;
alter table public.class_sessions enable row level security;
alter table public.bookings enable row level security;

create policy "profiles_select_self"
  on public.profiles for select to authenticated
  using (id = auth.uid());

create policy "profiles_update_self"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "organizations_read_members"
  on public.organizations for select to authenticated
  using (public.is_org_member(id));

create policy "organization_members_read_self_or_managers"
  on public.organization_members for select to authenticated
  using (
    user_id = auth.uid()
    or public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[])
  );

create policy "locations_read_public_or_members"
  on public.locations for select
  using (
    is_active and exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.is_active
    )
    or public.is_org_member(organization_id)
  );

create policy "locations_manage_by_managers"
  on public.locations for all to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[]));

create policy "services_read_public_or_members"
  on public.services for select
  using (
    is_active and exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.is_active
    )
    or public.is_org_member(organization_id)
  );

create policy "services_manage_by_managers"
  on public.services for all to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','manager']::public.org_role[]));

create policy "published_sessions_read_public_or_members"
  on public.class_sessions for select
  using (
    (is_published and exists (
      select 1 from public.organizations o
      where o.id = organization_id and o.is_active
    ))
    or public.is_org_member(organization_id)
  );

create policy "sessions_manage_by_staff"
  on public.class_sessions for all to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','manager','instructor']::public.org_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','manager','instructor']::public.org_role[]));

create policy "bookings_read_customer_or_staff"
  on public.bookings for select to authenticated
  using (
    customer_user_id = auth.uid()
    or public.is_org_member(organization_id)
  );

create policy "bookings_update_by_staff"
  on public.bookings for update to authenticated
  using (public.has_org_role(organization_id, array['owner','admin','manager','front_desk']::public.org_role[]))
  with check (public.has_org_role(organization_id, array['owner','admin','manager','front_desk']::public.org_role[]));

-- No client INSERT/DELETE policy for bookings by design.
-- A later SECURITY DEFINER RPC must lock the class session, enforce capacity,
-- validate cancellation rules and create the reservation atomically.
