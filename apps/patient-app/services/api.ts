import { supabase } from "./supabase"

export type Clinic = {
  id: string
  name: string
  slug: string
  address: string | null
  phone: string | null
}

export type Doctor = {
  id: string
  full_name: string
}

export type Slot = {
  id: string
  slot_date: string
  slot_time: string
  duration_minutes: number
  doctor_id: string | null
  doctor_name: string | null
}

export type Appointment = {
  id: string
  visit_date: string
  status: string
  chief_complaint: string | null
  slot_id: string | null
  slot_time: string | null
}

export async function fetchClinics(): Promise<Clinic[]> {
  const { data, error } = await supabase
    .from("clinics")
    .select("id, name, slug, address, phone")
    .eq("is_active", true)
    .order("name")
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function fetchDoctors(clinicId: string): Promise<Doctor[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("clinic_id", clinicId)
    .eq("role", "doctor")
    .order("full_name")
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function fetchSlots(clinicId: string, date: string, doctorId?: string): Promise<Slot[]> {
  let query = supabase
    .from("clinic_slots")
    .select("id, slot_date, slot_time, duration_minutes, doctor_id, profiles(full_name)")
    .eq("clinic_id", clinicId)
    .eq("slot_date", date)
    .eq("is_booked", false)
    .order("slot_time")

  if (doctorId) query = query.eq("doctor_id", doctorId)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []).map((s: any) => ({
    id: s.id,
    slot_date: s.slot_date,
    slot_time: s.slot_time,
    duration_minutes: s.duration_minutes,
    doctor_id: s.doctor_id,
    doctor_name: s.profiles?.full_name ?? null,
  }))
}

export async function bookAppointment(slotId: string, chiefComplaint: string): Promise<Appointment> {
  const { data, error } = await supabase.rpc("book_appointment", {
    p_slot_id: slotId,
    p_chief_complaint: chiefComplaint || null,
  })
  if (error) throw new Error(error.message)
  return data as Appointment
}

export async function fetchMyAppointments(): Promise<Appointment[]> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data: pat } = await supabase
    .from("patients")
    .select("id")
    .eq("email", user.email ?? "")
    .limit(1)

  if (!pat?.length) return []

  const { data, error } = await supabase
    .from("visits")
    .select("id, visit_date, status, chief_complaint, slot_id, clinic_slots(slot_time)")
    .eq("patient_id", pat[0].id)
    .order("visit_date", { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []).map((v: any) => ({
    id: v.id,
    visit_date: v.visit_date,
    status: v.status,
    chief_complaint: v.chief_complaint,
    slot_id: v.slot_id,
    slot_time: v.clinic_slots?.slot_time ?? null,
  }))
}

export async function cancelAppointment(visitId: string): Promise<void> {
  const { error } = await supabase
    .from("visits")
    .update({ status: "cancelled" })
    .eq("id", visitId)
  if (error) throw new Error(error.message)
}
