export type Clinic = {
  id: string
  slug: string
  name: string
  address: string | null
  phone: string | null
  email: string | null
  branding: ClinicBranding
  is_active: boolean
  created_at: string
}

export type ClinicBranding = {
  primaryColor?: string
  logoUrl?: string
  tagline?: string
}

export type ClinicFeatures = {
  aiNotes: boolean
  onlineBooking: boolean
  smsReminders: boolean
}
