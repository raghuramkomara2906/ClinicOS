alter table clinics add column if not exists slug text unique;
alter table clinics add column if not exists branding jsonb default '{}';

create unique index if not exists clinics_slug_idx on clinics (slug);
