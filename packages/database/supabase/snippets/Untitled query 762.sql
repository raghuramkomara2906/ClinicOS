insert into clinics (id, name)
values ('11111111-1111-1111-1111-111111111111', 'Demo Clinic')
on conflict (id) do nothing;

insert into patients (id, clinic_id, full_name, date_of_birth, gender)
values (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'John Doe',
  '1979-05-12',
  'male'
)
on conflict (id) do nothing;

insert into visits (id, clinic_id, patient_id, created_by, status)
values (
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  null,
  'in_progress'
)
on conflict (id) do nothing;