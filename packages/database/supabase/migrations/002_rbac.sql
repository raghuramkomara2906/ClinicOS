-- Add patient role to profiles
alter table profiles
  drop constraint profiles_role_check;

alter table profiles
  add constraint profiles_role_check
  check (role in ('admin', 'doctor', 'nurse', 'receptionist', 'patient'));

-- Link patient-role users to their patient record
alter table profiles
  add column if not exists patient_id uuid references patients(id) on delete set null;
