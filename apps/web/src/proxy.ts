import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { routePermissions, roleHome } from "@/lib/auth/roles"
import type { Role } from "@/lib/auth/roles"

// Slug format check only — no DB in middleware (edge runtime constraint).
// The actual DB existence check happens in the layout (notFound() on null).
function isSlugFormat(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(slug) && slug.length >= 3 && slug.length <= 63
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const pathname = request.nextUrl.pathname
  // ── Platform admin routes (/platform/*) ────────────────────────────────
  // These live outside any clinic slug, so handle them before slug extraction.
  if (pathname.startsWith("/platform/")) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return request.cookies.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            response = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          },
        },
      }
    )
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !user.app_metadata?.platform_admin) {
      return NextResponse.redirect(new URL("/", request.url))
    }
    return response
  }

  const segments = pathname.split("/").filter(Boolean)
  const slug = segments[0] ?? ""

  if (!isSlugFormat(slug)) return response

  const suffix = segments.length > 1 ? "/" + segments.slice(1).join("/") : "/"

  const isStaffLogin     = suffix === "/staff/login"
  const isStaffSection   = suffix.startsWith("/staff/")
  const isStaffProtected = isStaffSection && !isStaffLogin
  const isPortalLogin    = suffix === "/portal/login" || suffix.startsWith("/portal/login/")
  const isPortalSignup   = suffix === "/portal/signup" || suffix.startsWith("/portal/signup/")
  const isPortalPublic   = isPortalLogin || isPortalSignup
  const isPortalSection  = suffix === "/portal" || suffix.startsWith("/portal/")

  // Public site pages — allow through
  if (!isStaffSection && !isPortalSection) return response

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const role = user?.app_metadata?.role as Role | undefined

  // Logged-in staff visiting the staff login page → send home
  if (isStaffLogin && user && role && role !== "patient") {
    return NextResponse.redirect(new URL(roleHome(role, slug), request.url))
  }

  // Logged-in patient visiting portal auth pages → send to portal home
  if (isPortalPublic && user && role === "patient") {
    return NextResponse.redirect(new URL(`/${slug}/portal`, request.url))
  }

  // Staff protected routes
  if (isStaffProtected) {
    if (!user) {
      return NextResponse.redirect(new URL(`/${slug}/staff/login`, request.url))
    }
    const permissions = routePermissions(slug)
    const match = permissions.find(
      (p) => pathname === p.prefix || pathname.startsWith(p.prefix + "/")
    )
    if (match && role && !match.allowed.includes(role)) {
      return NextResponse.redirect(new URL(roleHome(role, slug), request.url))
    }
  }

  // Portal protected routes
  if (isPortalSection && !isPortalPublic) {
    if (!user) {
      return NextResponse.redirect(new URL(`/${slug}/portal/login`, request.url))
    }
    if (role && role !== "patient") {
      return NextResponse.redirect(new URL(roleHome(role, slug), request.url))
    }
  }

  return response
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
