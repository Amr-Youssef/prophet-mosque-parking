-- Prophet Mosque Parking - core schema definition

-- Ensure UUID generation is available
create extension if not exists "pgcrypto";

-- Rebuild core tables (development friendly  removes legacy layout before recreation)
drop table if exists public.entrance_parking_areas cascade;
drop table if exists public.parking_slot_events cascade;
drop table if exists public.parking_slots cascade;
drop table if exists public.parking_reservations cascade;
drop table if exists public.parking_history cascade;
drop table if exists public.notifications cascade;
drop table if exists public.entrances cascade;
drop table if exists public.parking_areas cascade;
drop table if exists public.user_settings cascade;

-- Parking areas (logical units such as A1, B7)
create table public.parking_areas (
  id uuid primary key default gen_random_uuid(),
  unit_code text not null unique,
  area_number integer not null check (area_number > 0),
  level text not null check (level in ('A', 'B')),
  direction text not null check (direction in ('north', 'south', 'east', 'west')),
  direction_ar text not null,
  direction_en text not null,
  total_spaces integer not null default 150 check (total_spaces > 0),
  occupied_spaces integer not null default 0 check (occupied_spaces >= 0),
  reserved_spaces integer not null default 0 check (reserved_spaces >= 0),
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  description_ar text,
  description_en text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (occupied_spaces <= total_spaces),
  check (reserved_spaces <= total_spaces),
  check (occupied_spaces + reserved_spaces <= total_spaces),
  unique (level, area_number)
);

-- Entrances around the mosque
create table public.entrances (
  id uuid primary key default gen_random_uuid(),
  entrance_number integer not null unique,
  name_ar text not null,
  name_en text not null,
  latitude decimal(10, 8) not null,
  longitude decimal(11, 8) not null,
  created_at timestamptz not null default now()
);

-- Mapping between entrances and parking areas
create table public.entrance_parking_areas (
  id uuid primary key default gen_random_uuid(),
  entrance_id uuid not null references public.entrances(id) on delete cascade,
  parking_area_id uuid not null references public.parking_areas(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (entrance_id, parking_area_id)
);

-- Physical parking slots under each unit
create table public.parking_slots (
  id uuid primary key default gen_random_uuid(),
  parking_area_id uuid not null references public.parking_areas(id) on delete cascade,
  slot_number integer not null check (slot_number > 0),
  status text not null default 'available' check (status in ('available', 'occupied', 'reserved', 'maintenance', 'out_of_service')),
  is_accessible boolean not null default false,
  sensor_identifier text,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (parking_area_id, slot_number)
);

-- Slot level telemetry and actions (occupancy updates, maintenance, manual overrides)
create table public.parking_slot_events (
  id uuid primary key default gen_random_uuid(),
  parking_slot_id uuid not null references public.parking_slots(id) on delete cascade,
  parking_area_id uuid not null references public.parking_areas(id) on delete cascade,
  event_type text not null check (event_type in ('occupancy_change', 'reservation', 'maintenance', 'sensor_update', 'manual_override')),
  previous_status text,
  new_status text not null,
  source text,
  payload jsonb,
  created_at timestamptz not null default now()
);

-- Reservations covering a full unit or a specific slot
create table public.parking_reservations (
  id uuid primary key default gen_random_uuid(),
  parking_area_id uuid not null references public.parking_areas(id) on delete cascade,
  parking_slot_id uuid references public.parking_slots(id) on delete set null,
  reservation_code text not null unique,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'active', 'completed', 'cancelled', 'expired')),
  reserved_from timestamptz not null,
  reserved_to timestamptz not null,
  vehicle_plate text,
  driver_name text,
  driver_phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (reserved_to > reserved_from)
);

-- Historical snapshots to feed analytics dashboards
create table public.parking_history (
  id uuid primary key default gen_random_uuid(),
  parking_area_id uuid not null references public.parking_areas(id) on delete cascade,
  occupied_spaces integer not null,
  reserved_spaces integer not null,
  occupancy_percentage numeric(5, 2) not null,
  recorded_at timestamptz not null default now()
);

-- Operational notifications (alerts, info messages, etc.)
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null,
  title_en text not null,
  message_ar text not null,
  message_en text not null,
  type text not null check (type in ('warning', 'info', 'alert')),
  parking_area_id uuid references public.parking_areas(id) on delete set null,
  payload jsonb,
  created_at timestamptz not null default now(),
  is_read boolean not null default false
);

