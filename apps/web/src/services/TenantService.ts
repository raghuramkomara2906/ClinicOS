import { cache } from "react"
import { supabaseAdmin } from "@/lib/supabase/admin"
import type { Clinic } from "@/modules/tenant/types"

const CLINIC_SELECT = "id, slug, name, address, phone, email, branding, is_active, created_at"

const _getBySlug = cache(async (slug: string): Promise<Clinic | null> => {
  const { data } = await supabaseAdmin
    .from("clinics")
    .select(CLINIC_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle()
  return data ?? null
})

const _getById = cache(async (id: string): Promise<Clinic | null> => {
  const { data } = await supabaseAdmin
    .from("clinics")
    .select(CLINIC_SELECT)
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle()
  return data ?? null
})

const _listAll = cache(async (): Promise<Clinic[]> => {
  const { data } = await supabaseAdmin
    .from("clinics")
    .select(CLINIC_SELECT)
    .order("created_at", { ascending: true })
  return data ?? []
})

const _getDefault = cache(async (): Promise<Clinic | null> => {
  const { data } = await supabaseAdmin
    .from("clinics")
    .select(CLINIC_SELECT)
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle()
  return data ?? null
})

export const TenantService = {
  getBySlug: _getBySlug,
  getById: _getById,
  listAll: _listAll,
  getDefault: _getDefault,
  /** Format-only check for use in middleware (no DB). */
  isSlugFormat: (slug: string): boolean => /^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug) && slug.length >= 3 && slug.length <= 63,
}
