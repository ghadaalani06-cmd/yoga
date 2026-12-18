-- Still platform foundation, isolated from existing public-schema applications.
-- After applying, add "still" to Supabase API > Exposed schemas.
create schema if not exists still;
create schema if not exists still_private;

grant usage on schema still to anon, authenticated;
grant usage on schema still_private to anon, authenticated;

create type still.org_role as enum ('owner','admin','manager','instructor','front_desk');
create type still.booking_status as enum ('pending','confirmed','cancelled','attended','no_show');

create table still.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  preferred_currency char(3) not null default 'AED',
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table still.organizations (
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

create table still.organization_members (
  organization_id uuid not null references still.organizations(id) on delete cascade,
  user_id uuid not null references still.profiles(id) on delete cascade,
  role still.org_role not null default 'instructor',
  created_at timestamptz not null default now(),
  primary key (organization_id,user_id)
);

create table still.locations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references still.organizations(id) on delete cascade,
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
  unique (organization_id,id)
);

create table still.services (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references still.organizations(id) on delete cascade,
  location_id uuid,
  name text not null,
  description text,
  category text not null default 'wellness',
  duration_minutes integer not null check (duration_minutes > 0),
  price_minor integer not null default 0 check (price_minor >= 0),
  currency char(3) not null default 'AED',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (organization_id,id),
  foreign key (organization_id,location_id) references still.locations(organization_id,id)
);

create table still.class_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references still.organizations(id) on delete cascade,
  location_id uuid,
  service_id uuid,
  instructor_user_id uuid references still.profiles(id) on delete set null,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  price_minor integer not null default 0 check (price_minor >= 0),
  currency char(3) not null default 'AED',
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  unique (organization_id,id),
  foreign key (organization_id,service_id) references still.services(organization_id,id),
  foreign key (organization_id,location_id) references still.locations(organization_id,id)
);

create table still.bookings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references still.organizations(id) on delete cascade,
  class_session_id uuid not null,
  customer_user_id uuid not null references still.profiles(id) on delete restrict,
  status still.booking_status not null default 'pending',
  amount_minor integer not null check (amount_minor >= 0),
  currency char(3) not null default 'AED',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (organization_id,class_session_id) references still.class_sessions(organization_id,id)
);

create index still_members_user_idx on still.organization_members(user_id);
create index still_locations_org_idx on still.locations(organization_id);
create index still_services_org_active_idx on still.services(organization_id,is_active);
create index still_sessions_org_start_idx on still.class_sessions(organization_id,starts_at);
create index still_bookings_customer_created_idx on still.bookings(customer_user_id,created_at desc);
create index still_bookings_session_status_idx on still.bookings(class_session_id,status);

create or replace function still_private.is_org_member(target_org uuid)
returns boolean language sql stable security definer
set search_path = pg_catalog
as $$
  select exists(select 1 from still.organization_members m
    where m.organization_id = target_org and m.user_id = auth.uid());
$$;

create or replace function still_private.has_org_role(target_org uuid, allowed_roles still.org_role[])
returns boolean language sql stable security definer
set search_path = pg_catalog
as $$
  select exists(select 1 from still.organization_members m
    where m.organization_id = target_org and m.user_id = auth.uid() and m.role = any(allowed_roles));
$$;

grant execute on function still_private.is_org_member(uuid) to anon, authenticated;
grant execute on function still_private.has_org_role(uuid,still.org_role[]) to authenticated;

alter table still.profiles enable row level security;
alter table still.organizations enable row level security;
alter table still.organization_members enable row level security;
alter table still.locations enable row level security;
alter table still.services enable row level security;
alter table still.class_sessions enable row level security;
alter table still.bookings enable row level security;

create policy profiles_select_self on still.profiles for select to authenticated using (id = auth.uid());
create policy profiles_insert_self on still.profiles for insert to authenticated with check (id = auth.uid());
create policy profiles_update_self on still.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy organizations_public_active on still.organizations for select to anon,authenticated using (is_active);
create policy organizations_member_read on still.organizations for select to authenticated using (still_private.is_org_member(id));
create policy organization_members_read_self_or_managers on still.organization_members for select to authenticated
using (user_id = auth.uid() or still_private.has_org_role(organization_id,array['owner','admin','manager']::still.org_role[]));

create policy locations_public_or_member_read on still.locations for select to anon,authenticated
using ((is_active and exists(select 1 from still.organizations o where o.id=organization_id and o.is_active))
  or still_private.is_org_member(organization_id));
create policy locations_manage_by_managers on still.locations for all to authenticated
using (still_private.has_org_role(organization_id,array['owner','admin','manager']::still.org_role[]))
with check (still_private.has_org_role(organization_id,array['owner','admin','manager']::still.org_role[]));

create policy services_public_or_member_read on still.services for select to anon,authenticated
using ((is_active and exists(select 1 from still.organizations o where o.id=organization_id and o.is_active))
  or still_private.is_org_member(organization_id));
create policy services_manage_by_managers on still.services for all to authenticated
using (still_private.has_org_role(organization_id,array['owner','admin','manager']::still.org_role[]))
with check (still_private.has_org_role(organization_id,array['owner','admin','manager']::still.org_role[]));

create policy sessions_public_or_member_read on still.class_sessions for select to anon,authenticated
using ((is_published and exists(select 1 from still.organizations o where o.id=organization_id and o.is_active))
  or still_private.is_org_member(organization_id));
create policy sessions_manage_by_staff on still.class_sessions for all to authenticated
using (still_private.has_org_role(organization_id,array['owner','admin','manager','instructor']::still.org_role[]))
with check (still_private.has_org_role(organization_id,array['owner','admin','manager','instructor']::still.org_role[]));

create policy bookings_customer_or_staff_read on still.bookings for select to authenticated
using (customer_user_id=auth.uid() or still_private.is_org_member(organization_id));
create policy bookings_staff_update on still.bookings for update to authenticated
using (still_private.has_org_role(organization_id,array['owner','admin','manager','front_desk']::still.org_role[]))
with check (still_private.has_org_role(organization_id,array['owner','admin','manager','front_desk']::still.org_role[]));

grant select on still.organizations,still.locations,still.services,still.class_sessions to anon,authenticated;
grant select,insert,update on still.profiles to authenticated;
grant select,insert,update,delete on all tables in schema still to authenticated;

-- Deliberately no direct client INSERT/DELETE on bookings.
-- A later SECURITY DEFINER booking RPC must lock the session row, enforce capacity,
-- validate cancellation rules and write atomically before reservations go live.