-- Per-user configuration
create table public.user_settings (
  id uuid primary key default gen_random_uuid(),
  language text not null default 'ar' check (language in ('ar', 'en')),
  notifications_enabled boolean not null default true,
  high_occupancy_alerts boolean not null default true,
  map_type text not null default 'standard' check (map_type in ('standard', 'satellite')),
  notification_sensitivity text not null default 'medium' check (notification_sensitivity in ('low', 'medium', 'high')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Shared trigger to update "updated_at" columns
create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Apply updated_at trigger to relevant tables
drop trigger if exists parking_areas_touch on public.parking_areas;
create trigger parking_areas_touch
  before update on public.parking_areas
  for each row
  execute function public.touch_updated_at();

drop trigger if exists parking_reservations_touch on public.parking_reservations;
create trigger parking_reservations_touch
  before update on public.parking_reservations
  for each row
  execute function public.touch_updated_at();

drop trigger if exists parking_slots_touch on public.parking_slots;
create trigger parking_slots_touch
  before update on public.parking_slots
  for each row
  execute function public.touch_updated_at();

-- Log history whenever occupancy figures change
create or replace function public.log_parking_history()
returns trigger as $$
begin
  insert into public.parking_history (parking_area_id, occupied_spaces, reserved_spaces, occupancy_percentage)
  values (
    new.id,
    new.occupied_spaces,
    new.reserved_spaces,
    case
      when new.total_spaces = 0 then 0
      else round((new.occupied_spaces::numeric / new.total_spaces::numeric) * 100, 2)
    end
  );
  return new;
end;
$$ language plpgsql;

drop trigger if exists parking_history_trigger on public.parking_areas;
create trigger parking_history_trigger
  after update of occupied_spaces, reserved_spaces on public.parking_areas
  for each row
  when (new.occupied_spaces <> old.occupied_spaces or new.reserved_spaces <> old.reserved_spaces)
  execute function public.log_parking_history();

-- Seed core parking units (13 logical zones * 2 levels = 26 units)
with unit_data(unit_code, level, area_number, direction, direction_ar, direction_en, latitude, longitude) as (
  values
    ('A1', 'A', 1, 'south', 'الجنوب', 'South', 24.4665, 39.6105),
    ('B1', 'B', 1, 'south', 'الجنوب', 'South', 24.4667, 39.6105),
    ('A2', 'A', 2, 'south', 'الجنوب', 'South', 24.4665, 39.6110),
    ('B2', 'B', 2, 'south', 'الجنوب', 'South', 24.4667, 39.6110),
    ('A3', 'A', 3, 'south', 'الجنوب', 'South', 24.4665, 39.6115),
    ('B3', 'B', 3, 'south', 'الجنوب', 'South', 24.4667, 39.6115),
    ('A4', 'A', 4, 'south', 'الجنوب', 'South', 24.4665, 39.6120),
    ('B4', 'B', 4, 'south', 'الجنوب', 'South', 24.4667, 39.6120),
    ('A5', 'A', 5, 'west', 'الغرب', 'West', 24.4672, 39.6098),
    ('B5', 'B', 5, 'west', 'الغرب', 'West', 24.4674, 39.6098),
    ('A6', 'A', 6, 'west', 'الغرب', 'West', 24.4675, 39.6098),
    ('B6', 'B', 6, 'west', 'الغرب', 'West', 24.4677, 39.6098),
    ('A7', 'A', 7, 'west', 'الغرب', 'West', 24.4678, 39.6098),
    ('B7', 'B', 7, 'west', 'الغرب', 'West', 24.4680, 39.6098),
    ('A8', 'A', 8, 'north', 'الشمال', 'North', 24.4685, 39.6105),
    ('B8', 'B', 8, 'north', 'الشمال', 'North', 24.4687, 39.6105),
    ('A9', 'A', 9, 'north', 'الشمال', 'North', 24.4685, 39.6110),
    ('B9', 'B', 9, 'north', 'الشمال', 'North', 24.4687, 39.6110),
    ('A10', 'A', 10, 'north', 'الشمال', 'North', 24.4685, 39.6115),
    ('B10', 'B', 10, 'north', 'الشمال', 'North', 24.4687, 39.6115),
    ('A11', 'A', 11, 'north', 'الشمال', 'North', 24.4685, 39.6120),
    ('B11', 'B', 11, 'north', 'الشمال', 'North', 24.4687, 39.6120),
    ('A12', 'A', 12, 'east', 'الشرق', 'East', 24.4672, 39.6125),
    ('B12', 'B', 12, 'east', 'الشرق', 'East', 24.4674, 39.6125),
    ('A13', 'A', 13, 'east', 'الشرق', 'East', 24.4675, 39.6128),
    ('B13', 'B', 13, 'east', 'الشرق', 'East', 24.4677, 39.6128)
)
insert into public.parking_areas (
  unit_code,
  level,
  area_number,
  direction,
  direction_ar,
  direction_en,
  latitude,
  longitude,
  total_spaces,
  description_ar,
  description_en
)
select
  unit_code,
  level,
  area_number,
  direction,
  direction_ar,
  direction_en,
  latitude,
  longitude,
  150,
  case direction
    when 'south' then 'الجهة الجنوبية - قريب من طريق قربان والفنادق الجنوبية'
    when 'west' then 'الجهة الغربية - شارع عمر بن الخطاب'
    when 'north' then 'الجهة الشمالية - شارع سلطانة'
    else 'الجهة الشرقية - طريق الملك عبد العزيز'
  end,
  case direction
    when 'south' then 'South side - near Qurban Road and southern hotels'
    when 'west' then 'West side - Omar bin Al-Khattab Street area'
    when 'north' then 'North side - Sultanah Street axis'
    else 'East side - King Abdulaziz Road corridor'
  end
from unit_data
on conflict (unit_code) do update set
  level = excluded.level,
  area_number = excluded.area_number,
  direction = excluded.direction,
  direction_ar = excluded.direction_ar,
  direction_en = excluded.direction_en,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  description_ar = excluded.description_ar,
  description_en = excluded.description_en,
  total_spaces = excluded.total_spaces;

-- Generate individual slot records (150 slots per unit by default)
insert into public.parking_slots (parking_area_id, slot_number)
select pa.id, gs.slot_number
from public.parking_areas pa
cross join lateral generate_series(1, pa.total_spaces) as gs(slot_number)
on conflict (parking_area_id, slot_number) do nothing;

-- Seed entrances with latest naming convention
insert into public.entrances (entrance_number, name_ar, name_en, latitude, longitude)
values
  (1, 'مدخل سلطانة (الشمال)', 'Sultanah Entrance (North)', 24.4690, 39.6115),
  (2, 'مدخل شارع عمر بن الخطاب (الغرب)', 'Omar bin Al-Khattab Street Entrance (West)', 24.4675, 39.6095),
  (3, 'مدخل قربان (الجنوب الغربي)', 'Qurban Entrance (Southwest)', 24.4660, 39.6100),
  (4, 'المدخل الجنوبي الشرقي', 'Southeast Entrance', 24.4660, 39.6120),
  (5, 'مدخل طريق الملك عبد العزيز (الشرق)', 'King Abdulaziz Road Entrance (East)', 24.4675, 39.6130)
on conflict (entrance_number) do update set
  name_ar = excluded.name_ar,
  name_en = excluded.name_en,
  latitude = excluded.latitude,
  longitude = excluded.longitude;

-- Link entrances to their served parking units
insert into public.entrance_parking_areas (entrance_id, parking_area_id)
select e.id, p.id
from public.entrances e
join public.parking_areas p on p.direction = 'north' and e.entrance_number = 1
union all
select e.id, p.id
from public.entrances e
join public.parking_areas p on p.direction = 'west' and e.entrance_number = 2
union all
select e.id, p.id
from public.entrances e
join public.parking_areas p on p.direction = 'south' and e.entrance_number in (3, 4)
union all
select e.id, p.id
from public.entrances e
join public.parking_areas p on p.direction = 'east' and e.entrance_number = 5
on conflict do nothing;

-- Helpful indexes
create index if not exists idx_parking_areas_direction on public.parking_areas(direction);
create index if not exists idx_parking_areas_unit_code on public.parking_areas(unit_code);
create index if not exists idx_parking_slots_area on public.parking_slots(parking_area_id, slot_number);
create index if not exists idx_parking_slot_events_slot on public.parking_slot_events(parking_slot_id, created_at desc);
create index if not exists idx_parking_history_recorded_at on public.parking_history(recorded_at desc);
create index if not exists idx_notifications_created_at on public.notifications(created_at desc);
create index if not exists idx_parking_reservations_area on public.parking_reservations(parking_area_id, reserved_from);

-- Initial snapshot records for analytics
insert into public.parking_history (parking_area_id, occupied_spaces, reserved_spaces, occupancy_percentage)
select id, occupied_spaces, reserved_spaces, 0
from public.parking_areas
on conflict do nothing;
