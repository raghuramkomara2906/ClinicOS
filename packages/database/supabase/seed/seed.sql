-- =========================
-- SEED: DEMO AUTH USERS
-- =========================
-- Inserts directly into Supabase auth tables so demo accounts work without
-- manual setup. pgcrypto is pre-installed in the extensions schema.

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  -- GoTrue scans these as non-nullable strings; NULL causes a scan error
  confirmation_token, recovery_token, email_change_token_new,
  email_change_token_current, reauthentication_token,
  email_change, phone_change, phone_change_token
) values
  (
    '00000000-0000-0000-0000-000000000000',
    'a0000000-0000-0000-0000-000000000001',
    'authenticated', 'authenticated',
    'admin@clinic.com',
    crypt('Admin1234!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"admin"}', '{}',
    now(), now(),
    '', '', '', '', '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a0000000-0000-0000-0000-000000000002',
    'authenticated', 'authenticated',
    'doctor@clinic.com',
    crypt('Doctor1234!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"doctor"}', '{}',
    now(), now(),
    '', '', '', '', '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a0000000-0000-0000-0000-000000000003',
    'authenticated', 'authenticated',
    'nurse@clinic.com',
    crypt('Nurse1234!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"nurse"}', '{}',
    now(), now(),
    '', '', '', '', '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a0000000-0000-0000-0000-000000000004',
    'authenticated', 'authenticated',
    'reception@clinic.com',
    crypt('Reception1234!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"receptionist"}', '{}',
    now(), now(),
    '', '', '', '', '', '', '', ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'a0000000-0000-0000-0000-000000000005',
    'authenticated', 'authenticated',
    'patient@clinic.com',
    crypt('Patient1234!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"],"role":"patient"}', '{}',
    now(), now(),
    '', '', '', '', '', '', '', ''
  );

-- Auth identities required for email/password sign-in
insert into auth.identities (
  id, user_id, identity_data, provider, provider_id,
  last_sign_in_at, created_at, updated_at
) values
  (
    'a0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    '{"sub":"a0000000-0000-0000-0000-000000000001","email":"admin@clinic.com"}',
    'email', 'admin@clinic.com', now(), now(), now()
  ),
  (
    'a0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000002',
    '{"sub":"a0000000-0000-0000-0000-000000000002","email":"doctor@clinic.com"}',
    'email', 'doctor@clinic.com', now(), now(), now()
  ),
  (
    'a0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000003',
    '{"sub":"a0000000-0000-0000-0000-000000000003","email":"nurse@clinic.com"}',
    'email', 'nurse@clinic.com', now(), now(), now()
  ),
  (
    'a0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000004',
    '{"sub":"a0000000-0000-0000-0000-000000000004","email":"reception@clinic.com"}',
    'email', 'reception@clinic.com', now(), now(), now()
  ),
  (
    'a0000000-0000-0000-0000-000000000005',
    'a0000000-0000-0000-0000-000000000005',
    '{"sub":"a0000000-0000-0000-0000-000000000005","email":"patient@clinic.com"}',
    'email', 'patient@clinic.com', now(), now(), now()
  );

-- Platform super-admin (no clinic affiliation, no profiles row)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new,
  email_change_token_current, reauthentication_token,
  email_change, phone_change, phone_change_token
) values (
  '00000000-0000-0000-0000-000000000000',
  'a0000000-0000-0000-0000-000000000099',
  'authenticated', 'authenticated',
  'platform@clinicos.io',
  crypt('Platform1234!', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"],"platform_admin":true}', '{}',
  now(), now(),
  '', '', '', '', '', '', '', ''
);

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id,
  last_sign_in_at, created_at, updated_at
) values (
  'a0000000-0000-0000-0000-000000000099',
  'a0000000-0000-0000-0000-000000000099',
  '{"sub":"a0000000-0000-0000-0000-000000000099","email":"platform@clinicos.io"}',
  'email', 'platform@clinicos.io', now(), now(), now()
);

-- =========================
-- SEED: CLINIC
-- =========================
insert into clinics (id, slug, name, address, phone, email, is_active)
values (
  '00000000-0000-0000-0000-000000000001',
  'sunrise',
  'Sunrise Family Clinic',
  '123 Main Street, Suite 100, Springfield',
  '555-100-2000',
  'admin@sunriseclinic.example',
  true
);

-- =========================
-- SEED: PATIENTS
-- =========================
insert into patients (id, clinic_id, full_name, date_of_birth, gender, phone, email, preferred_language, allergies, chronic_conditions)
values
  (
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'John Doe',
    '1979-03-15',
    'male',
    '555-201-0001',
    'john.doe@example.com',
    'en',
    'Penicillin',
    'Hypertension, Type 2 Diabetes'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'Maria Santos',
    '1992-07-22',
    'female',
    '555-201-0002',
    'maria.santos@example.com',
    'es',
    'None known',
    'Asthma'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    'Robert Chen',
    '1965-11-08',
    'male',
    '555-201-0003',
    null,
    'en',
    'Sulfa drugs',
    'Hyperlipidemia'
  ),
  (
    '10000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000001',
    'Aisha Patel',
    '2001-05-30',
    'female',
    '555-201-0004',
    'aisha.patel@example.com',
    'en',
    null,
    null
  );

-- =========================
-- SEED: VISITS
-- =========================
insert into visits (id, clinic_id, patient_id, status, visit_date, chief_complaint)
values
  (
    '20000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'with_doctor',
    current_date,
    'Fever and cough for 3 days'
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000002',
    'with_nurse',
    current_date,
    'Shortness of breath'
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000003',
    'waiting',
    current_date,
    'Routine cholesterol check'
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    '00000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000004',
    'completed',
    current_date - interval '1 day',
    'Annual physical'
  );

-- =========================
-- SEED: VITALS (for visits with_doctor and completed)
-- =========================
insert into vitals (visit_id, blood_pressure_sys, blood_pressure_dia, heart_rate, temperature_c, oxygen_saturation, chief_complaint)
values
  (
    '20000000-0000-0000-0000-000000000001',
    128, 84, 96, 38.1, 97,
    'Fever and cough for 3 days'
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    118, 76, 72, 36.8, 99,
    'Annual physical'
  );

-- =========================
-- SEED: DEMO PATIENT RECORD
-- =========================
insert into patients (id, clinic_id, full_name, date_of_birth, gender, phone, email)
values (
  '10000000-0000-0000-0000-000000000005',
  '00000000-0000-0000-0000-000000000001',
  'Demo Patient',
  '1990-01-01',
  'prefer_not_to_say',
  '555-000-0001',
  'patient@clinic.com'
);

-- =========================
-- SEED: PROFILES (demo staff + patient)
-- =========================
insert into profiles (id, clinic_id, full_name, role, patient_id)
values
  ('a0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Admin User',       'admin',        null),
  ('a0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Dr. Demo Doctor',  'doctor',       null),
  ('a0000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Nurse Demo',       'nurse',        null),
  ('a0000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Reception Demo',   'receptionist', null),
  ('a0000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Demo Patient',     'patient',      '10000000-0000-0000-0000-000000000005');
