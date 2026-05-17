-- =========================
-- EXTENSIONS
-- =========================
create extension if not exists "pgcrypto";

-- =========================
-- UPDATED_AT HELPER
-- =========================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- =========================
-- CLINICS
-- =========================
create table clinics (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  address    text,
  phone      text,
  email      text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger set_updated_at_clinics
before update on clinics
for each row execute function update_updated_at();

-- =========================
-- PROFILES (USERS + ROLES)
-- =========================
create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  clinic_id  uuid references clinics(id) on delete cascade,
  full_name  text not null,
  role       text not null check (role in ('admin', 'doctor', 'nurse', 'receptionist')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger set_updated_at_profiles
before update on profiles
for each row execute function update_updated_at();

-- =========================
-- PATIENTS
-- =========================
create table patients (
  id                  uuid primary key default gen_random_uuid(),
  clinic_id           uuid not null references clinics(id) on delete cascade,
  full_name           text not null,
  date_of_birth       date,
  gender              text check (gender in ('male', 'female', 'other', 'prefer_not_to_say')),
  phone               text,
  email               text,
  preferred_language  text default 'en',
  allergies           text,
  chronic_conditions  text,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

create trigger set_updated_at_patients
before update on patients
for each row execute function update_updated_at();

-- =========================
-- VISITS
-- =========================
create table visits (
  id                  uuid primary key default gen_random_uuid(),
  clinic_id           uuid not null references clinics(id) on delete cascade,
  patient_id          uuid not null references patients(id) on delete cascade,
  created_by          uuid references profiles(id),
  assigned_nurse_id   uuid references profiles(id),
  assigned_doctor_id  uuid references profiles(id),
  status              text not null default 'waiting'
                        check (status in ('waiting', 'with_nurse', 'with_doctor', 'completed', 'cancelled')),
  visit_date          date not null default current_date,
  chief_complaint     text,
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

create trigger set_updated_at_visits
before update on visits
for each row execute function update_updated_at();

-- =========================
-- VITALS (NURSE INPUT)
-- =========================
create table vitals (
  id                  uuid primary key default gen_random_uuid(),
  visit_id            uuid not null references visits(id) on delete cascade,
  recorded_by         uuid references profiles(id),
  blood_pressure_sys  integer,
  blood_pressure_dia  integer,
  heart_rate          integer,
  temperature_c       numeric(4,1),
  oxygen_saturation   integer,
  chief_complaint     text,
  created_at          timestamptz default now()
);

-- =========================
-- CLINICAL NOTES (DOCTOR)
-- =========================
create table clinical_notes (
  id                uuid primary key default gen_random_uuid(),
  visit_id          uuid not null references visits(id) on delete cascade,
  authored_by       uuid references profiles(id),
  raw_input         text not null,
  subjective        text,
  objective         text,
  assessment        text,
  plan              text,
  full_note         text,
  ai_model_version  text default 'mock-v1',
  created_at        timestamptz default now(),
  updated_at        timestamptz default now()
);

create trigger set_updated_at_clinical_notes
before update on clinical_notes
for each row execute function update_updated_at();

-- =========================
-- ROW LEVEL SECURITY (permissive for Sprint 1 — tighten in Phase 4)
-- =========================
alter table clinics         enable row level security;
alter table profiles        enable row level security;
alter table patients        enable row level security;
alter table visits          enable row level security;
alter table vitals          enable row level security;
alter table clinical_notes  enable row level security;

-- Service-role bypass (used by Next.js API routes server-side)
create policy "service_role_all" on clinics        for all using (true);
create policy "service_role_all" on profiles       for all using (true);
create policy "service_role_all" on patients       for all using (true);
create policy "service_role_all" on visits         for all using (true);
create policy "service_role_all" on vitals         for all using (true);
create policy "service_role_all" on clinical_notes for all using (true);
