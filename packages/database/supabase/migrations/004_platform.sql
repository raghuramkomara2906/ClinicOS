-- Add is_active flag to clinics (enables soft-disabling a clinic)
alter table clinics add column if not exists is_active boolean not null default true;

-- Index for active clinic lookups by slug
create index if not exists clinics_slug_active_idx on clinics (slug) where is_active = true;
