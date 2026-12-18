-- RentEase Phase 12: Complete Supabase Schema, RLS, Storage, RPC & Audit Triggers

create extension if not exists "uuid-ossp";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text unique not null,
  phone text,
  role text not null check (role in ('admin', 'manager', 'tenant')),
  created_at timestamptz default now()
);

-- 2. PROPERTIES
create table if not exists public.properties (
  id text primary key,
  name text not null,
  category text not null check (category in ('mixed', 'commercial', 'apartment')),
  address text not null,
  area text not null,
  area_sqft integer default 0,
  image_url text,
  photos jsonb default '[]'::jsonb,
  total_units integer default 1,
  occupied_units integer default 0,
  vacant_units integer default 1,
  monthly_revenue numeric default 0,
  deposit_total numeric default 0,
  is_available boolean default true,
  vacant_since date,
  manager_id text,
  created_at timestamptz default now()
);

-- 3. MANAGER_PROPERTIES (Assignment mapping)
create table if not exists public.manager_properties (
  manager_id uuid references public.profiles(id) on delete cascade,
  property_id text references public.properties(id) on delete cascade,
  primary key (manager_id, property_id)
);

-- 4. MANAGER_PERMISSIONS
create table if not exists public.manager_permissions (
  manager_id uuid primary key references public.profiles(id) on delete cascade,
  active boolean default true,
  permissions jsonb not null default '{}'::jsonb
);

-- 5. TENANTS
create table if not exists public.tenants (
  id text primary key,
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  phone text not null,
  email text not null,
  photo_url text,
  id_proof_uri text,
  emergency_contact_name text,
  emergency_contact_phone text,
  move_in_date date,
  property_id text references public.properties(id) on delete cascade,
  property_name text not null,
  unit_number text not null,
  rent numeric not null,
  deposit numeric default 0,
  status text default 'active',
  created_at timestamptz default now()
);

-- 6. PAYMENTS
create table if not exists public.payments (
  id text primary key,
  tenant_id text references public.tenants(id) on delete cascade,
  tenant_name text not null,
  property_id text references public.properties(id) on delete cascade,
  unit_number text not null,
  month text not null,
  amount numeric not null,
  due_date date not null,
  paid_date date,
  status text not null check (status in ('paid', 'pending', 'overdue')),
  mode text,
  receipt_url text,
  created_at timestamptz default now()
);

-- 7. AGREEMENTS
create table if not exists public.agreements (
  id text primary key,
  tenant_id text references public.tenants(id) on delete cascade,
  property_id text references public.properties(id) on delete cascade,
  unit_number text not null,
  start_date date not null,
  end_date date not null,
  rent_due_day integer default 5,
  monthly_rent numeric not null,
  status text not null check (status in ('active', 'expiring', 'expired')),
  pdf_uri text,
  created_at timestamptz default now()
);

