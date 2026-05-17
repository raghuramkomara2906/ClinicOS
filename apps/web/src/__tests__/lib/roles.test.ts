import { describe, it, expect } from "vitest"
import { roleHome, roleNav, routePermissions } from "@/lib/auth/roles"
import type { Role } from "@/lib/auth/roles"

const SLUG = "sunrise"

describe("roleHome", () => {
  it.each<[Role, string]>([
    ["admin",        `/${SLUG}/staff/dashboard`],
    ["doctor",       `/${SLUG}/staff/doctor/queue`],
    ["nurse",        `/${SLUG}/staff/nurse/queue`],
    ["receptionist", `/${SLUG}/staff/patients`],
    ["patient",      `/${SLUG}/portal`],
  ])("%s → %s", (role, expected) => {
    expect(roleHome(role, SLUG)).toBe(expected)
  })
})

describe("roleNav", () => {
  it("admin sees all nav items", () => {
    const nav = roleNav("admin", SLUG)
    const labels = nav.map((n) => n.label)
    expect(labels).toContain("Dashboard")
    expect(labels).toContain("Admin")
    expect(nav.length).toBe(5)
  })

  it("doctor sees only dashboard, patients, queue", () => {
    const nav = roleNav("doctor", SLUG)
    expect(nav.length).toBe(3)
    expect(nav.some((n) => n.label === "Admin")).toBe(false)
  })

  it("patient gets empty nav", () => {
    expect(roleNav("patient", SLUG)).toHaveLength(0)
  })

  it("all hrefs contain the slug", () => {
    for (const role of ["admin", "doctor", "nurse", "receptionist"] as Role[]) {
      roleNav(role, SLUG).forEach(({ href }) => {
        expect(href).toContain(`/${SLUG}/`)
      })
    }
  })
})

describe("routePermissions", () => {
  it("only admin can access /staff/admin", () => {
    const perms = routePermissions(SLUG)
    const adminRoute = perms.find((r) => r.prefix === `/${SLUG}/staff/admin`)
    expect(adminRoute?.allowed).toEqual(["admin"])
  })

  it("nurse and admin can access /staff/nurse", () => {
    const perms = routePermissions(SLUG)
    const nurseRoute = perms.find((r) => r.prefix === `/${SLUG}/staff/nurse`)
    expect(nurseRoute?.allowed).toContain("nurse")
    expect(nurseRoute?.allowed).toContain("admin")
    expect(nurseRoute?.allowed).not.toContain("patient")
  })

  it("only patient can access /portal", () => {
    const perms = routePermissions(SLUG)
    const portalRoute = perms.find((r) => r.prefix === `/${SLUG}/portal`)
    expect(portalRoute?.allowed).toEqual(["patient"])
  })

  it("all route prefixes contain the slug", () => {
    routePermissions(SLUG).forEach(({ prefix }) => {
      expect(prefix).toContain(`/${SLUG}/`)
    })
  })
})
