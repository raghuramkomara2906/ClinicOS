import { vi } from "vitest"

type QueryResult<T = unknown> = { data: T; error: null } | { data: null; error: { message: string } }

/**
 * Returns a chainable Supabase query builder whose terminal methods
 * (single, maybeSingle) resolve to `result`.
 */
export function makeBuilder<T = unknown>(result: QueryResult<T>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const b: any = {}
  const chain = () => b

  b.select = vi.fn(chain)
  b.eq = vi.fn(chain)
  b.neq = vi.fn(chain)
  b.order = vi.fn(chain)
  b.limit = vi.fn(chain)
  b.update = vi.fn(chain)
  b.delete = vi.fn(chain)
  b.single = vi.fn().mockResolvedValue(result)
  b.maybeSingle = vi.fn().mockResolvedValue(result)

  // insert returns a sub-builder so .select().single() works
  const insertTail = {
    select: vi.fn(() => ({ single: vi.fn().mockResolvedValue(result), maybeSingle: vi.fn().mockResolvedValue(result) })),
    single: vi.fn().mockResolvedValue(result),
    maybeSingle: vi.fn().mockResolvedValue(result),
  }
  b.insert = vi.fn(() => insertTail)

  return b
}

/** Builds a mock supabaseAdmin where `.from()` returns `builder`. */
export function mockAdminFrom(builder: ReturnType<typeof makeBuilder>) {
  return {
    from: vi.fn().mockReturnValue(builder),
    auth: {
      admin: {
        createUser: vi.fn(),
        deleteUser: vi.fn(),
        listUsers: vi.fn().mockResolvedValue({ data: { users: [] }, error: null }),
        updateUserById: vi.fn().mockResolvedValue({ data: {}, error: null }),
      },
    },
  }
}
