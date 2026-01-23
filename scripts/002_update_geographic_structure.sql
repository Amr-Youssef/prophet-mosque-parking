-- Update parking areas with correct geographic distribution around the mosque
-- South (1-4), West (5-7), North (8-11), East (12-13)

-- Add direction column to parking areas
alter table public.parking_areas add column if not exists direction text;
alter table public.parking_areas add column if not exists description_ar text;
alter table public.parking_areas add column if not exists description_en text;

-- Update parking areas with geographic information
-- Southern parking areas (1-4)
update public.parking_areas set 
  direction = 'south',
  description_ar = 'الجهة الجنوبية - قريب من طريق قربان والفنادق الجنوبية',
  description_en = 'South Side - Near Qurban Road and Southern Hotels',
  latitude = 24.4665,
  longitude = 39.6105 + (area_number - 1) * 0.0005
where area_number between 1 and 4;

-- Western parking areas (5-7)
update public.parking_areas set 
  direction = 'west',
  description_ar = 'الجهة الغربية - شارع عمر بن الخطاب',
  description_en = 'West Side - Omar bin Al-Khattab Street',
  latitude = 24.4672 + (area_number - 5) * 0.0003,
  longitude = 39.6100
where area_number between 5 and 7;

-- Northern parking areas (8-11)
update public.parking_areas set 
  direction = 'north',
  description_ar = 'الجهة الشمالية - شارع سلطانة',
  description_en = 'North Side - Sultanah Street',
  latitude = 24.4685,
  longitude = 39.6105 + (area_number - 8) * 0.0005
where area_number between 8 and 11;

-- Eastern parking areas (12-13)
update public.parking_areas set 
  direction = 'east',
  description_ar = 'الجهة الشرقية - طريق الملك عبد العزيز',
  description_en = 'East Side - King Abdulaziz Road',
  latitude = 24.4672 + (area_number - 12) * 0.0003,
  longitude = 39.6125
where area_number between 12 and 13;

-- Create entrance-parking relationship table
create table if not exists public.entrance_parking_areas (
  id uuid primary key default gen_random_uuid(),
  entrance_id uuid references public.entrances(id) on delete cascade,
  parking_area_id uuid references public.parking_areas(id) on delete cascade,
  created_at timestamp with time zone default now(),
  unique(entrance_id, parking_area_id)
);

-- Update entrances with correct names and locations
truncate table public.entrances cascade;

insert into public.entrances (entrance_number, name_ar, name_en, latitude, longitude) values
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

-- Link entrances to parking areas they serve
-- Entrance 1 (Sultanah - North) serves parking 8-11
insert into public.entrance_parking_areas (entrance_id, parking_area_id)
select e.id, p.id
from public.entrances e
cross join public.parking_areas p
where e.entrance_number = 1 and p.area_number between 8 and 11
on conflict do nothing;

-- Entrance 2 (Omar bin Al-Khattab - West) serves parking 5-7
insert into public.entrance_parking_areas (entrance_id, parking_area_id)
select e.id, p.id
from public.entrances e
cross join public.parking_areas p
where e.entrance_number = 2 and p.area_number between 5 and 7
on conflict do nothing;

-- Entrance 3 (Qurban - Southwest) serves parking 1-4
insert into public.entrance_parking_areas (entrance_id, parking_area_id)
select e.id, p.id
from public.entrances e
cross join public.parking_areas p
where e.entrance_number = 3 and p.area_number between 1 and 4
on conflict do nothing;

-- Entrance 4 (Southeast) also serves parking 1-4
insert into public.entrance_parking_areas (entrance_id, parking_area_id)
select e.id, p.id
from public.entrances e
cross join public.parking_areas p
where e.entrance_number = 4 and p.area_number between 1 and 4
on conflict do nothing;

-- Entrance 5 (King Abdulaziz - East) serves parking 12-13
insert into public.entrance_parking_areas (entrance_id, parking_area_id)
select e.id, p.id
from public.entrances e
cross join public.parking_areas p
where e.entrance_number = 5 and p.area_number between 12 and 13
on conflict do nothing;

-- Add index for better performance
create index if not exists idx_parking_areas_direction on public.parking_areas(direction);
create index if not exists idx_entrance_parking_areas on public.entrance_parking_areas(entrance_id, parking_area_id);
