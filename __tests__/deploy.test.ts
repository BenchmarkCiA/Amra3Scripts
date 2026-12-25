import { afterEach, describe, expect, it, vi } from "vitest"
import { authSecret } from "@/lib/auth/secret"
import { siteUrls } from "@/lib/utils/siteUrl"

afterEach(() => vi.unstubAllEnvs())

describe("siteUrls", () => {
  it("uses the preview's own address in previews and the shop address in production", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://shop.example/")
    vi.stubEnv("VERCEL_BRANCH_URL", "branch.vercel.app")
    vi.stubEnv("VERCEL_ENV", "preview")
    expect(siteUrls()[0]).toBe("https://branch.vercel.app")
    vi.stubEnv("VERCEL_ENV", "production")
    expect(siteUrls()[0]).toBe("https://shop.example")
  })
})

describe("authSecret", () => {
  it("prefers BETTER_AUTH_SECRET, else derives a stable value that doesn't reveal the credentials", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "explicit")
    expect(authSecret()).toBe("explicit")
    vi.stubEnv("BETTER_AUTH_SECRET", "")
    vi.stubEnv("DATABASE_URL", "postgres://u:s3cret@host/db")
    const first = authSecret()
    expect(first).toHaveLength(43)
    expect(first).not.toContain("s3cret")
    expect(authSecret()).toBe(first)
    vi.stubEnv("DATABASE_URL", "postgres://u:other@host/db")
    expect(authSecret()).not.toBe(first)
  })
  it("refuses to derive from a database without a password", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "")
    vi.stubEnv("DATABASE_URL", "postgres://u@localhost/db")
    expect(() => authSecret()).toThrow()
  })
})
