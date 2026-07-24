create extension if not exists pgcrypto;

do $$ begin
  create type public.data_mode as enum ('simulation', 'real');
exception
  when duplicate_object then null;
end $$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.ranches (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  data_mode public.data_mode not null,
  name text not null,
  currency char(3) not null default 'MXN',
  cash numeric(14,2) not null default 0,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create unique index if not exists ranches_owner_mode_name_idx
  on public.ranches(owner_id, data_mode, name);

create table if not exists public.parcels (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  grid_x integer not null,
  grid_y integer not null,
  owned boolean not null default false,
  price numeric(12,2) not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(ranch_id, data_mode, grid_x, grid_y)
);
create index if not exists parcels_ranch_mode_idx on public.parcels(ranch_id, data_mode);

create table if not exists public.corrals (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  name text not null,
  cells jsonb not null default '[]'::jsonb,
  capacity integer not null,
  feeder_structure_ids jsonb not null default '[]'::jsonb,
  trough_structure_ids jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists corrals_ranch_mode_idx on public.corrals(ranch_id, data_mode);

create table if not exists public.gates (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  name text not null,
  grid_x integer not null,
  grid_y integer not null,
  is_open boolean not null default false,
  condition numeric(5,2) not null check (condition between 0 and 100),
  connects jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists gates_ranch_mode_idx on public.gates(ranch_id, data_mode);

create table if not exists public.structures (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  corral_id text references public.corrals(id) on delete set null,
  type text not null,
  name text not null,
  grid_x integer not null,
  grid_y integer not null,
  capacity numeric(14,2) not null default 0,
  occupancy numeric(14,2) not null default 0,
  condition numeric(5,2) not null check (condition between 0 and 100),
  maintenance_state text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists structures_ranch_mode_idx on public.structures(ranch_id, data_mode);

create table if not exists public.animals (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  ear_tag text not null,
  name text,
  sex text not null,
  birth_date date not null,
  age_days integer not null,
  stage text not null,
  weight_kg numeric(9,2) not null,
  health numeric(5,2) not null check (health between 0 and 100),
  hunger numeric(5,2) not null check (hunger between 0 and 100),
  thirst numeric(5,2) not null check (thirst between 0 and 100),
  stress numeric(5,2) not null check (stress between 0 and 100),
  body_condition numeric(5,2) not null check (body_condition between 0 and 100),
  corral_id text references public.corrals(id) on delete set null,
  mother_id text references public.animals(id) on delete set null,
  father_id text references public.animals(id) on delete set null,
  reproductive_state text not null,
  pregnancy_progress_days integer,
  vaccines jsonb not null default '[]'::jsonb,
  medications jsonb not null default '[]'::jsonb,
  accumulated_cost numeric(14,2) not null default 0,
  estimated_sale_value numeric(14,2) not null default 0,
  status text not null default 'active',
  sold_at timestamptz,
  status_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(ranch_id, data_mode, ear_tag)
);
create index if not exists animals_ranch_mode_status_idx
  on public.animals(ranch_id, data_mode, status);
create index if not exists animals_corral_idx on public.animals(corral_id);

create table if not exists public.resources (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  type text not null,
  name text not null,
  stock numeric(14,2) not null,
  capacity numeric(14,2) not null,
  unit text not null,
  purchase_price numeric(12,2) not null,
  reorder_point numeric(14,2) not null,
  estimated_daily_consumption numeric(14,2) not null default 0,
  movement_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(ranch_id, data_mode, type)
);
create index if not exists resources_ranch_mode_idx on public.resources(ranch_id, data_mode);

create table if not exists public.workers (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  name text not null,
  role text not null,
  wage_per_day numeric(12,2) not null,
  energy numeric(5,2) not null check (energy between 0 and 100),
  experience numeric(5,2) not null check (experience between 0 and 100),
  skills jsonb not null default '[]'::jsonb,
  available boolean not null default true,
  current_task_id text,
  location jsonb not null,
  task_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists workers_ranch_mode_idx on public.workers(ranch_id, data_mode);

create table if not exists public.equipment (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  name text not null,
  kind text not null,
  fuel_type text not null,
  fuel_level numeric(8,2) not null,
  condition numeric(5,2) not null check (condition between 0 and 100),
  operating_hours numeric(12,2) not null,
  maintenance_threshold numeric(12,2) not null,
  location jsonb not null,
  available boolean not null default true,
  current_task_id text,
  maintenance_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists equipment_ranch_mode_idx on public.equipment(ranch_id, data_mode);

create table if not exists public.tasks (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  title text not null,
  description text not null,
  type text not null,
  priority integer not null check (priority between 1 and 5),
  status text not null,
  assigned_worker_id text references public.workers(id) on delete set null,
  related_entity_id text,
  related_entity_kind text,
  required_resources jsonb not null default '{}'::jsonb,
  required_equipment_id text references public.equipment(id) on delete set null,
  source_id text,
  destination_id text,
  animal_ids jsonb not null default '[]'::jsonb,
  duration_minutes integer not null,
  progress_minutes integer not null default 0,
  start_time timestamptz,
  completion_time timestamptz,
  cost numeric(12,2) not null default 0,
  result text,
  failure_reason text,
  route jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists tasks_ranch_mode_status_idx
  on public.tasks(ranch_id, data_mode, status);

alter table public.workers
  drop constraint if exists workers_current_task_id_fkey;
alter table public.workers
  add constraint workers_current_task_id_fkey
  foreign key (current_task_id) references public.tasks(id) on delete set null
  deferrable initially deferred;
alter table public.equipment
  drop constraint if exists equipment_current_task_id_fkey;
alter table public.equipment
  add constraint equipment_current_task_id_fkey
  foreign key (current_task_id) references public.tasks(id) on delete set null
  deferrable initially deferred;

create table if not exists public.financial_transactions (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  type text not null,
  category text not null,
  amount numeric(14,2) not null check (amount >= 0),
  description text not null,
  occurred_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists financial_transactions_ranch_mode_time_idx
  on public.financial_transactions(ranch_id, data_mode, occurred_at desc);

create table if not exists public.alerts (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  severity text not null,
  title text not null,
  message text not null,
  source_id text,
  status text not null,
  recommended_action text not null,
  route text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
create index if not exists alerts_ranch_mode_status_idx
  on public.alerts(ranch_id, data_mode, status);

create table if not exists public.simulation_state (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  schema_version integer not null,
  current_time timestamptz not null,
  random_seed bigint not null,
  snapshot jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(ranch_id, data_mode)
);
create index if not exists simulation_state_ranch_mode_idx
  on public.simulation_state(ranch_id, data_mode);

create table if not exists public.scenario_progress (
  id text primary key,
  ranch_id uuid not null references public.ranches(id) on delete cascade,
  data_mode public.data_mode not null,
  scenario_key text not null,
  started_at timestamptz not null,
  status text not null,
  days_completed integer not null default 0,
  animal_sold_in_window boolean not null default false,
  improvement_completed boolean not null default false,
  objectives jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique(ranch_id, data_mode, scenario_key)
);
create index if not exists scenario_progress_ranch_mode_idx
  on public.scenario_progress(ranch_id, data_mode);

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'ranches', 'parcels', 'corrals', 'gates', 'structures', 'animals',
    'resources', 'workers', 'equipment', 'tasks', 'financial_transactions',
    'alerts', 'simulation_state', 'scenario_progress'
  ]
  loop
    execute format(
      'drop trigger if exists set_%I_updated_at on public.%I',
      table_name,
      table_name
    );
    execute format(
      'create trigger set_%I_updated_at before update on public.%I
       for each row execute function public.set_updated_at()',
      table_name,
      table_name
    );
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end $$;

drop policy if exists "Owners manage ranches" on public.ranches;
create policy "Owners manage ranches"
on public.ranches
for all
to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'parcels', 'corrals', 'gates', 'structures', 'animals', 'resources',
    'workers', 'equipment', 'tasks', 'financial_transactions', 'alerts',
    'simulation_state', 'scenario_progress'
  ]
  loop
    execute format('drop policy if exists "Owners manage %1$s" on public.%1$I', table_name);
    execute format(
      'create policy "Owners manage %1$s" on public.%1$I
       for all to authenticated
       using (exists (
         select 1 from public.ranches
         where ranches.id = %1$I.ranch_id
           and ranches.owner_id = (select auth.uid())
           and ranches.data_mode = %1$I.data_mode
       ))
       with check (exists (
         select 1 from public.ranches
         where ranches.id = %1$I.ranch_id
           and ranches.owner_id = (select auth.uid())
           and ranches.data_mode = %1$I.data_mode
       ))',
      table_name
    );
  end loop;
end $$;

