-- Add 'booked' status for appointments scheduled in advance via mobile app

-- Drop and recreate the check constraint to include 'booked'
alter table visits drop constraint if exists visits_status_check;
alter table visits add constraint visits_status_check
  check (status in ('booked', 'waiting', 'with_nurse', 'with_doctor', 'completed', 'cancelled'));

-- Fix existing slot-booked future visits that were incorrectly set to 'waiting'
update visits
set status = 'booked'
where slot_id is not null
  and visit_date > current_date
  and status = 'waiting';

-- Update book_appointment to use 'booked' instead of 'waiting'
create or replace function book_appointment(
  p_slot_id       uuid,
  p_chief_complaint text default null
)
returns json
language plpgsql
security definer
set search_path = 'public'
as $$
declare
  v_slot       clinic_slots%rowtype;
  v_user_id    uuid;
  v_patient_id uuid;
  v_visit      visits%rowtype;
  v_email      text;
  v_name       text;
begin
  v_user_id := auth.uid();
  if v_user_id is null then raise exception 'Not authenticated'; end if;

  select * into v_slot from clinic_slots where id = p_slot_id for update;
  if not found then raise exception 'Slot not found'; end if;
  if v_slot.is_booked then raise exception 'Slot is no longer available'; end if;

  select u.email, p.full_name
    into v_email, v_name
    from auth.users u
    left join profiles p on p.id = u.id
    where u.id = v_user_id;

  select id into v_patient_id
    from patients
    where clinic_id = v_slot.clinic_id and email = v_email
    limit 1;

  if v_patient_id is null then
    insert into patients (clinic_id, full_name, email)
    values (v_slot.clinic_id, coalesce(v_name, v_email), v_email)
    returning id into v_patient_id;
  end if;

  -- Use 'booked' for advance scheduled appointments, 'waiting' for same-day slots
  insert into visits (clinic_id, patient_id, slot_id, visit_date, status, chief_complaint)
  values (
    v_slot.clinic_id,
    v_patient_id,
    p_slot_id,
    v_slot.slot_date,
    case when v_slot.slot_date > current_date then 'booked' else 'waiting' end,
    p_chief_complaint
  )
  returning * into v_visit;

  update clinic_slots set is_booked = true, visit_id = v_visit.id where id = p_slot_id;

  return row_to_json(v_visit);
end;
$$;

grant execute on function book_appointment(uuid, text) to authenticated;
