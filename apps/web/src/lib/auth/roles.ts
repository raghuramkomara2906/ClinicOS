export type Role = "admin" | "doctor" | "nurse" | "receptionist" | "patient"

export function roleHome(role: Role, slug: string): string {
  const paths: Record<Role, string> = {
    admin:        `/${slug}/staff/dashboard`,
    doctor:       `/${slug}/staff/doctor/queue`,
    nurse:        `/${slug}/staff/nurse/queue`,
    receptionist: `/${slug}/staff/patients`,
    patient:      `/${slug}/portal`,
  }
  return paths[role]
}

export function roleNav(role: Role, slug: string): { label: string; href: string }[] {
  const nav: Record<Role, { label: string; href: string }[]> = {
    admin: [
      { label: "Dashboard",    href: `/${slug}/staff/dashboard` },
      { label: "Schedule",     href: `/${slug}/staff/schedule` },
      { label: "Patients",     href: `/${slug}/staff/patients` },
      { label: "Nurse Queue",  href: `/${slug}/staff/nurse/queue` },
      { label: "Doctor Queue", href: `/${slug}/staff/doctor/queue` },
      { label: "Admin",        href: `/${slug}/staff/admin` },
    ],
    doctor: [
      { label: "Dashboard", href: `/${slug}/staff/dashboard` },
      { label: "Schedule",  href: `/${slug}/staff/schedule` },
      { label: "Patients",  href: `/${slug}/staff/patients` },
      { label: "My Queue",  href: `/${slug}/staff/doctor/queue` },
    ],
    nurse: [
      { label: "Dashboard", href: `/${slug}/staff/dashboard` },
      { label: "Schedule",  href: `/${slug}/staff/schedule` },
      { label: "Patients",  href: `/${slug}/staff/patients` },
      { label: "My Queue",  href: `/${slug}/staff/nurse/queue` },
    ],
    receptionist: [
      { label: "Dashboard", href: `/${slug}/staff/dashboard` },
      { label: "Schedule",  href: `/${slug}/staff/schedule` },
      { label: "Patients",  href: `/${slug}/staff/patients` },
    ],
    patient: [],
  }
  return nav[role] ?? []
}

export function routePermissions(slug: string): Array<{ prefix: string; allowed: Role[] }> {
  return [
    { prefix: `/${slug}/staff/admin`,     allowed: ["admin"] },
    { prefix: `/${slug}/staff/nurse`,     allowed: ["nurse", "admin"] },
    { prefix: `/${slug}/staff/doctor`,    allowed: ["doctor", "admin"] },
    { prefix: `/${slug}/staff/patients`,  allowed: ["admin", "doctor", "nurse", "receptionist"] },
    { prefix: `/${slug}/staff/dashboard`, allowed: ["admin", "doctor", "nurse", "receptionist"] },
    { prefix: `/${slug}/staff/schedule`,  allowed: ["admin", "doctor", "nurse", "receptionist"] },
    { prefix: `/${slug}/portal`,          allowed: ["patient"] },
  ]
}
