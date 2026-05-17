export const ROLES = ["admin", "doctor", "nurse", "receptionist", "patient"] as const
export type Role = (typeof ROLES)[number]

export const VISIT_STATUSES = ["waiting", "in_progress", "completed", "cancelled"] as const
export type VisitStatus = (typeof VISIT_STATUSES)[number]