-- 8. MAINTENANCE_REQUESTS
create table if not exists public.maintenance_requests (
  id text primary key,
  property_id text references public.properties(id) on delete cascade,
  unit_number text not null,
  tenant_id text references public.tenants(id) on delete set null,
  title text not null,
  category text not null,
  priority text not null check (priority in ('low', 'medium', 'high', 'emergency')),
  status text not null check (status in ('open', 'in-progress', 'done')),
  cost numeric default 0,
  photos jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 9. APPROVAL_REQUESTS
create table if not exists public.approval_requests (
  id text primary key,
  type text not null check (type in ('add_tenant', 'remove_tenant', 'edit_rent', 'edit_details')),
  requester_id uuid references public.profiles(id) on delete set null,
  requester_name text not null,
  property_id text references public.properties(id) on delete cascade,
  property_name text not null,
  tenant_id text references public.tenants(id) on delete set null,
  before_payload jsonb not null default '{}'::jsonb,
  after_payload jsonb not null default '{}'::jsonb,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_comment text,
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- 10. NOTIFICATIONS
create table if not exists public.notifications (
  id text primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- 11. AUDIT_LOGS
create table if not exists public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_name text not null,
  action text not null,
  target text not null,
  created_at timestamptz default now()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.tenants enable row level security;
alter table public.payments enable row level security;
alter table public.agreements enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.approval_requests enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

-- Helper function: get current user's role
create or replace function public.current_role() returns text as $$
  select role from public.profiles where id = auth.uid();
$$ language sql security definer stable;

-- ADMIN: full access on all tables
create policy "admin_all_properties" on public.properties for all using (public.current_role() = 'admin');
create policy "admin_all_tenants" on public.tenants for all using (public.current_role() = 'admin');
create policy "admin_all_payments" on public.payments for all using (public.current_role() = 'admin');
create policy "admin_all_agreements" on public.agreements for all using (public.current_role() = 'admin');
create policy "admin_all_maintenance" on public.maintenance_requests for all using (public.current_role() = 'admin');
create policy "admin_all_approvals" on public.approval_requests for all using (public.current_role() = 'admin');
create policy "admin_all_audit" on public.audit_logs for select using (public.current_role() = 'admin');

-- MANAGER: only rows tied to assigned properties
create policy "manager_assigned_properties" on public.properties for select
  using (public.current_role() = 'manager' and exists (
    select 1 from public.manager_properties mp where mp.manager_id = auth.uid() and mp.property_id = properties.id
  ));

create policy "manager_assigned_tenants" on public.tenants for select
  using (public.current_role() = 'manager' and exists (
    select 1 from public.manager_properties mp where mp.manager_id = auth.uid() and mp.property_id = tenants.property_id
  ));

create policy "manager_assigned_payments" on public.payments for all
  using (public.current_role() = 'manager' and exists (
    select 1 from public.manager_properties mp where mp.manager_id = auth.uid() and mp.property_id = payments.property_id
  ));

create policy "manager_assigned_maintenance" on public.maintenance_requests for all
  using (public.current_role() = 'manager' and exists (
    select 1 from public.manager_properties mp where mp.manager_id = auth.uid() and mp.property_id = maintenance_requests.property_id
  ));

create policy "manager_own_approvals" on public.approval_requests for all
  using (public.current_role() = 'manager' and requester_id = auth.uid());

-- TENANT: only their own rows
create policy "tenant_own_profile" on public.tenants for select
  using (public.current_role() = 'tenant' and user_id = auth.uid());

create policy "tenant_own_payments" on public.payments for all
  using (public.current_role() = 'tenant' and exists (
    select 1 from public.tenants t where t.id = payments.tenant_id and t.user_id = auth.uid()
  ));

create policy "tenant_own_maintenance" on public.maintenance_requests for all
  using (public.current_role() = 'tenant' and exists (
    select 1 from public.tenants t where t.id = maintenance_requests.tenant_id and t.user_id = auth.uid()
  ));

-- ==========================================
-- ATOMIC APPROVAL RPC
-- ==========================================
create or replace function public.approve_request(p_request_id text, p_admin_comment text default null)
returns void as $$
declare
  v_req public.approval_requests%rowtype;
begin
  select * into v_req from public.approval_requests where id = p_request_id for update;
  if not found then
    raise exception 'Approval request not found';
  end if;

  update public.approval_requests
  set status = 'approved',
      admin_comment = p_admin_comment
  where id = p_request_id;

  if v_req.type = 'edit_rent' and v_req.tenant_id is not null then
    update public.tenants
    set rent = (v_req.after_payload->>'rent')::numeric
    where id = v_req.tenant_id;
  elsif v_req.type = 'edit_details' then
    update public.properties
    set address = coalesce(v_req.after_payload->>'address', address)
    where id = v_req.property_id;
  end if;

  insert into public.audit_logs (actor_name, action, target)
  values ('MANARA Admin', 'Approved ' || v_req.type, v_req.property_name);

  if v_req.requester_id is not null then
    insert into public.notifications (id, user_id, title, body)
    values ('noti-' || extract(epoch from now())::text, v_req.requester_id, 'Request Approved',
            'Your ' || v_req.type || ' request for ' || v_req.property_name || ' was approved.');
  end if;
end;
$$ language plpgsql security definer;

-- ==========================================
-- AUDIT LOG TRIGGER
-- ==========================================
create or replace function public.log_table_change() returns trigger as $$
begin
  insert into public.audit_logs (actor_name, action, target)
  values (coalesce(auth.uid()::text, 'system'), TG_OP || ' ' || TG_TABLE_NAME, coalesce(NEW.id::text, OLD.id::text));
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

drop trigger if exists trg_audit_tenants on public.tenants;
create trigger trg_audit_tenants after insert or update or delete on public.tenants
for each row execute function public.log_table_change();

drop trigger if exists trg_audit_payments on public.payments;
create trigger trg_audit_payments after insert or update on public.payments
for each row execute function public.log_table_change();
