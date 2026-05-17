-- Clinic availability slots

create table clinic_slots (
  id                uuid primary key default gen_random_uuid(),
  clinic_id         uuid not null references clinics(id) on delete cascade,
  doctor_id         uuid references profiles(id) on delete set null,
  slot_date         date not null,
  slot_time         time not null,
  duration_minutes  integer not null default 15,
  is_booked         boolean not null default false,
  visit_id          uuid references visits(id) on delete set null,
  created_at        timestamptz not null default now(),

  unique (clinic_id, doctor_id, slot_date, slot_time)
);

alter table visits add column if not exists slot_id uuid references clinic_slots(id) on delete set null;

create index idx_clinic_slots_date on clinic_slots (clinic_id, slot_date, is_booked);

-- RLS
alter table clinic_slots enable row level security;

-- Service role bypass
create policy "service_role_all" on clinic_slots for all using (true);

-- Authenticated patients can read unbooked slots
create policy "authenticated_read_slots" on clinic_slots
  for select
  to authenticated
  using (true);

-- =============================================================
-- Function: generate Mon–Fri slots for a clinic, N weeks ahead
-- =============================================================
create or replace function generate_clinic_slots(
  p_clinic_id      uuid,
  p_weeks_ahead    int default 4
)
returns void
language plpgsql
security definer
as $$
declare
  v_doctor_id  uuid;
  d            date;
  t            time;
  default_times time[] := array[
    '09:00', '09:15', '09:30', '09:45',
    '10:00', '10:15', '10:30', '10:45',
    '11:00', '11:15', '11:30',
    '14:00', '14:15', '14:30', '14:45',
    '15:00', '15:15', '15:30', '15:45',
    '16:00', '16:15', '16:30'
  ]::time[];
begin
  select id into v_doctor_id
  from profiles
  where clinic_id = p_clinic_id and role = 'doctor'
  limit 1;

  for d in
    select generate_series(
      current_date,
      current_date + (p_weeks_ahead * 7),
      '1 day'::interval
    )::date
  loop
    -- Mon=1 … Fri=5 only
    if extract(isodow from d) between 1 and 5 then
      foreach t in array default_times loop
        insert into clinic_slots (clinic_id, doctor_id, slot_date, slot_time, duration_minutes)
        values (p_clinic_id, v_doctor_id, d, t, 15)
        on conflict (clinic_id, doctor_id, slot_date, slot_time) do nothing;
      end loop;
    end if;
  end loop;
end;
$$;

-- Seed on first migration: generate 4 weeks of slots for every clinic
do $$
declare
  r record;
begin
  for r in select id from clinics loop
    perform generate_clinic_slots(r.id, 4);
  end loop;
end;
$$;
