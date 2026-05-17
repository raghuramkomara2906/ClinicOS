import { vi } from "vitest"

// Supabase env vars required by admin client at module load time
process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost:54321"
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key"
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key"
process.env.AI_SERVICE_URL = "http://localhost:8000"
process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000"

// Next.js server-only modules not available in Vitest's Node env
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    getAll: vi.fn().mockReturnValue([]),
    set: vi.fn(),
  }),
}))

vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => { throw new Error(`REDIRECT:${url}`) }),
  notFound: vi.fn(() => { throw new Error("NOT_FOUND") }),
}))
